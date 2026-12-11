// Provider reads only. Never creates a checkout, payment, quote, card or refund.
async function check(env=process.env){
 if(env.WHOP_TENANT_PAYMENTS_ENABLED==='true'&&env.WHOP_TENANT_SANDBOX==='false'){
  const tenant=require('../../lib/tenantPayments/config').config(env);
  const account=await tenant.client.accounts.retrieve({id:tenant.parentAccount});
  const hook=await tenant.client.webhooks.retrieve({id:env.WHOP_TENANT_WEBHOOK_ID});
  const expected=['payment.failed','payment.succeeded','refund.created','refund.updated'];
  if(account.id!==tenant.parentAccount||account.parent_account||hook.url!==new URL('/api/tenant-payments/webhook',env.PUBLIC_BASE_URL).href||hook.api_version_date!==require('../../lib/whop/apiVersion')||!hook.enabled||!hook.child_resource_events||JSON.stringify([...hook.events].sort())!==JSON.stringify(expected))throw Error('Tenant main account or webhook configuration mismatch');
  console.log('Main tenant account and dedicated signed webhook configuration verified read-only');
 }
 if(env.WHOP_ENABLED!=='true'){console.log('Subscription provider disabled; no provider request needed');return}
 const cfg=require('../../lib/whop/core').config(env);
 if(cfg.sandbox)throw Error('Production release requires explicit production billing configuration.');
 const plans=require('../../lib/websitePlans');
 for(const plan of Object.values(plans.PLANS)){
  if(!cfg.plans[plan.key]?.plan){if(env.MANAGED_WEBSITE_PURCHASE_ENABLED==='true')throw Error(`Set WHOP_PLAN_${plan.key.toUpperCase()} for enabled checkout.`);continue}
  await plans.verifyProviderPlan(cfg,plan.key);
 }
 if(env.MARKETPLACE_PURCHASE_ENABLED==='true')await require('../../lib/marketplaceCheckout').verifyMarketplacePlan(require('../../lib/whop/core').marketplaceConfig(env));
 console.log('Configured subscription plan account, mode and prices verified read-only');
}
if(require.main===module)check().catch(()=>{console.error('Billing configuration verification failed. Check enabled-account credentials and plan bindings. No payment was submitted.');process.exitCode=1});
module.exports={check};
