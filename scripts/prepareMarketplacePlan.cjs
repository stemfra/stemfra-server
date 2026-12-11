// Explicit provider catalogue preparation. Never creates a checkout, customer,
// subscription, payment or refund. Reads are the default; --apply permits only
// the dedicated Marketplace variant (no changes to existing Website prices).
async function prepare({cfg,apply=false}) {
 const referenceId=cfg.plans.managed_website_basic?.plan||cfg.plans.managed_website?.plan;
 if(!referenceId)throw Error('Website product binding is required.');
 const reference=await cfg.client.plans.retrieve({id:referenceId,account_id:cfg.account});
 if(reference.account?.id!==cfg.account||!reference.product?.id)throw Error('Website merchant/product mismatch.');
 const existing=[];
 for await(const plan of await cfg.client.plans.list({account_id:cfg.account}))existing.push(plan);
 const configured=cfg.plans.marketplace?.plan;
 const matches=existing.filter(plan=>plan.sku==='marketplace'||plan.id===configured);
 if(matches.length>1)throw Error('Multiple Marketplace variants require review.');
 let provider=matches[0];
 if(provider&&(provider.account?.id!==cfg.account||provider.product?.id!==reference.product.id||provider.sku!=='marketplace'))throw Error('Marketplace product binding mismatch.');
 if(!provider&&apply)provider=await cfg.client.plans.create({account_id:cfg.account,product_id:reference.product.id,
  title:'Marketplace',currency:'usd',plan_type:'renewal',billing_period:30,initial_price:0,renewal_price:20,
  trial_period_days:0,visibility:'hidden',release_method:'buy_now',unlimited_stock:true,sku:'marketplace',
  metadata:{website_tier:'basic',acquisition_product:'marketplace'}},
  {idempotencyKey:`stemfra-marketplace-monthly-usd-20-${cfg.sandbox?'sandbox':'main'}`});
 if(!provider)return {sandbox:cfg.sandbox,prepared:false,productVerified:true};
 const bound={...cfg,plans:{...cfg.plans,marketplace:{plan:provider.id,currency:'USD',cents:2000}}};
 await require('../lib/marketplaceCheckout').verifyMarketplacePlan(bound);
 // Correcting a display label must not reprice a variant or affect memberships.
 if(provider.title!=='Marketplace'){
  if(!apply)throw Error('Marketplace variant display name requires updating.');
  await cfg.client.plans.update({id:provider.id,account_id:cfg.account,title:'Marketplace'});
 }
 const verified=await cfg.client.plans.retrieve({id:provider.id,account_id:cfg.account});
 if(verified.title!=='Marketplace'||verified.sku!=='marketplace'||verified.visibility!=='hidden')throw Error('Marketplace variant configuration mismatch.');
 return {sandbox:cfg.sandbox,prepared:true,productVerified:true,planId:verified.id,title:verified.title,currency:verified.currency,monthlyAmount:verified.renewal_price,billingDays:verified.billing_period,visibility:verified.visibility};
}
function environment(production=false,base=process.env){
 const env={...base};
 if(production){
  for(const key of ['WHOP_API_KEY','WHOP_ACCOUNT_ID','WHOP_WEBHOOK_SECRET','WHOP_PLAN_MANAGED_WEBSITE','WHOP_PLAN_MANAGED_WEBSITE_BASIC','WHOP_PLAN_MARKETPLACE']){
   if(env[`${key}_PROD`])env[key]=env[`${key}_PROD`];else if(['WHOP_PLAN_MARKETPLACE','WHOP_PLAN_MANAGED_WEBSITE_BASIC'].includes(key))delete env[key];
   else if(['WHOP_API_KEY','WHOP_ACCOUNT_ID','WHOP_WEBHOOK_SECRET','WHOP_PLAN_MANAGED_WEBSITE'].includes(key))throw Error(`Set ${key}_PROD.`);
  }
  env.WHOP_ENABLED='true';env.WHOP_SANDBOX='false';
 }
 return env;
}
if(require.main===module){
 require('dotenv').config({quiet:true});
 const cfg=require('../lib/whop/core').config(environment(process.argv.includes('--production')));
 prepare({cfg,apply:process.argv.includes('--apply')}).then(result=>console.log(JSON.stringify(result)))
  .catch(error=>{console.error(JSON.stringify({error:error.statusCode?'Provider catalogue operation failed.':error.message,status:error.statusCode||null}));process.exitCode=1;});
}
module.exports={prepare,environment};
