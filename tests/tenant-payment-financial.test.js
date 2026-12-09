const {test}=require('node:test'),assert=require('node:assert/strict');
const {readTenantFinancialState}=require('../lib/tenantPayments/financialState');
const {createTenantRefunds}=require('../lib/tenantPayments/refunds');
function fixture(){
 const order={id:'order-a',booking_id:'booking-a',site_id:'site-a',account_id:'biz_a',sandbox:true,state:'paid',payment_id:'pay_a',currency:'USD',quote:{quoteId:'pq_a',totalCents:4000},attempt:{id:'attempt-a'}};
 const binding={site_id:'site-a',account_id:'biz_a',sandbox:true};
 const payment={id:'pay_a',account_id:'biz_a',metadata:{stemfra_order_id:'order-a'},quote_id:'pq_a',currency:'usd',total:{amount:'40',currency:'usd'},status:'paid',substatus:'succeeded',updated_at:'2026-12-06T18:00:00Z',refunded_amount:{amount:'0',currency:'usd'}};
 let calls=0,beforeBookingUpdate=null;const cfg={sandbox:true,parentAccount:'biz_parent',client:{accounts:{retrieve:async()=>({id:'biz_a',parent_account:{id:'biz_parent'},metadata:{stemfra_site_id:'site-a'},balances:[{symbol:'USD',breakdown:{available:'40.00',pending:'0.00'}}]})},payments:{retrieve:async()=>payment,refund:async(input)=>{calls++;assert.equal(input.id,'pay_a');payment.refunded_amount.amount=String(Number(payment.refunded_amount.amount)+input.partial_amount);payment.substatus=Number(payment.refunded_amount.amount)===40?'refunded':'partially_refunded';return payment;}}}};
 const rows={tenant_payment_orders:[order],tenant_whop_accounts:[binding],site_bookings:[{id:'booking-a',site_id:'site-a',payment_status:'paid',metadata:{retained:'yes'}}]};
 const db={rpc:async()=>({data:[],error:null}),from(table){let filters=[],patch;const q={select(){return q},order(){return q},limit(){return q},in(k,values){filters.push(r=>values.includes(r[k]));return q},eq(k,v){filters.push(r=>{const value=k.replace(/->>?/g,'.').split('.').reduce((a,k)=>a?.[k],r);return value&&typeof value==='object'?JSON.stringify(value)===v:value===v;});return q},is(k,v){filters.push(r=>k.replace(/->/g,'.').split('.').reduce((a,k)=>a?.[k],r)==v);return q},update(p){patch=p;if(table==='site_bookings'&&beforeBookingUpdate){const callback=beforeBookingUpdate;beforeBookingUpdate=null;callback(rows.site_bookings[0]);}return q},single(){return q.maybeSingle()},maybeSingle(){const row=rows[table].find(r=>filters.every(f=>f(r)));if(row&&patch)Object.assign(row,patch);return Promise.resolve({data:row?{...row}:null,error:null})},then(resolve){return q.maybeSingle().then(r=>resolve({...r,data:r.data?[r.data]:[]}))}};return q;}};
 return {order,binding,payment,cfg,rows,db,calls:()=>calls,beforeBookingUpdate(fn){beforeBookingUpdate=fn}};
}
test('shared financial readback rejects tenant, account, environment and order mismatches',async()=>{const f=fixture();assert.equal((await readTenantFinancialState(f)).refundedCents,0);for(const mutate of [f=>f.binding.site_id='other',f=>f.order.sandbox=false,f=>f.payment.account_id='other',f=>f.payment.metadata.stemfra_order_id='other',f=>f.payment.quote_id='pq_other',f=>f.payment.total.amount='1']){const g=fixture();mutate(g);await assert.rejects(readTenantFinancialState(g));}});
test('refund amount cannot exceed remaining payment',async()=>{const f=fixture();await assert.rejects(createTenantRefunds(f).refund(f.order,4001,'11111111-1111-4111-8111-111111111111'),/remaining/);assert.equal(f.calls(),0);});
test('full refund requires provider readback and duplicate request cannot refund twice',async()=>{const f=fixture(),e=createTenantRefunds(f),id='11111111-1111-4111-8111-111111111111';await e.refund(f.order,undefined,id);assert.equal(f.rows.site_bookings[0].payment_status,'refunded');assert.equal(f.rows.site_bookings[0].metadata.retained,'yes');await e.refund(f.order,undefined,id);assert.equal(f.calls(),1);});
test('partial refund preserves paid state and cumulative provider amount',async()=>{const f=fixture();await createTenantRefunds(f).refund(f.order,500,'11111111-1111-4111-8111-111111111111');assert.equal(f.rows.site_bookings[0].payment_status,'paid');assert.equal(f.rows.site_bookings[0].metadata.refunded_total_cents,500);});
test('unknown refund outcome retains fence and does not dispatch again',async()=>{const f=fixture();let calls=0;f.cfg.client.payments.refund=async()=>{calls++;throw Error('timeout')};const e=createTenantRefunds(f);await assert.rejects(e.refund(f.order,500,'11111111-1111-4111-8111-111111111111'),/status check/);await assert.rejects(e.refund(f.order,500,'22222222-2222-4222-8222-222222222222'),/being processed/);assert.equal(calls,1);});
test('insufficient balance records a rejection and requires a new owner request',async()=>{
 const f=fixture();let calls=0;const accepted=f.cfg.client.payments.refund;
 f.cfg.client.payments.refund=async()=>{calls++;throw Object.assign(Error('provider rejection'),{statusCode:400,body:{error:{code:'not_enough_balance'}}});};
 const e=createTenantRefunds(f),id='11111111-1111-4111-8111-111111111111';
 await assert.rejects(e.refund(f.order,4000,id),/balance is too low/);
 assert.equal(f.order.attempt.refund.status,'rejected');assert.equal(f.rows.site_bookings[0].payment_status,'paid');
 f.cfg.client.payments.refund=accepted;
 await assert.rejects(e.refund(f.order,4000,id),/balance is too low/);assert.equal(calls,1);assert.equal(f.calls(),0);
 await e.refund(f.order,4000,'22222222-2222-4222-8222-222222222222');assert.equal(f.calls(),1);assert.equal(f.rows.site_bookings[0].payment_status,'refunded');
 assert.equal(f.order.attempt.refundHistory[0].requestId,id);assert.equal(f.order.attempt.refundHistory[0].providerError,'not_enough_balance');
});
test('other HTTP errors cannot release the refund fence',async()=>{
 const f=fixture();let calls=0;f.cfg.client.payments.refund=async()=>{calls++;throw Object.assign(Error('provider error'),{statusCode:400,body:{error:{code:'unknown_error'}}});};
 const e=createTenantRefunds(f);await assert.rejects(e.refund(f.order,500,'11111111-1111-4111-8111-111111111111'),/status check/);
 await assert.rejects(e.refund(f.order,500,'22222222-2222-4222-8222-222222222222'),/being processed/);assert.equal(calls,1);assert.equal(f.order.attempt.refund.status,'processing');
});
test('tenant webhook reuses durable billing queue with a separate account namespace',()=>{const {queueConfig}=require('../lib/tenantPayments/webhook');assert.deepEqual(queueConfig({parentAccount:'biz_parent',sandbox:true}),{account:'tenant:biz_parent',sandbox:true});assert.notEqual(queueConfig({parentAccount:'biz_parent',sandbox:true}).account,'biz_parent');});
test('new financial readback requires the actual merchant even when collection is disabled',async()=>{const f=fixture();f.binding.collection_enabled=false;assert.equal((await readTenantFinancialState(f)).payment.id,'pay_a');});
test('tenant refund events re-read provider state and project duplicates without canceling bookings',async()=>{
 const f=fixture(),{processEvent}=require('../lib/tenantPayments/webhook');
 f.rows.site_bookings[0].status='confirmed';f.payment.refunded_amount.amount='40';f.payment.substatus='refunded';
 f.cfg.client.refunds={retrieve:async()=>({account_id:'biz_a',payment_id:'pay_a'})};
 for(let i=0;i<2;i++)await processEvent(f.db,f.cfg,{type:'refund.updated',data:{id:'ref_a'}});
 assert.equal(f.rows.site_bookings[0].payment_status,'refunded');assert.equal(f.rows.site_bookings[0].metadata.refunded_total_cents,4000);
 assert.equal(f.rows.site_bookings[0].status,'confirmed');assert.equal(f.calls(),0);
});
test('tenant event adapter rejects another resource account, quote or environment before projecting a refund',async()=>{
 const {processEvent}=require('../lib/tenantPayments/webhook');
 for(const mismatch of ['resource','quote','environment']){
  const f=fixture();f.payment.refunded_amount.amount='40';f.cfg.client.refunds={retrieve:async()=>({account_id:mismatch==='resource'?'biz_other':'biz_a',payment_id:'pay_a'})};
  if(mismatch==='quote')f.payment.quote_id='pq_other';if(mismatch==='environment')f.order.sandbox=false;
  await assert.rejects(processEvent(f.db,f.cfg,{type:'refund.created',data:{id:'ref_a'}}));
  assert.equal(f.rows.site_bookings[0].payment_status,'paid');assert.equal(f.calls(),0);
 }
});
test('financial refresh settles an accepted refund after the owner closes the browser',async()=>{
 const f=fixture();f.order.attempt.refund={requestId:'11111111-1111-4111-8111-111111111111',status:'processing',baselineCents:0,amountCents:4000};
 f.payment.refunded_amount.amount='40';f.payment.substatus='refunded';
 await createTenantRefunds(f).refresh(f.order);
 assert.equal(f.order.attempt.refund.status,'succeeded');assert.equal(f.rows.site_bookings[0].payment_status,'refunded');assert.equal(f.calls(),0);
});
test('tenant worker recovers paid orders with pending refunds without issuing another refund',async()=>{
 const f=fixture();f.order.attempt.refund={requestId:'11111111-1111-4111-8111-111111111111',status:'processing',baselineCents:0,amountCents:4000};
 f.payment.refunded_amount.amount='40';f.payment.substatus='refunded';
 await require('../lib/tenantPayments/reconciler').sweep({...f,bookings:{}});
 assert.equal(f.order.attempt.refund.status,'succeeded');assert.equal(f.rows.site_bookings[0].payment_status,'refunded');assert.equal(f.calls(),0);
});
test('tenant worker leaves explicit balance rejections for a new owner action',async()=>{
 const f=fixture();f.order.attempt.refund={requestId:'11111111-1111-4111-8111-111111111111',status:'rejected',providerError:'not_enough_balance',baselineCents:0,amountCents:4000};
 f.cfg.client.payments.retrieve=async()=>{throw Error('Rejected refund must not be polled by the worker')};
 await require('../lib/tenantPayments/reconciler').sweep({...f,bookings:{}});
 assert.equal(f.order.attempt.refund.status,'rejected');assert.equal(f.rows.site_bookings[0].payment_status,'paid');assert.equal(f.calls(),0);
});
test('refund preflight uses available funds only and fails closed for missing or invalid currency balances',async()=>{
 for(const balances of [undefined,[],[{symbol:'CAD',breakdown:{available:'100'}}],[{symbol:'USD',breakdown:{available:'NaN'}}],[{symbol:'USD',breakdown:{available:'40.001'}}],[{symbol:'USD',breakdown:{available:'7.63',pending:'200'}}],[{symbol:'USD',breakdown:{available:'39.99'}}],[{symbol:'USD',breakdown:{available:'-1.00'}}]]){
  const f=fixture();f.cfg.client.accounts.retrieve=async()=>({id:'biz_a',parent_account:{id:'biz_parent'},metadata:{stemfra_site_id:'site-a'},balances});
  await assert.rejects(createTenantRefunds(f).refund(f.order,4000,'11111111-1111-4111-8111-111111111111'),/balance/);assert.equal(f.calls(),0);assert.equal(f.order.attempt.refund,undefined);
 }
});
test('a fresh owner action succeeds with exact available funds after preflight refusal',async()=>{
 const f=fixture();let available='0.00';f.cfg.client.accounts.retrieve=async()=>({id:'biz_a',parent_account:{id:'biz_parent'},metadata:{stemfra_site_id:'site-a'},balances:[{symbol:'USD',breakdown:{available}}]});
 const e=createTenantRefunds(f);await assert.rejects(e.refund(f.order,4000,'11111111-1111-4111-8111-111111111111'),/checked again automatically/);
 available='40.00';await e.refund(f.order,4000,'22222222-2222-4222-8222-222222222222');assert.equal(f.calls(),1);
});

test('refund projection retains a concurrent cancellation outbox instead of overwriting it',async()=>{
 const f=fixture();f.beforeBookingUpdate(booking=>{booking.metadata={...booking.metadata,automatic_cancellation_refund:{id:'decision',state:'pending',targetCents:3000}};});
 await createTenantRefunds(f).refund(f.order,500,'11111111-1111-4111-8111-111111111111');
 assert.equal(f.rows.site_bookings[0].metadata.automatic_cancellation_refund.id,'decision');
 assert.equal(f.rows.site_bookings[0].metadata.refunded_total_cents,500);assert.equal(f.calls(),1);
});
