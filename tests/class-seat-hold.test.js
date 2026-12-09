const {test}=require('node:test'),assert=require('node:assert/strict');
function stub(path,exports){const id=require.resolve(path);require.cache[id]={id,filename:id,loaded:true,exports};}
let inserted=null,mail=0,dupe=null;
const session={id:'session',service_id:'service',team_member_id:'staff',starts_at:'2035-01-01T09:00:00Z',ends_at:'2035-01-01T10:00:00Z',capacity:5,status:'scheduled',service:{name:{en:'Yoga'}}};
const db={from(table){let inserting=false;const q={then(resolve){return Promise.resolve({count:0}).then(resolve)},select(_columns,options){return q},eq(){return q},neq(){return q},insert(rows){inserting=true;inserted=rows[0];return q},single(){return Promise.resolve({data:table==='sites'?{id:'site',status:'live',time_zone:'UTC'}:table==='site_class_sessions'?session:inserting?{id:'hold'}:null})},maybeSingle(){return Promise.resolve({data:table==='site_customers'?{id:'customer',metadata:{}}:dupe})}};return q;}};
stub('../config/supabase',db);stub('../config/stripe',{stripe:null});stub('../lib/mailer',{sendMail:async()=>{mail++}});stub('../lib/bookingEmails',{sendOwnerNewBookingEmail:async()=>{mail++}});stub('../templates/transactionalEmails',{});stub('../lib/tenantEmailBrand',{});stub('../lib/supportMeet',{});stub('../lib/ics',{});
const {bookClassSession}=require('../controllers/bookingController');
const input={siteId:'site',sessionId:'session',serviceId:'service',customer:{firstName:'UI',email:'review@example.com'},pending:true,checkoutExpiresAt:'2034-12-31T09:00:00Z'};
test('pending class checkout holds canonical time/staff without emails or paid status',async()=>{
 const r=await bookClassSession(input);assert.equal(r.bookingId,'hold');assert.equal(r.pending,true);assert.equal(inserted.status,'pending_payment');assert.equal(inserted.payment_status,'none');assert.equal(inserted.starts_at,session.starts_at);assert.equal(inserted.team_member_id,session.team_member_id);assert.equal(inserted.checkout_expires_at,input.checkoutExpiresAt);assert.equal(mail,0);
});
test('changed service or duplicate pending seat cannot attach another checkout',async()=>{
 inserted=null;assert.equal((await bookClassSession({...input,serviceId:'other'})).code,409);assert.equal(inserted,null);
 dupe={id:'prior',status:'pending_payment'};assert.equal((await bookClassSession(input)).code,409);assert.equal(mail,0);
});
