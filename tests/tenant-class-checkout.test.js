const {test}=require('node:test'),assert=require('node:assert/strict');
const {createCheckout}=require('../lib/tenantPayments/checkout');
function fixture(kind='class'){
 const tables={sites:[{id:'site',status:'live',subdomain:'business'}],site_services:[{id:'service',site_id:'site',name:'Yoga',bookable:true,is_active:true,price_cents:2500,currency:'CAD',kind}],site_class_sessions:[{id:'session',site_id:'site',service_id:'service',starts_at:'2035-01-01T09:00:00Z',status:'scheduled'}],site_pages:[],tenant_payment_orders:[],site_bookings:[],tenant_whop_accounts:[{site_id:'site',sandbox:true,account_id:'biz_a',collection_enabled:true}]};
 let holds=[],availability=0,ready=true;
 const db={rpc:async()=>({data:ready,error:null}),from(table){let filters=[],patch,insert;const result=()=>{if(insert){const row={expires_at:new Date(Date.now()+600000).toISOString(),...insert};tables[table].push(row);insert=null;return [row];}const rows=tables[table].filter(r=>filters.every(f=>f(r)));if(patch)rows.forEach(r=>Object.assign(r,patch));return rows;};const q={select(){return q},insert(value){insert=value;return q},update(value){patch=value;return q},eq(k,v){filters.push(r=>r[k]===v);return q},is(k,v){filters.push(r=>r[k]==v);return q},lt(k,v){filters.push(r=>r[k]<v);return q},limit(){return q},order(){return q},then(resolve){return Promise.resolve({data:result(),error:null}).then(resolve)},single(){return q.maybeSingle()},maybeSingle(){return Promise.resolve({data:result()[0]||null,error:null})}};return q;}};
 const cfg={sandbox:true,parentAccount:'biz_parent',client:{accounts:{retrieve:async()=>({id:'biz_a',parent_account:{id:'biz_parent'},metadata:{stemfra_site_id:'site'},verification:{individual:{status:'approved'}},capabilities:{accept_card_payments:'active'}})}}};
 const hold=async input=>{holds.push(input);tables.site_bookings.push({id:'booking',site_id:'site',status:'pending_payment',metadata:{}});return {ok:true,bookingId:'booking'};};
 const engine=createCheckout({db,cfg,bookings:{bookClassSession:hold,placeBooking:hold,computeAvailability:async()=>{availability++;return {ok:true,slots:['09:00']};}}});
 const input={id:'11111111-1111-4111-8111-111111111111',key:'a'.repeat(64),siteId:'site',serviceId:'service',classSessionId:kind==='class'?'session':undefined,teamMemberId:'staff',date:'2035-01-01',time:'09:00',customer:{firstName:'UI',lastName:'Review',email:'eenglishwithpeter@gmail.com'},returnUrl:'http://localhost:5197/checkout'};
 return {engine,input,tables,holds,getAvailability:()=>availability,setReady:v=>ready=v};
}
process.env.WHOP_TENANT_CHECKOUT_ENABLED='true';process.env.WHOP_TENANT_RETURN_ORIGINS='http://localhost:5197';
test('online class checkout creates only a pending canonical seat hold and reuses it on retry',async()=>{
 const f=fixture();const order=await f.engine.start({...f.input,pending:false,collectInPerson:true,paymentIntentId:'untrusted'});
 assert.equal(order.currency,'CAD');assert.equal(order.state,'held');assert.equal(f.holds.length,1);assert.equal(f.holds[0].pending,true);assert.equal(f.holds[0].sessionId,'session');assert.equal(f.holds[0].serviceId,'service');assert.equal(f.holds[0].paymentIntentId,undefined);assert.equal(f.holds[0].customer.email,f.input.customer.email);assert.equal(f.getAvailability(),0);
 await f.engine.start(f.input);assert.equal(f.holds.length,1);
 await assert.rejects(f.engine.start({...f.input,key:'b'.repeat(64)}),/not found/);
});
test('class cannot reserve without migration or for another tenant/service',async()=>{
 const f=fixture();f.setReady(false);await assert.rejects(f.engine.start(f.input),/temporarily unavailable/);assert.equal(f.holds.length,0);
 const g=fixture();g.tables.site_class_sessions[0].site_id='other';await assert.rejects(g.engine.start(g.input),/no longer available/);assert.equal(g.tables.tenant_payment_orders.length,0);
});
test('class sessions and appointment selection cannot be mixed',async()=>{
 const f=fixture();await assert.rejects(f.engine.start({...f.input,classSessionId:undefined}),/valid appointment or class/);
 const g=fixture('appointment');await g.engine.start(g.input);assert.equal(g.getAvailability(),1);assert.equal(g.holds[0].teamMemberId,'staff');assert.equal(g.holds[0].sessionId,undefined);
});
