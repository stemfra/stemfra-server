// Deferred website plan changes. The current paid period is never repriced.
// Whop has no in-place price increase API: cancel renewal, then replace the
// membership at its boundary using an explicitly selected owned saved card.
const {randomUUID}=require('node:crypto');
const plans=require('../websitePlans');
const fail=(message,status=409)=>Object.assign(Error(message),{status});
const active=new Set(['preparing','scheduled','submitting','needs_review']);
function createPlanChanges({store,provider,now=()=>Date.now(),uuid=randomUUID}){
 async function context(siteId){const sub=await store.load(siteId);if(!sub||sub.provider!=='whop'||sub.currency!=='USD')throw fail('This subscription cannot change plans here.');return sub;}
 async function schedule(siteId,userId,tier,methodId){
  const sub=await context(siteId),offer=plans.offer(tier,sub),current=plans.planFor(sub.metadata?.website_plan_key);
  if(!current||!['active'].includes(sub.status)||sub.cancel_at_period_end)throw fail('Your subscription needs attention before changing plans.');
  if(active.has(sub.metadata?.website_plan_change?.state))throw fail('A plan change is already pending.');
  if(current.key===offer.key)throw fail('You are already on this plan.');
  const binding=await provider.validate(sub,userId,tier,methodId);
  const end=Date.parse(binding.periodEnd);if(!Number.isFinite(end)||end<=now())throw fail('Reload your subscription before changing plans.');
  const change={id:uuid(),state:'preparing',requestedBy:userId,from:current.key,to:offer.key,tier,amountCents:offer.cents,currency:'USD',effectiveAt:new Date(end).toISOString(),requestedAt:new Date(now()).toISOString(),methodId,memberId:binding.memberId,membershipId:binding.membershipId,sandbox:binding.sandbox};
  let saved=await store.cas(sub,change);
  try{await provider.cancelRenewal(change,true);saved=await store.cas(saved,{...change,state:'scheduled'});return saved.metadata.website_plan_change;}
  catch{await store.cas(saved,{...change,state:'needs_review'}).catch(()=>{});throw fail('The change needs checking. Do not submit it again.');}
 }
 async function cancel(siteId,userId){
  const sub=await context(siteId),change=sub.metadata?.website_plan_change;
  if(change&&sub.metadata?.whop_membership_id&&sub.metadata.whop_membership_id!==change.membershipId)throw fail('Subscription binding changed. Reload Billing.');
  if(!change||!['scheduled','preparing','needs_review'].includes(change.state)||change.requestedBy!==userId||Date.parse(change.effectiveAt)<=now())throw fail('This change cannot be cancelled here.');
  const claimed=await store.cas(sub,{...change,state:'preparing'});
  try{await provider.cancelRenewal(change,false);return (await store.cas(claimed,{...change,state:'cancelled'})).metadata.website_plan_change;}
  catch{await store.cas(claimed,{...change,state:'needs_review'}).catch(()=>{});throw fail('The cancellation needs checking.');}
 }
 async function run(siteId){
  const sub=await context(siteId),change=sub.metadata?.website_plan_change;
  if(change&&['submitting','needs_review'].includes(change.state)&&provider.readRepair){const result=await provider.readRepair(sub,change);if(result?.paid)return (await store.finish(sub,change,result)).metadata.website_plan_change;return {state:change.state};}
  if(!change||change.state!=='scheduled'||Date.parse(change.effectiveAt)>now())return {skipped:true};
  if(provider.ready&&!await provider.ready(sub,change))return {skipped:true};
  const claimed=await store.cas(sub,{...change,state:'submitting',submittedAt:new Date(now()).toISOString()});
  try{const result=await provider.replace(sub,change);
   // Only authoritative provider reconciliation may update subscription rates,
   // memberships, invoices or entitlements. Unknown outcomes never re-POST.
   if(result.paid)return (await store.finish(claimed,change,result)).metadata.website_plan_change;
   await store.cas(claimed,{...change,state:'needs_review',paymentId:result.paymentId});return {state:'needs_review'};
  }catch(e){await store.cas(claimed,{...change,state:'needs_review',reviewCode:e.statusCode?`provider_${e.statusCode}`:String(e.message||'unknown').split('\n')[0].slice(0,120)}).catch(()=>{});if(provider.onError)provider.onError(e);return {state:'needs_review'};}
 }
 return {schedule,cancel,run};
}
function enabled(cfg){return process.env.WHOP_WEBSITE_PLAN_CHANGES_ENABLED==='true'&&(cfg.sandbox||process.env.WHOP_WEBSITE_PLAN_CHANGES_PRODUCTION==='true');}
function runtime(options={}){
 const db=require('../../config/supabase'),core=require('./core'),cfg=core.config();if(!enabled(cfg))throw fail('Plan changes are not available yet.',503);
 if(options.now&&!cfg.sandbox)throw fail('Clock override requires sandbox.');
 const clock=options.now||(()=>Date.now());
 const load=async siteId=>{const r=await db.from('subscriptions').select('*').eq('site_id',siteId).maybeSingle();if(r.error)throw fail('Could not load your subscription.',503);return r.data;};
 async function cas(sub,change){const r=await db.from('subscriptions').update({metadata:{...sub.metadata,website_plan_change:change,...(['completed','cancelled'].includes(change.state)?{website_plan_change_history:[...(sub.metadata?.website_plan_change_history||[]).filter(item=>item.id!==change.id),change]}:{})},updated_at:new Date().toISOString()}).eq('id',sub.id).filter('metadata','eq',JSON.stringify(sub.metadata)).select('*').maybeSingle();if(r.error||!r.data)throw fail('Your subscription changed. Reload Billing.');return r.data;}
 async function assertOwner(userId,siteId){const contact=await require('../../middleware/cmsAuth').resolveContactId(userId);const site=await db.from('sites').select('id').eq('id',siteId).eq('owner_contact_id',contact||'00000000-0000-0000-0000-000000000000').is('deleted_at',null).maybeSingle();if(site.error||!site.data)throw fail('Only the website owner can change this subscription.',403);}
 const provider={
  onError:e=>console.error('[website-plan-changes]',e.statusCode||e.code||String(e.message).split('\n')[0]),
  async validate(sub,userId,tier,methodId){
   await assertOwner(userId,sub.site_id);
   await plans.verifyProviderPlan(cfg,plans.offer(tier,sub).key);
   const membershipId=sub.metadata?.whop_membership_id;if(!membershipId)throw fail('Subscription binding is missing.');
   const m=await cfg.client.memberships.retrieve({id:membershipId});
   const current=cfg.plans[sub.metadata.website_plan_key];
   if(m.account?.id!==cfg.account||m.plan_id!==current?.plan||m.status!=='active'||m.cancel_at_period_end||m.collection_method!=='charge_automatically')throw fail('Your subscription cannot change plans yet.');
   const cards=(await require('./savedCards').ownerCards(userId,sub.site_id,cfg)).cards;
   const card=cards.find(c=>c.id===methodId&&c.memberId===(m.member_id||m.member?.id));if(!card)throw fail('Select an owned saved card for the next renewal.',400);
   return {periodEnd:m.current_period_end,memberId:card.memberId,membershipId,sandbox:cfg.sandbox};
  },
  async cancelRenewal(change,cancel){
   const m=await cfg.client.memberships.retrieve({id:change.membershipId});
   if(m.account?.id!==cfg.account||cfg.sandbox!==change.sandbox)throw fail('Subscription environment mismatch.');
   await cfg.client.memberships.update({id:change.membershipId,cancel_at_period_end:cancel});
   const check=await cfg.client.memberships.retrieve({id:change.membershipId});if(check.cancel_at_period_end!==cancel)throw fail('Could not verify renewal change.');
  },
  async readRepair(sub,change){
   const r=await db.from('whop_checkout_intents').select('*').eq('site_id',sub.site_id).eq('requested_by',change.requestedBy).eq('plan_key',change.to).eq('sandbox',cfg.sandbox).eq('acquisition_mode','saved_card').eq('member_id',change.memberId).eq('payment_method_id',change.methodId).gte('created_at',change.requestedAt).maybeSingle();
   if(r.error||!r.data)return null;let paymentId=r.data.saved_payment_id;
   if(!paymentId){const matches=await cfg.client.payments.list({account_id:cfg.account,first:100});const found=matches.data.filter(p=>p.metadata?.stemfra_order_id===r.data.id);if(found.length!==1)return null;paymentId=found[0].id;}
   const snapshot=await core.snapshot(cfg,{type:'payment.succeeded',data:{id:paymentId}});if(!snapshot?.paid)return null;
   if(snapshot.order_id!==r.data.id||snapshot.plan_key!==change.to)throw fail('Replacement payment binding mismatch.');
   const result=await db.rpc('whop_reconcile',{p_event:`plan-change-${change.id}`,p_type:'payment.succeeded',p_snapshot:snapshot,p_sandbox:cfg.sandbox});if(result.error)throw fail('Next renewal needs reconciliation.');return {paid:true,paymentId};
  },
  async ready(sub,change){const old=await cfg.client.memberships.retrieve({id:change.membershipId});
   if(cfg.sandbox!==change.sandbox||old.account?.id!==cfg.account)throw fail('Subscription environment mismatch.');
   return Date.parse(old.current_period_end)<=clock()&&['canceled','cancelled','expired'].includes(old.status);
  },
  async replace(sub,change){
   await assertOwner(change.requestedBy,sub.site_id);
   if(sub.metadata?.whop_membership_id!==change.membershipId)throw fail('Subscription binding changed.');
   const old=await cfg.client.memberships.retrieve({id:change.membershipId});
   if(cfg.sandbox!==change.sandbox||old.account?.id!==cfg.account||Date.parse(old.current_period_end)>clock()||!['canceled','cancelled','expired'].includes(old.status))throw fail('Previous renewal has not ended.');
   await plans.verifyProviderPlan(cfg,change.to);
   const receipt=await db.from('whop_checkout_intents').select('receipt_email').eq('site_id',sub.site_id).eq('requested_by',change.requestedBy).eq('membership_id',change.membershipId).eq('sandbox',cfg.sandbox).eq('state','paid').maybeSingle();
   if(receipt.error||!receipt.data?.receipt_email)throw fail('Verified purchase email is unavailable.');
   const prepared=await db.rpc('whop_prepare_checkout',{p_target:sub.site_id,p_user:change.requestedBy,p_key:change.to,p_plan:cfg.plans[change.to].plan,p_product:'website',p_sandbox:cfg.sandbox,p_email:receipt.data.receipt_email});
   if(prepared.error||!prepared.data)throw fail('Could not prepare next renewal.');const intent=prepared.data;
   const bound=await db.from('whop_checkout_intents').update({acquisition_mode:'saved_card',member_id:change.memberId,payment_method_id:change.methodId}).eq('id',intent.id).eq('acquisition_mode','pending').select('id').maybeSingle();if(bound.error||!bound.data)throw fail('Next renewal needs review.');
   const payment=await cfg.client.payments.create({account_id:cfg.account,plan_id:cfg.plans[change.to].plan,member_id:change.memberId,payment_method_id:change.methodId,off_session:true,metadata:{stemfra_order_id:intent.id,stemfra_product:'website'}},{idempotencyKey:`website-plan-change-${change.id}`});
   await db.from('whop_checkout_intents').update({saved_payment_id:payment.id}).eq('id',intent.id);
   const snapshot=await core.snapshot(cfg,{type:'payment.succeeded',data:{id:payment.id}});
   if(!snapshot?.paid)return {paid:false,paymentId:payment.id};
   const reconciled=await db.rpc('whop_reconcile',{p_event:`plan-change-${change.id}`,p_type:'payment.succeeded',p_snapshot:snapshot,p_sandbox:cfg.sandbox});if(reconciled.error)throw fail('Next renewal needs reconciliation.');
   return {paid:true,paymentId:payment.id};
  }
 };
 async function syncAccess(sub,change){
  const site=await db.from('sites').select('metadata').eq('id',sub.site_id).single();
  if(site.error||!site.data)throw fail('Website access update is pending.');
  if(site.data.metadata?.website_plan_key!==change.to){
   const update=await db.from('sites').update({metadata:{...site.data.metadata,website_plan_key:change.to}}).eq('id',sub.site_id);
   if(update.error)throw fail('Website access update is pending.');
  }

  // Remove the public launcher when the paid target no longer includes AI.
  // The request handler independently checks current subscription entitlement.
  if(plans.planFor(change.to)?.frontdesk===false){const theme=await db.from('site_theme_settings').select('metadata').eq('site_id',sub.site_id).maybeSingle();if(theme.error)throw fail('Website access update is pending.');if(theme.data?.metadata?.frontdesk_enabled===true){const updated=await db.from('site_theme_settings').update({metadata:{...theme.data.metadata,frontdesk_enabled:false}}).eq('site_id',sub.site_id).filter('metadata','eq',JSON.stringify(theme.data.metadata)).select('site_id').maybeSingle();if(updated.error||!updated.data)throw fail('Website access update is pending.');}}
 }
 const store={load,cas,finish:async(sub,change,result)=>{const current=await load(sub.site_id);if(current.metadata?.website_plan_key!==change.to)throw fail('Plan reconciliation is pending.');
  await syncAccess(current,change);
  return cas(current,{...change,state:'completed',paymentId:result.paymentId});}};
 const service=createPlanChanges({store,provider,now:clock});
 return {...service,cancel:async(siteId,userId)=>{await assertOwner(userId,siteId);return service.cancel(siteId,userId);},load,repairAccess:async(siteId)=>{const sub=await load(siteId),change=sub?.metadata?.website_plan_change;if(change?.state!=='completed'||sub.metadata.website_plan_key!==change.to)throw fail('A reconciled plan is required.');await syncAccess(sub,change);}};
}
async function drain(){const service=runtime(),db=require('../../config/supabase');const rows=await db.from('subscriptions').select('site_id').eq('provider','whop').in('metadata->website_plan_change->>state',['scheduled','submitting','needs_review']);if(rows.error)throw rows.error;for(const row of rows.data||[])await service.run(row.site_id);}
let timer;function start(){if(process.env.WHOP_WEBSITE_PLAN_CHANGES_ENABLED!=='true')return;if(!timer){timer=setInterval(()=>drain().catch(()=>console.error('[website-plan-changes] Review pending changes.')),60000);timer.unref();}}
module.exports={createPlanChanges,runtime,start,drain,enabled};
