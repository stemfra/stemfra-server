const {test}=require('node:test');
const assert=require('node:assert/strict');
const {config}=require('../lib/tenantPayments/config');
const {validateSeller,verificationState,platformFee,assertPaid}=require('../lib/tenantPayments/policy');
test('disabled tenant payments do not reuse subscription credentials',()=>assert.equal(config({WHOP_API_KEY:'subscription-key'}),null));
test('enabled tenant payments require explicit isolated configuration',()=>assert.throws(()=>config({WHOP_TENANT_PAYMENTS_ENABLED:'true'}),/WHOP_TENANT_API_KEY/));
test('merchant onboarding rejects HTTP origin before any provider operation',()=>{
 const env={WHOP_TENANT_PAYMENTS_ENABLED:'true',WHOP_TENANT_API_KEY:'test-key',WHOP_TENANT_ACCOUNT_ID:'biz_test',WHOP_TENANT_SANDBOX:'true',WHOP_TENANT_CMS_ORIGIN:'http://localhost:5180'};
 assert.throws(()=>config(env),/Invalid WHOP_TENANT_CMS_ORIGIN/);
 assert.equal(config({...env,WHOP_TENANT_CMS_ORIGIN:'https://localhost:5180'}).cmsOrigin,'https://localhost:5180');
});
test('an account from another site or parent is rejected',()=>{
 const binding={site_id:'site-a',account_id:'biz_a'};
 const seller={id:'biz_a',parent_account:{id:'biz_parent'},metadata:{stemfra_site_id:'site-a'}};
 assert.equal(validateSeller(seller,binding,'biz_parent'),seller);
 assert.throws(()=>validateSeller(seller,{...binding,site_id:'site-b'},'biz_parent'));
 assert.throws(()=>validateSeller(seller,binding,'biz_other'));
});
test('missing or unknown verification never grants verified status',()=>{
 for(const verification of [{},{individual:{status:'unknown'}},{individual:{status:'approved'},business:{status:'pending'}}])assert.equal(verificationState({verification}),'verification_pending');
 assert.equal(verificationState({verification:{individual:{status:'rejected'}}}),'restricted');
 assert.equal(verificationState({verification:{individual:{status:'approved'}}}),'verified');
});
test('no added Stemfra application fee',()=>assert.equal(platformFee(),0));
test('unpaid or mismatched merchant, currency and amount cannot confirm a booking',()=>{
 const order={id:'order-a',account_id:'biz_a',payment_id:'pay_a',quote:{quoteId:'pq_a'},currency:'USD',total_cents:4000};
 const payment={id:'pay_a',account_id:'biz_a',quote_id:'pq_a',metadata:{stemfra_order_id:'order-a'},currency:'usd',status:'paid',substatus:'succeeded',total:{currency:'usd',amount:'40.00'}};
 assert.doesNotThrow(()=>assertPaid(payment,order));
 for(const patch of [{status:'pending'},{account_id:'biz_other'},{currency:'cad'},{id:'pay_other'},{metadata:{stemfra_order_id:'other'}},{total:{currency:'usd',amount:'39.99'}}])assert.throws(()=>assertPaid({...payment,...patch},order));
});

test('main tenant mode requires the runtime live activation gate',()=>{
 const env={WHOP_TENANT_PAYMENTS_ENABLED:'true',WHOP_TENANT_API_KEY:'test-key',WHOP_TENANT_ACCOUNT_ID:'biz_test',WHOP_TENANT_SANDBOX:'false',WHOP_TENANT_CMS_ORIGIN:'https://cms.example.test'};
 assert.throws(()=>config(env),/WHOP_TENANT_LIVE_ENABLED/);
 assert.equal(config({...env,WHOP_TENANT_LIVE_ENABLED:'true'}).sandbox,false);
});
