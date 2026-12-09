// Provider reads only. Never creates a checkout, payment, quote, card or refund.
async function check(env=process.env){
 if(env.WHOP_ENABLED!=='true'){console.log('Subscription provider disabled; no provider request needed');return}
 const cfg=require('../../lib/whop/core').config(env);
 if(cfg.sandbox)throw Error('Production release requires explicit production billing configuration.');
 const plans=require('../../lib/websitePlans');
 for(const plan of Object.values(plans.PLANS)){
  if(!cfg.plans[plan.key]?.plan){if(env.MANAGED_WEBSITE_PURCHASE_ENABLED==='true')throw Error(`Set WHOP_PLAN_${plan.key.toUpperCase()} for enabled checkout.`);continue}
  await plans.verifyProviderPlan(cfg,plan.key);
 }
 console.log('Configured subscription plan account, mode and prices verified read-only');
}
if(require.main===module)check().catch(()=>{console.error('Billing configuration verification failed. Check enabled-account credentials and plan bindings. No payment was submitted.');process.exitCode=1});
module.exports={check};
