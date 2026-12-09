const crypto=require('node:crypto');
const {calculateRefund}=require('./refundPolicy');
const canonical=Symbol('agreedPaymentPolicy');
const fail=(message,status=409)=>Object.assign(Error(message),{status});
function createCancellationPolicy({db,sandbox,now=()=>new Date().toISOString()}) {
 function mode(){if(typeof sandbox==='boolean')return sandbox; if(!['true','false'].includes(process.env.WHOP_TENANT_SANDBOX))throw fail('Payment configuration is unavailable.',503);return process.env.WHOP_TENANT_SANDBOX==='true';}
 function attach(booking,order){Object.defineProperty(booking,canonical,{value:order});return booking;}
 async function load(id,siteId) {
  const r=await db.from('site_bookings').select('*').eq('id',id).eq('site_id',siteId).maybeSingle();
  if(r.error)throw fail('Could not check the booking.',503);
  if(!r.data)throw fail('Booking not found.',404);
  const paid=await db.from('tenant_payment_orders').select('quote,attempt,state,currency').eq('booking_id',id).eq('site_id',siteId).eq('sandbox',mode()).eq('state','paid').maybeSingle();
  if(paid.error)throw fail('Could not check the agreed payment policy.',503);
  const order=paid.data;
  if(!order?.quote?.refundPolicy||!order.attempt?.policyAcceptedAt||order.attempt.policyVersion!==order.quote.refundPolicy.version)throw fail('This booking has no agreed online refund policy. Review its refund manually.');
  return attach(r.data,order);
 }
 function preview(booking,input={}) {
  const md=booking.metadata||{},order=booking[canonical],policy=order?.quote?.refundPolicy;
  if(!policy)throw fail('This booking has no agreed online refund policy. Review its refund manually.');
  if(!['paid','refunded'].includes(booking.payment_status))throw fail('This booking has no confirmed online payment.');
  const prior=md.cancellation_policy_decision;
  if(prior&&input.kind&&prior.kind!==input.kind)throw fail('This cancellation has already been recorded.');
  const kind=prior?.kind||input.kind;
  const waive=prior?.waive===true||input.waive===true;
  const at=prior?.at||now();
  const result=calculateRefund({policy,startsAt:booking.starts_at,deadlineStartsAt:md.refund_policy_starts_at,at,amountCents:order.quote.totalCents,refundedCents:md.refunded_total_cents||0,kind,waive});
  return {...result,currency:order.currency,kind,waive,at,policy,recorded:!!prior,waiverRecorded:prior?.waive===true,reason:input.reason||prior?.reason||'',status:booking.status};
 }
 async function record(booking,input,actor) {
  booking=await load(booking.id,booking.site_id);
  const md=booking.metadata||{},prior=md.cancellation_policy_decision;
  const decision=preview(booking,input);
  if(input.expectedRefundCents!==undefined&&input.expectedRefundCents!==decision.targetRefundCents)throw fail('The refund amount changed. Review the cancellation again.');
  if(!prior&&booking.status!=='confirmed')throw fail('This booking can no longer be cancelled.');
  const reason=typeof input.reason==='string'?input.reason.trim():'';
  if(input.waive===true&&reason.length<3)throw fail('Enter a reason for waiving the fee.',400);
  if(reason.length>1000)throw fail('Keep the reason within 1,000 characters.',400);
  if(prior&&(!input.waive||prior.waive))return {booking,decision,newlyRecorded:false};
  const record={id:prior?.id||crypto.randomUUID(),kind:decision.kind,at:decision.at,waive:decision.waive,reason,actor,refundPercent:decision.refundPercent,targetRefundCents:decision.targetRefundCents,
    ...(prior?{original:prior.original||prior,waivedAt:now()}: {})};
  let q=db.from('site_bookings').update({status:decision.kind==='no_show'?'no_show':'canceled',metadata:{...md,cancellation_policy_decision:record,...(input.automatic?{automatic_cancellation_refund:{id:record.id,targetCents:decision.targetRefundCents,actor,state:decision.targetRefundCents>0?'pending':'settled',sandbox:mode()}}:{})}}).eq('id',booking.id).eq('site_id',booking.site_id).eq('status',booking.status);
  q=booking.metadata==null?q.is('metadata',null):q.eq('metadata',JSON.stringify(booking.metadata));
  const r=await q.select('*').maybeSingle();
  if(r.error||!r.data)throw fail('The booking changed. Reload it before continuing.');
  return {booking:r.data,decision:preview(attach(r.data,booking[canonical]),{}),newlyRecorded:true};
 }
 return {load,preview,record};
}
module.exports={createCancellationPolicy};
