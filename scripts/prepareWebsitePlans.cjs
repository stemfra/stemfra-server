// Explicit catalogue preparation only. Creates no subscriptions or payments.
require('dotenv').config({ quiet: true });
const core = require('../lib/whop/core');
const { PLANS, verifyProviderPlan } = require('../lib/websitePlans');

async function prepare({ production = false, apply = false } = {}) {
  const env = { ...process.env };
  if (production) {
    for (const name of ['WHOP_API_KEY','WHOP_ACCOUNT_ID','WHOP_WEBHOOK_SECRET','WHOP_PLAN_MANAGED_WEBSITE']) {
      if (!env[`${name}_PROD`]) throw Error(`Set ${name}_PROD.`);
      env[name] = env[`${name}_PROD`];
    }
    env.WHOP_ENABLED = 'true'; env.WHOP_SANDBOX = 'false';
  }
  const cfg = core.config(env);
  const original = await cfg.client.plans.retrieve({ id: cfg.plans.managed_website.plan, account_id: cfg.account });
  if (original.account?.id !== cfg.account || !original.product?.id) throw Error('Website merchant or product mismatch.');
  const existing = [];
  for await (const plan of await cfg.client.plans.list({ account_id: cfg.account })) existing.push(plan);
  const bindings = {};
  for (const [tier, plan] of Object.entries(PLANS)) {
    const matches = existing.filter(entry => entry.sku === plan.key && entry.product?.id === original.product.id);
    if (matches.length > 1) throw Error(`Multiple provider variants require review: ${tier}`);
    let provider = matches[0];
    if (!provider && apply) provider = await cfg.client.plans.create({
      account_id: cfg.account, product_id: original.product.id, currency: 'usd', plan_type: 'renewal',
      billing_period: 30, initial_price: 0, renewal_price: plan.cents / 100, trial_period_days: 0,
      visibility: 'hidden', release_method: 'buy_now', unlimited_stock: true, sku: plan.key,
      metadata: { website_tier: tier },
    });
    if (!provider) { bindings[tier] = 'not-prepared'; continue; }
    cfg.plans[plan.key].plan = provider.id;
    await verifyProviderPlan(cfg, plan.key);
    bindings[tier] = provider.id;
  }
  return { sandbox: cfg.sandbox, applied: apply, bindings };
}
if (require.main === module) prepare({ production: process.argv.includes('--production'), apply: process.argv.includes('--apply') })
  .then(result => console.log(JSON.stringify(result)))
  .catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { prepare };
