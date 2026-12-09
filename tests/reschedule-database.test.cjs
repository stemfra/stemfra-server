// Real PostgreSQL tests. Only a disposable Unix-socket database is allowed.
// No application entry point, .env, emails, providers, or customer records are loaded.
const {test,before,beforeEach}=require('node:test');
const assert=require('node:assert/strict');
const {execFile,spawn}=require('node:child_process');
const fs=require('node:fs');const path=require('node:path');
const psql=process.env.RESCHEDULE_TEST_PSQL;
const socket=process.env.RESCHEDULE_TEST_SOCKET;
if(!psql||!socket?.startsWith('/tmp/stemfra-reschedule-'))throw Error('Set RESCHEDULE_TEST_PSQL and a disposable /tmp/stemfra-reschedule-* Unix socket.');
const env={PATH:process.env.PATH,HOME:process.env.HOME,PGHOST:socket,PGPORT:'55439',PGDATABASE:'stemfra_reschedule_isolated',PGUSER:process.env.USER,PGCONNECT_TIMEOUT:'3',PGOPTIONS:'-c statement_timeout=12000 -c lock_timeout=8000'};
const args=['-X','-Atq','-v','ON_ERROR_STOP=1','-v','VERBOSITY=sqlstate'];
function query(sql,name='test'){return new Promise((resolve,reject)=>execFile(psql,[...args,'-c',sql],{env:{...env,PGAPPNAME:name}},(e,out,err)=>e?reject(Object.assign(Error(err.trim()),{code:err.match(/ERROR:\s+(\w{5})/)?.[1]})):resolve(out.trim())));}
const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const site=id(1),otherSite=id(2),staff=id(11),otherStaff=id(12),foreignStaff=id(13),service=id(21),b1=id(31),b2=id(32),customer=id(41);
const original='2035-01-08 09:00+00',destination='2035-01-09 11:00+00';
function insertBooking(idValue,start,team=staff,status='confirmed',tenant=site){return `insert into site_bookings(id,site_id,customer_id,team_member_id,service_id,starts_at,ends_at,duration_minutes,status,amount_cents,payment_status,metadata,reminder_24h_sent_at,reminder_2h_sent_at) values('${idValue}','${tenant}','${customer}','${team}','${service}','${start}','${start}'::timestamptz+interval '45 minutes',45,'${status}',4000,'paid','{"currency":"CAD","accepted_policy":{"version":"v1"}}','2034-12-01','2034-12-01');`;}
function rpc(booking=b1,start=destination,team=staff){return `select (reschedule_site_appointment('${booking}','${site}','${booking===b1?original:'2035-01-08 10:00+00'}','${staff}','{"currency":"CAD","accepted_policy":{"version":"v1"}}','${start}',${team?`'${team}'`:'null'})).id;`;}
function insertClass(start=destination){return `insert into site_class_sessions(id,site_id,service_id,team_member_id,starts_at,ends_at) values('${id(51)}','${site}','${service}','${staff}','${start}','${start}'::timestamptz+interval '1 hour');`;}
async function rejected(sql,code){await assert.rejects(query(sql),e=>!code||e.code===code);}
// Keep transaction A open after its write, and observe B actually waiting in PostgreSQL.
async function race(first,second,{secondFails=true}={}){
 const a=spawn(psql,args,{env:{...env,PGAPPNAME:'reschedule_holder'},stdio:['pipe','pipe','pipe']});let out='',err='';a.stdout.on('data',v=>out+=v);a.stderr.on('data',v=>err+=v);
 const exit=new Promise(resolve=>a.on('exit',code=>resolve({code,err})));
 a.stdin.write(`begin;\n${first}\n\\echo HOLDER_READY\n`);
 try{
  for(let n=0;!out.includes('HOLDER_READY');n++){if(err)throw Error(err);if(n>100)throw Error('holder not ready');await new Promise(r=>setTimeout(r,20));}
  const b=query(second,'reschedule_contender').then(value=>({value}),error=>({error}));let waiting=false;
  for(let n=0;n<100;n++){waiting=await query("select exists(select 1 from pg_stat_activity where application_name='reschedule_contender' and wait_event_type='Lock')") === 't';if(waiting)break;await new Promise(r=>setTimeout(r,20));}
  assert.ok(waiting,'second connection must actually wait on a database lock');a.stdin.end('commit;\n');assert.equal((await exit).code,0,err);
  const result=await b;if(secondFails)assert.ok(result.error,'conflicting contender must fail');else assert.ifError(result.error);return result;
 }finally{if(a.exitCode===null){a.stdin.end('rollback;\n');a.kill();}}
}
before(async()=>{
 assert.equal(await query('select current_database()'),'stemfra_reschedule_isolated');
 const fixture=fs.readFileSync(path.join(__dirname,'fixtures/reschedule-schema.sql'),'utf8');
 await query(fixture);await query(fs.readFileSync(path.join(__dirname,'../supabase/migrations/20261209155827_atomic_appointment_reschedule.sql'),'utf8'));
 await query(fs.readFileSync(path.join(__dirname,'../supabase/migrations/20261209172556_class_checkout_seat_guard.sql'),'utf8'));
});
beforeEach(async()=>{
 await query(`truncate site_bookings,site_class_sessions,site_availability_rules,site_team_service_links,site_team_members,sites;
 insert into sites(id,company_id,owner_contact_id,vertical_id,subdomain,time_zone) values('${site}','${id(71)}','${id(72)}','${id(73)}','synthetic-a','UTC'),('${otherSite}','${id(71)}','${id(72)}','${id(73)}','synthetic-b','UTC');
 insert into site_team_members(id,site_id,name,slug) values('${staff}','${site}','Synthetic A','a'),('${otherStaff}','${site}','Synthetic B','b'),('${foreignStaff}','${otherSite}','Synthetic C','c');
 insert into site_team_service_links(site_id,team_member_id,service_id) values('${site}','${staff}','${service}'),('${site}','${otherStaff}','${service}'),('${otherSite}','${foreignStaff}','${service}');
 insert into site_availability_rules(site_id,team_member_id,rule_type,day_of_week,start_time,end_time) select '${site}',t,'weekly_recurring',d,'09:00','17:00' from unnest(array['${staff}'::uuid,'${otherStaff}'::uuid])t cross join generate_series(0,6)d;
 ${insertBooking(b1,original)} ${insertBooking(b2,'2035-01-08 10:00+00')}`);
});
test('migration compiles; successful RPC preserves duration, payment, customer and accepted policy',async()=>{
 await query(`set role service_role;${rpc()}`);
 const row=JSON.parse(await query(`select row_to_json(b) from site_bookings b where id='${b1}'`));
 assert.equal(Date.parse(row.ends_at)-Date.parse(row.starts_at),45*60000);assert.equal(row.amount_cents,4000);assert.equal(row.payment_status,'paid');assert.equal(row.customer_id,customer);assert.equal(row.metadata.currency,'CAD');assert.equal(row.metadata.accepted_policy.version,'v1');assert.equal(Date.parse(row.metadata.refund_policy_starts_at),Date.parse(original));assert.equal(row.reminder_24h_sent_at,null);assert.equal(row.reminder_2h_sent_at,null);
});
test('staff-only change keeps reminder stamps and repeated moves keep earliest cancellation reference',async()=>{
 await query(rpc(b1,original,otherStaff));assert.equal(await query(`select reminder_24h_sent_at is not null from site_bookings where id='${b1}'`),'t');
 await query(`select reschedule_site_appointment(id,site_id,starts_at,team_member_id,metadata,'2035-01-10 12:00+00',team_member_id) from site_bookings where id='${b1}'`);
 assert.equal(await query(`select (metadata->>'refund_policy_starts_at')::timestamptz='${original}'::timestamptz from site_bookings where id='${b1}'`),'t');
});
test('cross-tenant staff, inactive staff, outside hours, time off and stale requests reject',async()=>{
 await rejected(rpc(b1,destination,foreignStaff));await query(`update site_team_members set is_active=false where id='${otherStaff}'`);await rejected(rpc(b1,destination,otherStaff));await rejected(rpc(b1,'2035-01-09 08:00+00'));
 await query(`insert into site_availability_rules(site_id,team_member_id,rule_type,start_date) values('${site}','${staff}','time_off','2035-01-09')`);await rejected(rpc());
 await rejected(rpc().replace(original,'2035-01-08 08:00+00'));await rejected(rpc().replace('"CAD"','"USD"'));await rejected(rpc().replace(site,otherSite));
});
test('payment holds, classes and existing appointments block; adjacent slot remains valid',async()=>{
 await query(insertBooking(id(34),destination,staff,'pending_payment'));await rejected(rpc());await query(`delete from site_bookings where id='${id(34)}'`);
 await query(insertClass());await rejected(rpc());await query('truncate site_class_sessions');
 await query(insertBooking(id(34),destination));await rejected(rpc());await query(rpc(b1,'2035-01-09 11:45+00'));
});
test('two RPCs cannot claim same destination',async()=>{await race(rpc(),rpc(b2));assert.equal(await query(`select count(*) from site_bookings where starts_at='${destination}'`),'1');});
test('concurrent retry of same booking cannot overwrite first move',async()=>{await race(rpc(),rpc(b1,'2035-01-10 11:00+00'));});
test('new booking and reschedule cannot overlap in either order',async()=>{await race(insertBooking(id(34),destination),rpc());await query(`delete from site_bookings where id='${id(34)}'`);await race(rpc(),insertBooking(id(34),destination));});
test('class and appointment cannot overlap in either order',async()=>{await race(insertClass(),rpc());await query('truncate site_class_sessions');await race(rpc(),insertClass());});
test('simultaneous non-conflicting resources can both commit',async()=>{await race(rpc(),rpc(b2,destination,otherStaff),{secondFails:false});});
test('client roles cannot execute privileged scheduling RPC',async()=>{await rejected(`set role anon;${rpc()}`,'42501');await rejected(`set role authenticated;${rpc()}`,'42501');});
test('row security cannot hide a conflicting booking from the guard',async()=>{
 await query(insertBooking(id(34),destination));await query(`alter table site_bookings enable row level security;create policy isolated_own_read on site_bookings for select to authenticated using(id='${b1}');create policy isolated_write on site_bookings for insert to authenticated with check(true);`);
 try{await rejected(`set role authenticated;${insertBooking(id(35),destination)}`);}finally{await query('drop policy isolated_own_read on site_bookings;drop policy isolated_write on site_bookings;alter table site_bookings disable row level security;');}
});
test('repeatable-read stale snapshots cannot bypass guard',async()=>{
 // A snapshot taken before a new appointment is committed must not permit an overlap.
 const a=spawn(psql,args,{env,stdio:['pipe','pipe','pipe']});let output='',error='';a.stdout.on('data',v=>output+=v);a.stderr.on('data',v=>error+=v);const done=new Promise(r=>a.on('exit',r));
 a.stdin.write("begin isolation level repeatable read; select count(*) from site_bookings; \\echo SNAPSHOT_READY\n");
 for(let n=0;!output.includes('SNAPSHOT_READY');n++){if(n>100)throw Error('snapshot not ready');await new Promise(r=>setTimeout(r,20));}
 await query(insertBooking(id(34),destination));a.stdin.end(`${insertBooking(id(35),destination)}commit;\n`);assert.notEqual(await done,0,'stale snapshot must fail closed');
});
test('burst of twelve simultaneous booking inserts commits at most one slot',async t=>{
 const results=await Promise.all(Array.from({length:12},(_,n)=>query(insertBooking(id(100+n),destination),`burst_${n}`).then(()=>({ok:true}),error=>({error}))));
 assert.equal(results.filter(r=>r.ok).length,1);assert.equal(await query(`select count(*) from site_bookings where starts_at='${destination}'`),'1');
 for(const r of results.filter(r=>r.error))assert.equal(r.error.code,'23505',r.error.message);
 const loser=results.findIndex(r=>r.error);await rejected(insertBooking(id(100+loser),destination),'23505');
 t.diagnostic(JSON.stringify({committed:1,conflicts:results.filter(r=>r.error?.code==='23505').length,deadlocksSafelyAborted:results.filter(r=>r.error?.code==='40P01').length,retry:'rejected conflict, no duplicate'}));
});
test('concurrent metadata changes cause stale reschedules to fail without losing notes',async()=>{
 await race(`update site_bookings set metadata=metadata||'{"owner_note":"retained"}' where id='${b1}';`,rpc());
 assert.equal(await query(`select metadata->>'owner_note' from site_bookings where id='${b1}'`),'retained');
 assert.equal(await query(`select starts_at='${original}'::timestamptz from site_bookings where id='${b1}'`),'t');
});
test('class time changes cannot move onto an appointment',async()=>{
 await query(insertClass('2035-01-09 14:00+00'));
 await race(rpc(),`update site_class_sessions set starts_at='${destination}',ends_at='${destination}'::timestamptz+interval '1 hour' where id='${id(51)}'`);
});
test('RLS-hidden class still blocks appointment; private triggers cannot be called directly',async()=>{
 await query(insertClass());await query('alter table site_class_sessions enable row level security;');
 try{await rejected(`set role authenticated;${insertBooking(id(35),destination)}`,'23505');await rejected('set role authenticated;select stemfra_private.guard_appointment_slot()','42501');}finally{await query('alter table site_class_sessions disable row level security');}
});
test('trigger privilege does not grant unauthorized table writes',async()=>{
 await query(`alter table site_bookings enable row level security;create policy isolated_authorized_insert on site_bookings for insert to authenticated with check(site_id='${site}');`);
 try{await rejected(`set role authenticated;${insertBooking(id(35),destination,foreignStaff,'confirmed',otherSite)}`,'42501');assert.equal(await query(`select count(*) from site_bookings where id='${id(35)}'`),'0');}finally{await query('drop policy isolated_authorized_insert on site_bookings;alter table site_bookings disable row level security');}
});
test('local security audit: RPC service-only; private definers locked to pg_catalog',async()=>{
 assert.equal(await query("select has_function_privilege('authenticated','reschedule_site_appointment(uuid,uuid,timestamptz,uuid,jsonb,timestamptz,uuid)','EXECUTE')"),'f');
 assert.equal(await query("select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='stemfra_private' and p.prosecdef and p.proconfig=array['search_path=pg_catalog']"),'3');
 assert.equal(await query("select has_schema_privilege('authenticated','stemfra_private','USAGE')"),'f');
});
test('shared application engine saves and reads back through the real local RPC',async()=>{
 const literal=value=>value===null?'null':typeof value==='boolean'?String(value):`'${String(value).replaceAll("'","''")}'`;
 const db={from(table){assert.ok(['sites','site_bookings','site_team_members','site_team_service_links'].includes(table));const filters=[];const read=async()=>JSON.parse(await query(`select coalesce(json_agg(r),'[]'::json) from (select * from public.${table}${filters.length?' where '+filters.join(' and '):''})r`));const q={select(){return q},eq(k,v){assert.match(k,/^[a-z_]+$/);filters.push(`${k}=${literal(v)}`);return q},in(k,values){filters.push(`${k} in (${values.map(literal).join(',')})`);return q},order(){return q},async single(){return {data:(await read())[0]}},then(resolve,reject){return read().then(data=>({data})).then(resolve,reject)}};return q},async rpc(name,args){assert.equal(name,'reschedule_site_appointment');try{const values=['p_booking','p_site','p_expected_start','p_expected_team','p_expected_metadata','p_start','p_team'].map(k=>literal(k==='p_expected_metadata'?JSON.stringify(args[k]):args[k]));return {data:JSON.parse(await query(`set role service_role;select row_to_json(r) from public.reschedule_site_appointment(${values.join(',')})r`))}}catch(error){return{error}}}};
 const engine=require('../lib/bookingReschedule').createBookingReschedule({db,bookings:{computeAvailability:async()=>({ok:true,slots:['11:00']})}});
 const before=await engine.load(b1,site);const result=await engine.save(before,{date:'2035-01-09',time:'11:00',expectedStartsAt:before.starts_at});
 assert.equal(result.changed,true);const saved=await engine.load(b1,site);assert.equal(Date.parse(saved.starts_at),Date.parse(destination));assert.equal(saved.payment_status,'paid');assert.equal(saved.metadata.accepted_policy.version,'v1');
});
test('failed transaction rolls back the move and releases the scheduling mutex',async()=>{
 await rejected(`begin;${rpc()}select 1/0;commit;`,'22012');
 assert.equal(await query(`select starts_at='${original}'::timestamptz and reminder_24h_sent_at is not null and not(metadata?'refund_policy_starts_at') from site_bookings where id='${b1}'`),'t');
 await query(rpc(b2));
});
test('class enrollment can share its own session and does not consume a second appointment slot',async()=>{
 await query(insertClass());await query(`insert into site_bookings(site_id,customer_id,team_member_id,service_id,class_session_id,starts_at,ends_at,duration_minutes) values('${site}','${customer}','${staff}','${service}','${id(51)}','${destination}','${destination}'::timestamptz+interval '1 hour',60)`);
 assert.equal(await query(`select count(*) from site_bookings where class_session_id='${id(51)}'`),'1');
 await rejected(rpc());
});

function classSeat(n,cust,status='pending_payment'){return `insert into site_bookings(id,site_id,customer_id,team_member_id,service_id,class_session_id,starts_at,ends_at,duration_minutes,status) values('${id(n)}','${site}','${id(cust)}','${staff}','${service}','${id(51)}','${destination}','${destination}'::timestamptz+interval '1 hour',60,'${status}');`;}
test('last class seat is held atomically by one concurrent checkout',async()=>{
 await query(insertClass());await query(`update site_class_sessions set capacity=1 where id='${id(51)}'`);
 const result=await race(classSeat(91,41),classSeat(92,42));assert.equal(result.error.code,'23505');
 assert.equal(await query(`select count(*) from site_bookings where class_session_id='${id(51)}'`),'1');
 await query(`update site_bookings set status='confirmed' where id='${id(91)}'`);
 await rejected(classSeat(93,43),'23505');
 await query(`update site_bookings set status='canceled' where id='${id(91)}'`);await query(classSeat(94,42));
});
test('duplicate class customer cannot acquire two holds and class tenant is checked',async()=>{
 await query(insertClass());await query(classSeat(91,41));await rejected(classSeat(92,41),'23505');
 await rejected(classSeat(93,42).replace(`'${site}'`,`'${otherSite}'`),'23505');
 assert.equal(await query('set role service_role;select class_checkout_ready()'),'t');
 await rejected('set role authenticated;select class_checkout_ready()','42501');
});
test('RLS-hidden class holds count toward capacity without exposing rows',async()=>{
 await query(insertClass());await query(`update site_class_sessions set capacity=1 where id='${id(51)}'`);await query(classSeat(91,41));
 await query(`alter table site_bookings enable row level security;create policy isolated_class_insert on site_bookings for insert to authenticated with check(site_id='${site}');`);
 try{assert.equal(await query('set role authenticated;select count(*) from site_bookings'),'0');await rejected(`set role authenticated;${classSeat(92,42)}`,'23505');await rejected('set role authenticated;select stemfra_private.guard_class_seat()','42501');}
 finally{await query('drop policy isolated_class_insert on site_bookings;alter table site_bookings disable row level security');}
});
