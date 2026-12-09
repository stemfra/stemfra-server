const {snapshotPolicy,policyText}=require('./refundPolicy');
const fail=(message,status)=>Object.assign(Error(message),{status});
async function publicPolicy({db,cfg,siteId,checkoutId,allowedStatuses}){
 if(!cfg||typeof siteId!=='string'||!siteId)throw fail('Policy is unavailable.',503);
 const site=await db.from('sites').select('id,status,booking_config').eq('id',siteId).maybeSingle();
 if(site.error||!site.data||!allowedStatuses(cfg,siteId).includes(site.data.status))throw fail('Policy is unavailable.',404);
 let policy;
 if(checkoutId){
  if(typeof checkoutId!=='string'||!/^[0-9a-f-]{36}$/i.test(checkoutId))throw fail('Policy is unavailable.',404);
  // Public legal text only, never customer, payment, checkout key or address data.
  const order=await db.from('tenant_payment_orders').select('quote').eq('id',checkoutId).eq('site_id',siteId).eq('sandbox',cfg.sandbox).maybeSingle();
  if(order.error||!order.data?.quote?.refundPolicy)throw fail('This booking policy is unavailable.',404);
  policy=order.data.quote.refundPolicy;
 }else policy=await require('./policyPage').currentPolicy(db,site.data);
 return {text:policyText(policy),version:policy.version};
}
module.exports={publicPolicy};
