// New Websites plans. Legacy managed_website keys retain Business entitlements.
const PLANS = Object.freeze({
  basic: { key: 'managed_website_basic', name: 'Basic', cents: 5000, smart: true, frontdesk: false },
  standard: { key: 'managed_website_standard', name: 'Standard', cents: 19900, smart: false, frontdesk: false },
  business: { key: 'managed_website_business', name: 'Business', cents: 29900, smart: false, frontdesk: true },
});
const MARKETPLACE_PLAN = Object.freeze({ ...PLANS.basic, key: 'marketplace', name: 'Marketplace', cents: 2000 });
function planFor(value) {
  if (value === 'marketplace') return MARKETPLACE_PLAN;
  if (Object.hasOwn(PLANS, value)) return PLANS[value];
  return Object.values(PLANS).find(plan => plan.key === value)
    || (/^managed_website(?:_(?:cad|gbp|kes|private_test))?$/.test(value || '') ? PLANS.business : null);
}
function offer(tier, subscription) {
  const marketplace = subscription?.metadata?.acquisition_product === 'marketplace' || subscription?.metadata?.website_plan_key === 'marketplace';
  const plan = tier === 'marketplace' || (tier === 'basic' && marketplace) ? MARKETPLACE_PLAN : Object.hasOwn(PLANS, tier) ? PLANS[tier] : null;
  if (!plan) throw Object.assign(Error('Choose an available website plan.'), { status: 400 });
  return { ...plan, currency: 'USD', version: `${plan.key}:USD:${plan.cents}:v1` };
}
function basicSeeds() {
  try {
    const seeds = JSON.parse(process.env.WEBSITE_BASIC_SEED_SITE_IDS || '{}');
    if (!seeds || Array.isArray(seeds) || typeof seeds !== 'object') return {};
    return Object.fromEntries(Object.entries(seeds).filter(([vertical,id]) =>
      ['barbershops','salons','massage','spa'].includes(vertical) && /^[0-9a-f-]{36}$/i.test(id)));
  } catch { return {}; }
}
function basicSource(vertical) { return basicSeeds()[vertical] || null; }
function configured(cfg, tier) {
  const plan = offer(tier);
  const catalogue = require('./managedWebsiteCatalogue').current();
  const registered = !catalogue || catalogue.rows.some(row => row.sandbox === cfg.sandbox
    && row.plan_key === plan.key && row.currency === plan.currency && row.monthly_cents === plan.cents);
  return registered && !!cfg.plans[plan.key]?.plan && (!plan.smart || Object.keys(basicSeeds()).length > 0);
}
async function verifyProviderPlan(cfg, key) {
  const plan = key === 'marketplace' ? MARKETPLACE_PLAN : Object.values(PLANS).find(entry => entry.key === key);
  if (!plan) return;
  const binding = cfg.plans[key];
  const provider = await cfg.client.plans.retrieve({ id: binding.plan, account_id: cfg.account });
  if (provider.account?.id !== cfg.account || String(provider.currency).toUpperCase() !== 'USD'
    || Math.round(Number(provider.renewal_price) * 100) !== plan.cents
    || Number(provider.billing_period) !== 30 || Number(provider.initial_price || 0) !== 0
    || Number(provider.trial_period_days || 0) !== 0 || provider.plan_type !== 'renewal'
    || provider.split_pay_required_payments) {
    throw Object.assign(Error('This website plan is temporarily unavailable while billing is being updated.'), { status: 503 });
  }
}
module.exports = { PLANS, MARKETPLACE_PLAN, planFor, offer, configured, verifyProviderPlan, basicSeeds, basicSource };
