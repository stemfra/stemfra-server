const crypto=require('node:crypto');
const {createTenantRefunds,availableCents}=require('./refunds');
const fail=(message,status=503)=>Object.assign(Error(message),{status});
function createRefundQueue({db,cfg,refunds=createTenantRefunds({db,cfg})}){
 async function rpc(name,args){const r=await db.rpc(name,args);if(r.error)throw fail('Refund queue storage is unavailable.');return r.data;}
 async function approve(order,amountCents,actor,approvalKey,targetCents){
  if(!cfg.refundQueueEnabled)throw fail('Automatic refunds are not enabled.');
  if(!/^[a-f0-9-]{36}$/i.test(approvalKey||''))throw fail('Invalid refund approval.',400);
  const existing=await db.from('tenant_refund_requests').select('*').eq('approval_key',approvalKey).maybeSingle();
  if(existing.error)throw fail('Could not check the refund approval.');
  if(existing.data){if(existing.data.order_id!==order.id)throw fail('Refund approval does not match this payment.',409);return {success:true,queued:true,status:existing.data.status,request:existing.data};}
  const f=await refunds.read(order);
  if(targetCents!==undefined&&(!Number.isSafeInteger(targetCents)||targetCents<0||targetCents>order.quote.totalCents))throw fail('Review the refund target.',400);
  if(targetCents!==undefined&&f.refundedCents>=targetCents)return {success:true,queued:false,settled:true,amount:0};
  const amount=targetCents!==undefined?targetCents-f.refundedCents:amountCents===undefined?order.quote.totalCents-f.refundedCents:amountCents;
  if(order.state!=='paid'||!Number.isSafeInteger(amount)||amount<=0||amount+f.refundedCents>order.quote.totalCents)throw fail('Review the remaining refundable amount.',409);
  // An unknown earlier refund must be resolved before approving more money.
  if(order.attempt?.refund?.status==='processing')throw fail('Check the existing refund before approving another.',409);
  const request=await rpc('enqueue_tenant_refund',{p_order:order.id,p_target:amount+f.refundedCents,p_actor:actor,p_key:approvalKey});
  return {success:true,status:request.status,queued:true,request,amount};
 }
 async function list(bookingId,siteId){
  const order=await refunds.load(bookingId);if(!order||order.site_id!==siteId)return [];
  const r=await db.from('tenant_refund_requests').select('id,status,target_cents,approved_at,last_error,updated_at').eq('order_id',order.id).eq('sandbox',cfg.sandbox).order('approved_at',{ascending:true});
  if(r.error)throw fail('Could not load refund requests.');
  const g=await db.from('tenant_refund_groups').select('next_run_at').eq('sandbox',cfg.sandbox).eq('account_id',order.account_id).eq('currency',order.currency).maybeSingle();
  if(g.error)throw fail('Could not check the refund schedule.');
  return r.data.map(q=>({...q,next_check_at:g.data?.next_run_at||null}));
 }
 async function runGroup(group,{force=false,limit=50}={}){
  if(!cfg.refundQueueEnabled)return {disabled:true};
  if(group.sandbox!==cfg.sandbox||force&&!cfg.sandbox)throw fail('Refund queue environment mismatch.');
  const token=crypto.randomUUID(),args={p_sandbox:cfg.sandbox,p_account:group.account_id,p_currency:group.currency,p_token:token};
  if(!await rpc('claim_tenant_refund_group',{...args,p_force:force}))return {claimed:false};
  const result={claimed:true,succeeded:0,waiting:0,review:0,processed:0};
  async function transition(q,status,attempt=q.attempt_id,reason=null){return rpc('transition_tenant_refund',{p_id:q.id,p_token:token,p_status:status,p_attempt:attempt,p_reason:reason});}
  try{
   while(true){
   const rows=await db.from('tenant_refund_requests').select('*').eq('sandbox',cfg.sandbox).eq('account_id',group.account_id).eq('currency',group.currency).not('status','in','(succeeded,cancelled)').order('approved_at',{ascending:true}).order('id',{ascending:true}).limit(limit);
   if(rows.error)throw fail('Refund queue storage is unavailable.');
   // Sequential per merchant. The unresolved head blocks younger obligations,
   // including needs_review, so unknown commitments cannot be spent twice.
   for(const q of rows.data||[]){
    result.processed++;
    const loaded=await db.from('tenant_payment_orders').select('*').eq('id',q.order_id).eq('sandbox',cfg.sandbox).single();
    const order=loaded.data;
    if(loaded.error||!order||order.site_id!==q.site_id||order.account_id!==group.account_id||order.currency!==group.currency)throw fail('Refund queue binding mismatch.');
    let financial;
    try{financial=await refunds.refresh(order);}catch{await transition(q,['submitting','processing','needs_review'].includes(q.status)?'needs_review':'waiting_for_funds',q.attempt_id,'Payment status could not be verified.');result.review++;break;}
    if(financial.refundedCents>=q.target_cents){await transition(q,'succeeded');result.succeeded++;continue;}
    if(q.status==='needs_review'){result.review++;break;}
    const prior=order.attempt?.refund;
    if(['submitting','processing'].includes(q.status)||prior?.status==='processing'){
     // No fresh POST after timeout, crash, or idempotency expiry. Daily reads
     // and signed events can establish success; unresolved outcomes need review.
     await transition(q,'needs_review',q.attempt_id,'Previous refund outcome needs verification.');result.review++;break;
    }
    const due=q.target_cents-financial.refundedCents;
    let available;
    try{available=availableCents(financial.account,q.currency);}catch{await transition(q,'waiting_for_funds',q.attempt_id,'Available funds could not be verified.');result.waiting++;break;}
    if(available<due){await transition(q,'waiting_for_funds',q.attempt_id,'Waiting for sufficient available funds.');result.waiting++;break;}
    // New attempt only after a definitive refusal or before first submission.
    // The adapter retains its own persistent payment-level idempotency fence.
    const attempt=crypto.randomUUID();await transition(q,'submitting',attempt);
    try{
     await refunds.refund(order,due,attempt);
     await transition(q,'succeeded',attempt);result.succeeded++;
    }catch(error){
     const fresh=await db.from('tenant_payment_orders').select('*').eq('id',order.id).eq('sandbox',cfg.sandbox).single();
     if(fresh.error)throw fail('Refund request needs reconciliation.');
     const state=fresh.data?.attempt?.refund;
     if(state?.requestId===attempt&&state.status==='rejected'||!state||state.status!=='processing'&&state.requestId!==attempt){
      // Preflight or explicit insufficient-balance refusal: safe to retry next day.
      if(/balance is too low/.test(error.message)){await transition(q,'waiting_for_funds',attempt,'Waiting for sufficient available funds.');result.waiting++;break;}
     }
     await transition(q,'processing',attempt,'Checking the refund outcome.');result.review++;break;
    }
   }
   if(result.waiting||result.review||(rows.data||[]).length<limit)break;
   }
   return result;
  }finally{await rpc('finish_tenant_refund_group',args);}
 }
 async function sweep(){
  if(!cfg.refundQueueEnabled)return;
  await require('./automaticCancellationRefund').recoverCancellationRefunds({db,cfg});
  const groups=await db.from('tenant_refund_groups').select('sandbox,account_id,currency').eq('sandbox',cfg.sandbox).lte('next_run_at',new Date().toISOString()).limit(100);
  if(groups.error)throw fail('Refund schedule storage is unavailable.');
  for(const group of groups.data||[])await runGroup(group);
 }
 return {approve,list,runGroup,sweep};
}
module.exports={createRefundQueue};
