// Real CMS controller with isolated storage/provider boundaries. No credentials,
// hosted data, email, payment or refund provider calls are loaded.
const {test}=require('node:test');const assert=require('node:assert/strict');
let bookingSite='site-a',approvalCalls=[];
function stub(path,exports){const id=require.resolve(path);require.cache[id]={id,filename:id,loaded:true,exports};}
const db={
 from(table){
  return {
   select(){return this;}, eq(){return this;},
   async single(){
    const data=table==='site_bookings'?{id:'booking-a',site_id:bookingSite,payment_status:'paid'}:table==='sites'?{owner_contact_id:'contact-a'}:{auth_user_id:'owner-a'};
    return {data};
   }
  };
 }
};
stub('../config/supabase',db);stub('../config/stripe',{stripe:null});stub('../lib/paymentCredentials',{getStripeForSite(){throw Error('Unexpected Stripe call')}});
stub('../middleware/cmsAuth',{verifySiteOwnership:async(user,site)=>site==='site-a'&&['owner-a','staff-a'].includes(user)});
stub('../lib/activity',{logSiteActivity:async()=>{}});
stub('../lib/tenantPayments/config',{config:()=>({sandbox:true,refundQueueEnabled:true})});
stub('../lib/tenantPayments/refunds',{createTenantRefunds:()=>({load:async()=>({id:'order-a',site_id:bookingSite}),refund(){throw Error('Queue must not dispatch through the immediate path')}})});
stub('../lib/tenantPayments/refundQueue',{createRefundQueue:()=>({approve:async(...args)=>{approvalCalls.push(args);return {success:true,queued:true,status:'queued'}}})});
const {refund}=require('../controllers/cms/refundsController');
async function request(id,email='owner@example.com'){
 let status=200,body;const res={status(n){status=n;return this},json(data){body=data;return this}};
 await refund({body:{bookingId:'booking-a',amountCents:100,requestId:'11111111-1111-4111-8111-111111111111'},cmsUser:{id,email}},res);return {status,body};
}
test('customer cannot approve refund even when email matches owner',async()=>{approvalCalls=[];bookingSite='site-a';const r=await request('customer-a');assert.equal(r.status,403);assert.equal(approvalCalls.length,0);});
test('staff access does not grant owner refund-queue approval',async()=>{approvalCalls=[];const r=await request('staff-a');assert.equal(r.status,403);assert.equal(approvalCalls.length,0);});
test('owner cannot approve a refund on another tenant booking',async()=>{approvalCalls=[];bookingSite='site-b';const r=await request('owner-a');assert.equal(r.status,403);assert.equal(approvalCalls.length,0);bookingSite='site-a';});
test('actual owner identity can queue once regardless of billing email',async()=>{approvalCalls=[];const r=await request('owner-a','different-owner@example.com');assert.equal(r.status,200);assert.equal(r.body.queued,true);assert.equal(approvalCalls.length,1);assert.equal(approvalCalls[0][2],'owner-a');assert.equal(approvalCalls[0][3],'11111111-1111-4111-8111-111111111111');});
