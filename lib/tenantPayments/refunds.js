const {readTenantFinancialState}=require('./financialState');
const fail=(message,status=409)=>Object.assign(Error(message),{status});
const insufficientBalance=()=>fail('Your available business payment balance is too low for this refund. Pending payments cannot fund it yet. Approved queued refunds will be checked again automatically. Otherwise, try again once funds are available.');
function availableCents(account,currency){
 const balances=account.balances?.filter(b=>b.symbol===currency);
 const value=balances?.length===1?balances[0].breakdown?.available:undefined;
 // Never substitute pending funds, the total balance or a USD conversion.
 if(typeof value!=='string'||!/^\-?\d+(?:\.\d{1,2})?$/.test(value))throw fail('Could not verify your available payment balance. No refund was sent. Please try again later.',503);
 const [whole,fraction='']=value.replace('-','').split('.');
 const cents=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 if(!Number.isSafeInteger(cents))throw fail('Could not verify your available payment balance. No refund was sent. Please try again later.',503);
 return value.startsWith('-')?-cents:cents;
}
function createTenantRefunds({db,cfg}){
 async function load(bookingId){const r=await db.from('tenant_payment_orders').select('*').eq('booking_id',bookingId).eq('sandbox',cfg.sandbox).maybeSingle();if(r.error)throw fail('Could not check the payment.',503);return r.data;}
 async function read(order){const r=await db.from('tenant_whop_accounts').select('*').eq('site_id',order.site_id).eq('sandbox',cfg.sandbox).single();if(r.error)throw fail('Could not check business payments.',503);return readTenantFinancialState({cfg,order,binding:r.data});}
 async function saveRequest(order,request,claim=false){
  const prior=order.attempt?.refund;
  const history=claim&&prior&&prior.requestId!==request.requestId?{refundHistory:[...(order.attempt.refundHistory||[]),prior]}:{};
  let q=db.from('tenant_payment_orders').update({attempt:{...order.attempt,...history,refund:request},updated_at:new Date().toISOString()}).eq('id',order.id).eq('sandbox',cfg.sandbox).eq('state','paid');
  if(claim)q=order.attempt?.refund?q.eq('attempt->refund->>requestId',order.attempt.refund.requestId).eq('attempt->refund->>status',order.attempt.refund.status):q.is('attempt->refund',null);
  else q=q.eq('attempt->refund->>requestId',request.requestId);
  const r=await q.select('*').maybeSingle();if(r.error||!r.data)throw fail('Check the existing refund before trying again.');return r.data;
 }
 async function recordBooking(order,financial){
  // Do not overwrite a cancellation/outbox saved while provider readback was
  // in flight. Retry the projection against fresh metadata after a CAS miss.
  for(let attempt=0;attempt<3;attempt++){
   const b=await db.from('site_bookings').select('metadata').eq('id',order.booking_id).eq('site_id',order.site_id).single();
   if(b.error||!b.data)throw fail('Could not update the booking refund.',503);
   const metadata=b.data.metadata;
   let q=db.from('site_bookings').update({payment_status:financial.refundedCents===order.quote.totalCents?'refunded':'paid',metadata:{...metadata,refunded_total_cents:financial.refundedCents,payment_provider:'whop'}}).eq('id',order.booking_id).eq('site_id',order.site_id);
   q=metadata==null?q.is('metadata',null):q.eq('metadata',JSON.stringify(metadata));
   const updated=await q.select('id').maybeSingle();
   if(updated.error)throw fail('Could not update the booking refund.',503);
   if(updated.data)return;
  }
  throw fail('The booking changed during refund reconciliation. It will be checked again.',503);
 }
 async function refresh(order){
  const financial=await read(order);
  if(financial.refundedCents>0)await recordBooking(order,financial);
  const request=order.attempt?.refund;
  if(request?.status==='processing'&&financial.refundedCents>=request.baselineCents+request.amountCents){
   await saveRequest(order,{...request,status:'succeeded'});
  }
  return financial;
 }
 async function settle(order,request){
  const financial=await read(order);const done=financial.refundedCents>=request.baselineCents+request.amountCents;
  if(!done)throw fail('Your refund is being processed. Check this booking before requesting another refund.');
  await recordBooking(order,financial);
  await saveRequest(order,{...request,status:'succeeded'});
  return {success:true,paymentId:order.payment_id,amount:request.amountCents,status:'succeeded'};
 }
 async function refund(order,amountCents,requestId){
  if(!requestId||!/^[a-f0-9-]{36}$/i.test(requestId))throw fail('Invalid refund request.',400);
  if(order.state!=='paid'||!order.payment_id)throw fail('This booking has no confirmed payment to refund.');
  const prior=order.attempt?.refund;
  if(prior?.status==='rejected'&&prior.requestId===requestId)throw insufficientBalance();
  if(prior&&prior.status!=='rejected'&&(prior.status!=='succeeded'||prior.requestId===requestId))return settle(order,prior);
  const {account,payment,refundedCents}=await read(order);
  if(payment.status!=='paid'||!['succeeded','partially_refunded'].includes(payment.substatus))throw fail('This payment needs review before a refund.');
  const remaining=order.quote.totalCents-refundedCents,amount=amountCents===undefined?remaining:amountCents;
  if(!Number.isSafeInteger(amount)||amount<=0||amount>remaining)throw fail('Enter an amount no greater than the remaining payment.',400);
  if(availableCents(account,order.currency)<amount)throw insufficientBalance();
  const request={requestId,amountCents:amount,baselineCents:refundedCents,status:'processing',requestedAt:new Date().toISOString()};
  const claimed=await saveRequest(order,request,true);
  // Exactly the same Whop payment resource, scoped to the tenant's binding.
  // No automatic repeat after a timeout; a second request first reads back the
  // original outcome. The request key remains stable at the provider boundary.
  try{await cfg.client.payments.refund({id:order.payment_id,partial_amount:amount/100,metadata:{stemfra_order_id:order.id,stemfra_refund_request_id:requestId}},{idempotencyKey:`stemfra-tenant-refund-${order.id}-${requestId}`,maxRetries:0});}
  catch(error){
   // This explicit provider rejection did not dispatch a refund. Preserve its
   // request identity and reason; a later owner action may create a new request.
   // Timeouts and every other response keep the unknown-outcome fence intact.
   if(error.statusCode===400&&error.body?.error?.code==='not_enough_balance'){
    await saveRequest(claimed,{...request,status:'rejected',providerError:'not_enough_balance',providerStatus:400});
    throw insufficientBalance();
   }
   throw fail('Your refund needs a status check. Do not request another refund.',503);
  }
  return settle(claimed,request);
 }
 return {load,refund,settle,read,refresh};
}
module.exports={createTenantRefunds,availableCents};
