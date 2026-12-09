const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');
const { createPurchaseCard } = require('../lib/purchaseCard');
function fixture(error, resetLost = false) {
  const writes = [], keys = [];
  const db = { from() { let patch; return {
    update(value) { patch=value; return this; }, eq(){return this;}, is(){return this;}, select(){return this;},
    maybeSingle:async()=>{writes.push(patch);return {data:resetLost && writes.length===2?null:{id:'purchase'},error:null};},
  }; } };
  const cfg={secret:'test-secret',account:'biz_test',client:{
    confirmationTokens:{retrieve:async()=>({billing_details:{email:'buyer@example.test'},billing_address:{line1:'Test Street',country:'US'}})},
    payments:{create:async(_input,options)=>{keys.push(options.idempotencyKey);if(error)throw error;return {id:'pay_test'};}},
  }};
  const service=createPurchaseCard({db,table:'managed_website_purchases',product:'website',label:'website',assertCustom(){},cardReturnUrl:()=> 'http://localhost:5196/checkout',save:async(_id,patch)=>writes.push(patch)});
  const purchase={id:'purchase',state:'pending',currency:'USD',plan_id:'plan_test',selection:{vertical:'barbershops'}};
  const input={token:'ctok_test',quoteId:'pq_test',proof:createHmac('sha256',cfg.secret).update('purchase:pq_test').digest('hex')};
  return {writes,keys,purchase,input,run:()=>service.confirmCard(purchase,cfg,input)};
}
test('explicit expired-quote rejection releases only that unpaid attempt for a fresh reviewed quote',async()=>{
  const f=fixture({statusCode:400,body:{error:{code:'quote_expired'}}});
  await assert.rejects(f.run(),{status:409,code:'quote_expired'});
  assert.equal(f.writes.length,2);
  assert.ok(f.writes[0].selection.cardAttempt.tokenHash);
  assert.equal(f.writes[1].selection.cardAttempt,undefined);
  assert.equal(f.writes[1].selection.lastCardFailure.code,'quote_expired');
  assert.equal(f.writes[1].selection.vertical,'barbershops');
});
test('ambiguous network outcomes and other provider errors retain the payment attempt fence',async()=>{
  for(const error of [Error('timeout'),{statusCode:500,body:{error:{code:'quote_expired'}}},{statusCode:400,body:{error:{code:'other'}}}]) {
    const f=fixture(error);await assert.rejects(f.run());assert.equal(f.writes.length,1);
    assert.ok(f.writes[0].selection.cardAttempt);
  }
});
test('a competing state change prevents releasing the attempt',async()=>{
  const f=fixture({statusCode:400,body:{error:{code:'quote_expired'}}},true);
  await assert.rejects(f.run(),/Check the existing payment/);
});
test('a created payment retains its reference for reconciliation and cannot be treated as quote expiry',async()=>{
  const f=fixture();assert.equal((await f.run()).paymentId,'pay_test');
  assert.equal(f.writes[1].selection.cardAttempt.paymentId,'pay_test');
});
test('fresh attempts get distinct keys while an uncertain attempt reuses its persisted key',async()=>{
  const first=fixture(Error('timeout'));
  await assert.rejects(first.run());
  first.purchase.selection=first.writes[0].selection;
  await assert.rejects(first.run());
  assert.equal(first.keys[0],first.keys[1]);
  assert.equal(first.writes.length,1);
  assert.ok(first.keys[0].endsWith(first.purchase.selection.cardAttempt.attemptId));
  const next=fixture();await next.run();
  assert.notEqual(first.keys[0],next.keys[0]);
});
test('legacy uncertain attempts retain their old key and mismatches never clear a payment fence',async()=>{
  const f=fixture({statusCode:400,body:{error:{code:'idempotency_key_mismatch'}}});
  f.purchase.selection.cardAttempt={tokenHash:require('node:crypto').createHash('sha256').update(f.input.token).digest('hex'),quoteId:f.input.quoteId};
  await assert.rejects(f.run());
  assert.equal(f.keys[0],'stemfra-website-card-purchase');
  assert.equal(f.writes.length,0);
});
