const {test}=require('node:test');
const assert=require('node:assert/strict');
const {PRESETS,DEFAULT_POLICY,snapshotPolicy,calculateRefund,policyText}=require('../lib/tenantPayments/refundPolicy');
const {createCancellationPolicy}=require('../lib/tenantPayments/cancellationPolicy');
const start='2026-12-10T15:00:00Z';
const calc=(mode,kind,at='2026-12-10T14:00:00Z',extra={})=>calculateRefund({policy:PRESETS[mode],startsAt:start,at,amountCents:4000,kind,...extra});
test('Moderate is default; the preset percentages are fees, not refunds',()=>{
 assert.equal(DEFAULT_POLICY.mode,'moderate');
 assert.equal(calc('moderate','customer_cancel').refundDueCents,3000);
 assert.equal(calc('strict','customer_cancel').refundDueCents,2000);
 assert.equal(calc('moderate','no_show',start).refundDueCents,2000);
 assert.equal(calc('strict','no_show',start).refundDueCents,0);
});
test('exactly 24 hours notice is timely; one millisecond less is late',()=>{
 for(const mode of ['moderate','strict']){
 assert.equal(calc(mode,'customer_cancel','2026-12-09T15:00:00Z').refundDueCents,4000);
 assert.equal(calc(mode,'customer_cancel','2026-12-09T15:00:00.001Z').refundDueCents,mode==='moderate'?3000:2000);
 }
});
test('business cancellation and fee waiver always return the remaining full payment',()=>{
 for(const mode of ['moderate','strict']){
 assert.equal(calc(mode,'business_cancel',start).refundDueCents,4000);
 assert.equal(calc(mode,'no_show',start,{waive:true,refundedCents:1000}).refundDueCents,3000);
 }
});
test('invalid dates, amounts and premature no-shows fail closed',()=>{
 assert.throws(()=>calc('moderate','no_show'),/before it starts/);
 assert.throws(()=>calc('moderate','customer_cancel',start),/no-show/);
 for(const extra of [{amountCents:40.5},{refundedCents:5000},{startsAt:'bad'},{kind:'other'}])assert.throws(()=>calc('moderate','customer_cancel',undefined,extra));
 assert.throws(()=>snapshotPolicy({mode:'unknown'}),/Choose/);
});
test('rounding and already-refunded amounts cannot over-refund or reclaim money',()=>{
 assert.equal(calc('moderate','customer_cancel',undefined,{amountCents:101}).targetRefundCents,76);
 const r=calc('strict','customer_cancel',undefined,{refundedCents:3000});assert.equal(r.refundDueCents,0);assert.equal(r.retainedCents,1000);
});
test('snapshots and FAQ retain agreed values instead of adopting later presets',()=>{
 const moderate=snapshotPolicy(PRESETS.moderate),strict=snapshotPolicy(PRESETS.strict);
 assert.notEqual(moderate.version,strict.version);assert.equal(moderate.lateRefundPercent,75);
 const historical={...moderate,lateRefundPercent:80};
 assert.equal(calculateRefund({policy:historical,startsAt:start,at:'2026-12-10T14:00:00Z',amountCents:4000,kind:'customer_cancel'}).refundDueCents,3200);
 assert.match(policyText(moderate),/retain 25%.*refund 75%/);
 assert.match(policyText(strict),/retain 100%.*refund 0%/);
});
function fixture(){
 const policy=snapshotPolicy(PRESETS.moderate);
 const booking={id:'book-a',site_id:'site-a',starts_at:start,status:'confirmed',payment_status:'paid',amount_cents:999999,metadata:{online_refund_policy:PRESETS.strict,refund_policy_accepted_at:'accepted',refunded_total_cents:0,unrelated:'preserved'}};
 const order={booking_id:'book-a',site_id:'site-a',sandbox:true,state:'paid',currency:'USD',quote:{totalCents:4000,refundPolicy:policy},attempt:{policyAcceptedAt:'2026-12-01T15:00:00Z',policyVersion:policy.version}};
 const tables={site_bookings:[booking],tenant_payment_orders:[order]};let writes=0;
 const db={from(table){let filters=[],patch;const q={select(){return q},eq(k,v){filters.push(r=>typeof r[k]==='object'?JSON.stringify(r[k])===v:r[k]===v);return q},is(k,v){filters.push(r=>r[k]===v);return q},update(v){patch=v;return q},async maybeSingle(){const row=tables[table].find(r=>filters.every(f=>f(r)));if(row&&patch){Object.assign(row,structuredClone(patch));writes++;}return{data:row?structuredClone(row):null,error:null};}};return q;}};
 let time='2026-12-10T14:00:00Z';const engine=createCancellationPolicy({db,sandbox:true,now:()=>time});return{booking,order,engine,writes:()=>writes,setTime:v=>time=v};
}
test('tenant-scoped canonical payment snapshot overrides editable booking price and policy',async()=>{
 const f=fixture();await assert.rejects(f.engine.load('book-a','site-b'),/not found/);
 const loaded=await f.engine.load('book-a','site-a');const d=f.engine.preview(loaded,{kind:'customer_cancel'});
 assert.equal(d.refundDueCents,3000);assert.equal(d.policy.mode,'moderate');assert.equal(JSON.stringify(loaded).includes('policyAcceptedAt'),false);
});
test('recorded decisions freeze notice time, preserve metadata and are idempotent',async()=>{
 const f=fixture();await f.engine.record(f.booking,{kind:'customer_cancel'},'owner');
 assert.equal(f.booking.status,'canceled');assert.equal(f.booking.metadata.unrelated,'preserved');assert.equal(f.writes(),1);
 f.setTime('2026-12-11T15:00:00Z');const r=await f.engine.record(f.booking,{kind:'customer_cancel'},'owner');
 assert.equal(r.decision.refundDueCents,3000);assert.equal(f.writes(),1);
 await assert.rejects(f.engine.record(f.booking,{kind:'business_cancel'},'owner'),/already been recorded/);
});
test('waiver needs a reason and must be persisted, while preserving original decision',async()=>{
 const f=fixture();await f.engine.record(f.booking,{kind:'customer_cancel'},'owner');
 const preview=f.engine.preview(await f.engine.load('book-a','site-a'),{waive:true});
 assert.equal(preview.refundDueCents,4000);assert.equal(preview.waiverRecorded,false);
 await assert.rejects(f.engine.record(f.booking,{waive:true,reason:''},'owner'),/reason/);
 const waived=await f.engine.record(f.booking,{waive:true,reason:'Goodwill'},'owner');
 assert.equal(waived.decision.waiverRecorded,true);assert.equal(waived.decision.refundDueCents,4000);assert.equal(f.booking.metadata.cancellation_policy_decision.original.refundPercent,75);
});
test('legacy or unaccepted payments do not gain a retroactive policy',async()=>{
 const f=fixture();delete f.order.quote.refundPolicy;await assert.rejects(f.engine.load('book-a','site-a'),/no agreed/);
 const g=fixture();g.order.attempt.policyVersion='changed';await assert.rejects(g.engine.record(g.booking,{kind:'customer_cancel'},'owner'),/no agreed/);assert.equal(g.writes(),0);
});

test('crossing the notice boundary requires a fresh refund review before recording',async()=>{
 const f=fixture();f.setTime('2026-12-09T15:00:00Z');const d=f.engine.preview(await f.engine.load('book-a','site-a'),{kind:'customer_cancel'});
 f.setTime('2026-12-09T15:00:00.001Z');await assert.rejects(f.engine.record(f.booking,{kind:'customer_cancel',expectedRefundCents:d.targetRefundCents},'owner'),/changed/);assert.equal(f.writes(),0);
});
