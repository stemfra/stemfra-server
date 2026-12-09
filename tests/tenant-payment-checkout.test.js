const {test}=require('node:test'),assert=require('node:assert/strict');
const {createCheckout,digest,allowedStatuses}=require('../lib/tenantPayments/checkout');
function fixture(){
 const order={id:'11111111-1111-4111-8111-111111111111',site_id:'site-a',sandbox:true,account_id:'biz_a',key_hash:digest('a'.repeat(64)),booking_id:'booking-a',state:'held',attempt:null,currency:'USD',expires_at:new Date(Date.now()+60000).toISOString(),quote:{quoteId:'pq_a',totalCents:4000,expiresAt:new Date(Date.now()+60000).toISOString(),address:{line1:'123 Main Street',city:'New York',country:'US'}}};
 const tables={tenant_payment_orders:[order],tenant_whop_accounts:[{site_id:'site-a',sandbox:true,account_id:'biz_a',collection_enabled:true}],site_bookings:[{id:'booking-a',site_id:'site-a',status:'pending_payment'}]};
 const db={from(table){let filters=[],patch;const result=()=>{const rows=tables[table].filter(r=>filters.every(f=>f(r)));if(patch)for(const r of rows)Object.assign(r,patch);return rows;};const q={select(){return q},update(p){patch=p;return q},eq(k,v){filters.push(r=>k.replace(/->>/g,'.').split('.').reduce((a,k)=>a?.[k],r)===v);return q},is(k,v){filters.push(r=>k.replace(/->>/g,'.').split('.').reduce((a,k)=>a?.[k],r)==v);return q},then(resolve){return Promise.resolve({data:result(),error:null}).then(resolve)},single(){return q.maybeSingle()},maybeSingle(){return Promise.resolve({data:result()[0]||null,error:null})}};return q}};
 let charged=0,finalized=0,payment={id:'pay_a',account_id:'biz_a',metadata:{stemfra_order_id:order.id},quote_id:'pq_a',status:'paid',substatus:'succeeded',currency:'usd',total:{amount:'40',currency:'usd'}};
 const cfg={sandbox:true,parentAccount:'biz_parent',client:{accounts:{retrieve:async()=>({id:'biz_a',parent_account:{id:'biz_parent'},metadata:{stemfra_site_id:'site-a'},verification:{individual:{status:'approved'}},capabilities:{accept_card_payments:'active'}})},confirmationTokens:{retrieve:async()=>({billing_details:{email:'test@example.com'},billing_address:order.quote.address})},payments:{create:async()=>{charged++;return payment},retrieve:async()=>payment}}};
 const engine=createCheckout({db,cfg,bookings:{finalizeBookingPayment:async()=>{finalized++;return {ok:true,booking:{date:'Monday',time:'9:00 AM'}}}}});
 return {engine,order,tables,cfg,db,counts:()=>({charged,finalized}),setPayment:p=>{payment={...payment,...p}}};
}
test('buyer key cannot read another checkout',async()=>{const f=fixture();await assert.rejects(f.engine.load(f.order.id,'b'.repeat(64)),/not found/);assert.equal((await f.engine.load(f.order.id,'a'.repeat(64))).id,f.order.id);});
test('one attempt charges once; reconciliation still works after disconnection',async()=>{process.env.WHOP_TENANT_CHECKOUT_ENABLED='true';const f=fixture();await f.engine.confirm({...f.order},{token:'ctok_a',quoteId:'pq_a'});await assert.rejects(f.engine.confirm({...f.order},{token:'ctok_a',quoteId:'pq_a'}),/existing payment/);assert.equal(f.counts().charged,1);f.tables.tenant_whop_accounts[0].collection_enabled=false;assert.equal((await f.engine.status(f.order)).state,'paid');assert.equal(f.counts().finalized,1);});
test('decline and wrong merchant cannot confirm bookings',async()=>{const f=fixture();f.order.payment_id='pay_a';f.setPayment({status:'open',substatus:'failed'});assert.equal((await f.engine.status(f.order)).state,'failed');assert.equal(f.counts().finalized,0);assert.equal(f.tables.site_bookings[0].status,'canceled');const g=fixture();g.order.payment_id='pay_a';g.setPayment({account_id:'biz_other'});await assert.rejects(g.engine.status(g.order),/review/);assert.equal(g.counts().finalized,0);});
test('disconnection blocks charges; live mode ignores preview allowlist',async()=>{const f=fixture();f.tables.tenant_whop_accounts[0].collection_enabled=false;await assert.rejects(f.engine.confirm(f.order,{token:'ctok_a',quoteId:'pq_a'}),/unavailable/);assert.equal(f.counts().charged,0);process.env.WHOP_TENANT_PREVIEW_SITE_IDS='site-a';assert.deepEqual(allowedStatuses({sandbox:false},'site-a'),['live']);});

test('a lost appointment hold rejects payment before a charge is submitted',async()=>{process.env.WHOP_TENANT_CHECKOUT_ENABLED='true';const f=fixture();f.tables.site_bookings[0].status='canceled';await assert.rejects(f.engine.confirm(f.order,{token:'ctok_a',quoteId:'pq_a'}),/no longer held/);assert.equal(f.counts().charged,0);assert.equal(f.order.state,'expired');});

test('closed-tab readback recovers a lost charge response without charging again',async()=>{
 const f=fixture();f.order.state='processing';f.order.attempt={id:'attempt-a',quoteId:'pq_a'};
 f.cfg.client.payments.list=async()=>({data:[{id:'pay_a',account_id:'biz_a',quote_id:'pq_a',metadata:{stemfra_order_id:f.order.id}}]});
 assert.equal((await f.engine.status(f.order)).state,'paid');
 assert.equal(f.order.payment_id,'pay_a');assert.equal(f.counts().charged,0);assert.equal(f.counts().finalized,1);
});
test('empty or ambiguous provider results retain the unknown-outcome fence',async()=>{
 for(const count of [0,2]){
  const f=fixture();f.order.state='processing';f.order.attempt={id:'attempt-a',quoteId:'pq_a'};f.order.expires_at=new Date(0).toISOString();
  f.cfg.client.payments.list=async()=>({data:Array.from({length:count},(_,i)=>({id:`pay_${i}`,account_id:'biz_a',quote_id:'pq_a',metadata:{stemfra_order_id:f.order.id}}))});
  assert.equal((await f.engine.status(f.order)).state,'processing');
  assert.equal(f.order.payment_id,undefined);assert.equal(f.tables.site_bookings[0].status,'pending_payment');assert.equal(f.counts().charged,0);assert.equal(f.counts().finalized,0);
 }
});
test('bank action remains pending and cannot confirm an unpaid booking',async()=>{
 const f=fixture();f.order.state='processing';f.order.payment_id='pay_a';
 f.setPayment({status:'open',substatus:'requires_action',client_secret:'test-only-secret'});
 f.cfg.client.payments.retrieveStatus=async()=>({status:'requires_action'});
 assert.deepEqual(await f.engine.status(f.order),{state:'processing',clientSecret:'test-only-secret'});
 assert.equal(f.tables.site_bookings[0].status,'pending_payment');assert.equal(f.counts().finalized,0);assert.equal(f.counts().charged,0);
});
test('a paid response for another quote cannot fulfill the appointment',async()=>{
 const f=fixture();f.order.state='processing';f.order.payment_id='pay_a';f.setPayment({quote_id:'pq_other'});
 await assert.rejects(f.engine.status(f.order));assert.equal(f.counts().finalized,0);
});


test('new paid booking requires explicit agreement to the snapshotted policy',async()=>{
 const f=fixture();f.order.quote.refundPolicy=require('../lib/tenantPayments/refundPolicy').snapshotPolicy();
 for(const input of [{},{policyAccepted:true,policyVersion:'wrong'}])await assert.rejects(f.engine.confirm(f.order,{token:'ctok_a',quoteId:'pq_a',...input}),/Agree/);
 assert.equal(f.counts().charged,0);
 await f.engine.confirm(f.order,{token:'ctok_a',quoteId:'pq_a',policyAccepted:true,policyVersion:f.order.quote.refundPolicy.version});
 assert.equal(f.counts().charged,1);assert.equal(f.order.attempt.policyVersion,f.order.quote.refundPolicy.version);assert.ok(f.order.attempt.policyAcceptedAt);
});
test('lost hold during policy acceptance cannot dispatch a card payment',async()=>{
 const f=fixture();f.order.quote.refundPolicy=require('../lib/tenantPayments/refundPolicy').snapshotPolicy();
 const retrieve=f.cfg.client.confirmationTokens.retrieve;f.cfg.client.confirmationTokens.retrieve=async()=>{const r=await retrieve();f.tables.site_bookings[0].status='canceled';return r;};
 await assert.rejects(f.engine.confirm(f.order,{token:'ctok_a',quoteId:'pq_a',policyAccepted:true,policyVersion:f.order.quote.refundPolicy.version}),/acceptance/);assert.equal(f.counts().charged,0);
});

test('scoped sandbox checkout rejects other sites before database or provider access',async()=>{
 process.env.WHOP_TENANT_CHECKOUT_ENABLED='true';const f=fixture();f.cfg.sandboxSiteIds=['site-a'];
 await assert.rejects(f.engine.seller('site-b'),/Online payments are unavailable/);
 assert.equal((await f.engine.seller('site-a')).binding.site_id,'site-a');assert.equal(f.counts().charged,0);
});

test('sandbox allowlisted preview access never carries into live mode',()=>{assert.deepEqual(allowedStatuses({sandbox:true,sandboxSiteIds:['site-a']},'site-a'),['live','previewing']);assert.deepEqual(allowedStatuses({sandbox:false,sandboxSiteIds:['site-a']},'site-a'),['live']);});
