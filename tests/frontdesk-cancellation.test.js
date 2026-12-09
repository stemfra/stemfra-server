const {test}=require('node:test'),assert=require('node:assert/strict');
function stub(path,exports){require.cache[require.resolve(path)]={id:require.resolve(path),filename:require.resolve(path),loaded:true,exports};}
let calls=[],target=3000;
const booking={id:'booking',starts_at:'2030-12-15T14:00:00Z',service_name_snapshot:'Haircut'};
const db={from(){const q={select(){return q},eq(){return q},gt(){return q},order(){return q},limit(){return Promise.resolve({data:[booking]})}};return q;}};
stub('../config/supabase',db);stub('../controllers/bookingController',{computeAvailability:async()=>({ok:true,slots:[]})});
stub('../controllers/siteMembersController',{cancelBookingCore:async input=>{calls.push(input);return {ok:true,refund:{currency:'CAD',refundDueCents:target,targetRefundCents:target,refundPercent:target/40}};}});
const {runManageTool}=require('../lib/frontdeskManage');
process.env.CUSTOMER_BOOKING_MANAGEMENT_ENABLED='true';process.env.CUSTOMER_AUTO_REFUNDS_ENABLED='true';
const base={site:{id:'site',subdomain:'business'},intent:'cancel',zone:'America/Toronto'};
test('anonymous chat visitors receive an email-verification path without booking access',async()=>{
 calls=[];const r=await runManageTool(base);assert.equal(calls.length,0);assert.equal(r.card.actions[0].href,'/manage-booking?site=business');assert.equal(r.card.title,'Manage your appointment');
});
test('policy refund is redirected to email without executing cancellation',async()=>{
 calls=[];const member={customerId:'customer',authUserId:'user',email:'customer@example.com'};
 const r=await runManageTool({...base,member,booking:{confirm:true}});
 assert.equal(calls.length,1);assert.equal(calls[0].preview,true);assert.match(r.card.lines[0],/confirmation email/);
});
test('paid bookings and refund requests never call cancellation core',async()=>{
 calls=[];booking.payment_status='paid';const member={customerId:'customer',authUserId:'user'};
 const r=await runManageTool({...base,member,booking:{confirm:true}});assert.equal(calls.length,0);assert.match(r.note,/confirmation email/);
 await runManageTool({...base,intent:'refund'});assert.equal(calls.length,0);
});
