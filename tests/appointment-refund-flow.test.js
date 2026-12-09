// Isolated application integration: in-memory storage and provider doubles.
// Never loads credentials, calls Whop/Twilio, sends mail, or changes hosted data.
const {test}=require('node:test'),assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
let tables={},effects={};
const value=(r,k)=>k.replaceAll('->>','.').split('.').reduce((a,key)=>a?.[key],r);
const db={from(table){let filters=[],patch,insert;const result=()=>{const rows=(tables[table]||[]).filter(r=>filters.every(f=>f(r)));if(insert){const r={expires_at:new Date(Date.now()+15*60000).toISOString(),state:'starting',...insert};(tables[table]||=[]).push(r);return[r];}if(patch)rows.forEach(r=>Object.assign(r,structuredClone(patch)));return rows;};const q={select(){return q},eq(k,v){filters.push(r=>typeof value(r,k)==='object'?JSON.stringify(value(r,k))===v:value(r,k)===v);return q},is(k,v){filters.push(r=>value(r,k)==v);return q},in(k,vs){filters.push(r=>vs.includes(value(r,k)));return q},gte(k,v){filters.push(r=>r[k]>=v);return q},lte(k,v){filters.push(r=>r[k]<=v);return q},lt(k,v){filters.push(r=>r[k]<v);return q},limit(){return q},insert(v){insert=v;return q},update(v){patch=v;return q},single(){return q.maybeSingle()},async maybeSingle(){return{data:structuredClone(result()[0]||null),error:null}},then(resolve){return Promise.resolve({data:structuredClone(result()),error:null}).then(resolve)}};return q;}};
function stub(path,exports){require.cache[require.resolve(path)]={id:require.resolve(path),filename:require.resolve(path),loaded:true,exports};}
stub('../config/supabase',db);
stub('../config/stripe',{stripe:null});
stub('../lib/bookingEmails',{sendCancellationEmails:async()=>{effects.cancellations=(effects.cancellations||0)+1},sendRescheduleEmails:async()=>{}});
stub('../lib/activity',{logSiteActivity:async()=>{effects.audit=(effects.audit||0)+1}});
stub('../middleware/cmsAuth',{verifySiteOwnership:async()=>false});
stub('../lib/reportPdf',{renderReportPdf(){throw Error('No exports in this test')}});
stub('../lib/reportDocx',{renderReportDocx(){throw Error('No exports in this test')}});
const {cancelBookingCore}=require('../controllers/siteMembersController');
const {buildModel}=require('../controllers/cms/reportsController');
const {createCheckout}=require('../lib/tenantPayments/checkout');
const {createCancellationPolicy}=require('../lib/tenantPayments/cancellationPolicy');
const {snapshotPolicy}=require('../lib/tenantPayments/refundPolicy');
process.env.WHOP_TENANT_CHECKOUT_ENABLED='true';process.env.WHOP_TENANT_SANDBOX='true';process.env.WHOP_TENANT_RETURN_ORIGINS='http://localhost:5185';
function fixture(mode,hoursAhead=2){
 effects={};const starts=new Date(Date.now()+hoursAhead*3600000).toISOString();
 tables={sites:[{id:'site-a',status:'live',subdomain:'policy-check',booking_config:{online_refund_policy:snapshotPolicy({mode})},company:{name:'Policy check'}}],site_services:[{id:'svc-a',site_id:'site-a',name:'Haircut',price_cents:4000,currency:'USD',kind:'appointment',bookable:true,is_active:true}],tenant_whop_accounts:[{site_id:'site-a',sandbox:true,account_id:'biz_child',collection_enabled:true}],site_bookings:[],site_customers:[{id:'cust-a',site_id:'site-a',auth_user_id:'member-a',email:'customer@example.com',first_booked_at:starts}],tenant_payment_orders:[],site_subscriptions:[],site_subscription_payments:[]};
 const account={id:'biz_child',parent_account:{id:'biz_parent'},metadata:{stemfra_site_id:'site-a'},verification:{individual:{status:'approved'}},capabilities:{accept_card_payments:'active'}};
 const address={line1:'123 Test Street',city:'New York',country:'US'};let payment;
 const cfg={sandbox:true,parentAccount:'biz_parent',client:{accounts:{retrieve:async()=>account},paymentQuotes:{create:async()=>({id:'pq_test',account_id:'biz_child',currency:'USD',subtotal:{amount:'40.00',currency:'USD'},total:{amount:'40.00',currency:'USD'},tax_amount:{amount:'0.00',currency:'USD'},expires_at:new Date(Date.now()+600000).toISOString()})},confirmationTokens:{retrieve:async()=>({billing_details:{email:'customer@example.com'},billing_address:address})},payments:{create:async input=>{effects.charges=(effects.charges||0)+1;payment={id:'pay_test',account_id:'biz_child',quote_id:input.quote_id,metadata:input.metadata,currency:'USD',status:'paid',substatus:'succeeded',total:{amount:'40.00',currency:'USD'}};return payment;},retrieve:async()=>payment,refund:async()=>{throw Error('Refund execution is explicitly out of scope')}}}};
 const bookings={computeAvailability:async()=>({ok:true,slots:['12:00']}),placeBooking:async()=>{tables.site_bookings.push({id:'book-a',site_id:'site-a',customer_id:'cust-a',status:'pending_payment',payment_status:'none',starts_at:starts,amount_cents:4000,service_name_snapshot:'Haircut',metadata:{}});return{ok:true,bookingId:'book-a'}},finalizeBookingPayment:async({amountCents})=>{const b=tables.site_bookings[0];b.status='confirmed';b.payment_status='paid';if(amountCents)b.amount_cents=amountCents;return{ok:true,booking:{id:b.id}}}};
 return{engine:createCheckout({db,cfg,bookings}),address,member:{id:'member-a',email:'customer@example.com'}};
}
async function paid(f){const o=await f.engine.start({id:randomUUID(),key:'a'.repeat(64),siteId:'site-a',serviceId:'svc-a',teamMemberId:'team-a',time:'12:00',date:'2026-12-08',customer:{firstName:'Policy',email:f.member.email},returnUrl:'http://localhost:5185/'});await f.engine.quote(o,f.address);const latest=tables.tenant_payment_orders[0];await f.engine.confirm(latest,{token:'ctok_test',quoteId:'pq_test',policyAccepted:true,policyVersion:latest.quote.refundPolicy.version});await f.engine.status(tables.tenant_payment_orders[0]);return tables.site_bookings[0];}
const report=()=>buildModel('site-a','2000-01-01T00:00:00Z','2100-01-01T00:00:00Z');
for(const [mode,lateDue,noShowDue]of[['moderate',3000,2000],['strict',2000,0]]){
 test(`${mode}: booking, customer preview/cancellation and report with refund still pending`,async()=>{
  const f=fixture(mode),b=await paid(f);assert.equal(b.status,'confirmed');assert.equal(b.payment_status,'paid');assert.equal((await report()).totalCents,4000);
  const p=await cancelBookingCore({bookingId:b.id,member:f.member,preview:true});assert.equal(p.refund.refundDueCents,lateDue);assert.equal(b.status,'confirmed');assert.equal(effects.cancellations||0,0);
  const r=await cancelBookingCore({bookingId:b.id,member:f.member,expectedRefundCents:p.refund.targetRefundCents});assert.equal(r.ok,true);assert.equal(b.status,'canceled');assert.equal(b.payment_status,'paid');assert.equal(b.metadata.cancellation_policy_decision.targetRefundCents,lateDue);assert.equal(b.metadata.refunded_total_cents||0,0);
  const m=await report();assert.equal(m.onlineCents,4000);assert.equal(m.refundedCents,0);assert.equal(m.transactions[0].status,'canceled');assert.equal(m.transactions[0].cents,4000);assert.equal(effects.charges,1);assert.equal(effects.cancellations,1);
 });
 test(`${mode}: business cancellation owes full refund without marking money refunded`,async()=>{
  const f=fixture(mode),b=await paid(f);const r=await createCancellationPolicy({db,sandbox:true}).record(b,{kind:'business_cancel'},'owner');assert.equal(r.decision.refundDueCents,4000);assert.equal(b.payment_status,'paid');assert.equal((await report()).refundedCents,0);
 });
 test(`${mode}: timely cancellation and no-show retain the agreed policy after settings change`,async()=>{
  const f=fixture(mode,48),b=await paid(f);tables.sites[0].booking_config.online_refund_policy=snapshotPolicy({mode:mode==='moderate'?'strict':'moderate'});
  const p=await cancelBookingCore({bookingId:b.id,member:f.member,preview:true});assert.equal(p.refund.refundDueCents,4000);assert.equal(p.refund.policy.mode,mode);
  const noShow=createCancellationPolicy({db,sandbox:true,now:()=>b.starts_at});const r=await noShow.record(b,{kind:'no_show'},'owner');assert.equal(r.decision.refundDueCents,noShowDue);assert.equal(tables.site_bookings[0].status,'no_show');assert.equal((await report()).refundedCents,0);
 });
}
test('another customer cannot preview or cancel a paid booking',async()=>{const f=fixture('moderate'),b=await paid(f);for(const preview of[true,false]){const r=await cancelBookingCore({bookingId:b.id,member:{id:'other',email:'other@example.com'},preview});assert.equal(r.code,403);}assert.equal(b.status,'confirmed');assert.equal(effects.cancellations||0,0);});

test('automatic cancellation persists one outbox decision across concurrent clicks and retries',async()=>{
 fixture('moderate');
 // Isolate the member/controller flow from payment creation and provider calls.
 const policy=snapshotPolicy({mode:'moderate'}),booking={id:'auto-book',site_id:'site-a',customer_id:'cust-a',status:'confirmed',payment_status:'paid',starts_at:new Date(Date.now()+2*3600000).toISOString(),amount_cents:4000,metadata:{online_refund_policy:policy,refund_policy_accepted_at:new Date().toISOString()}};
 tables.site_bookings=[booking];tables.tenant_payment_orders=[{id:'auto-order',booking_id:booking.id,site_id:'site-a',sandbox:true,state:'paid',currency:'USD',quote:{totalCents:4000,refundPolicy:policy},attempt:{policyAcceptedAt:new Date().toISOString(),policyVersion:policy.version}}];
 const keys=[];
 stub('../lib/tenantPayments/config',{config:()=>({sandbox:true,refundQueueEnabled:true})});
 stub('../lib/tenantPayments/automaticCancellationRefund',{enqueueCancellationRefund:async({booking})=>{keys.push(booking.metadata.automatic_cancellation_refund.id);throw Error('Queue temporarily unavailable');}});
 process.env.CUSTOMER_AUTO_REFUNDS_ENABLED='true';
 try{
  const input={bookingId:booking.id,member:{id:'member-a',email:'customer@example.com'},expectedRefundCents:3000};
  const results=await Promise.all([cancelBookingCore(input),cancelBookingCore(input)]);
  assert.ok(results.every(r=>r.ok));
  const saved=tables.site_bookings[0];assert.equal(saved.status,'canceled');assert.equal(saved.metadata.automatic_cancellation_refund.state,'pending');assert.equal(saved.metadata.automatic_cancellation_refund.targetCents,3000);
  await cancelBookingCore(input);assert.equal(new Set(keys).size,1);assert.equal(saved.payment_status,'paid');assert.equal(effects.cancellations,1);assert.equal(effects.audit,1);
 }finally{delete process.env.CUSTOMER_AUTO_REFUNDS_ENABLED;}
});
