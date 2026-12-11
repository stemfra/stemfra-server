const plans = require('./websitePlans');
function tierPrice(key) {
  if (key === 'marketplace') return plans.offer(key);
  const tier = Object.keys(plans.PLANS).find(name => plans.PLANS[name].key === key);
  return tier ? plans.offer(tier) : null;
}
// Recovery must keep the site's purchased tier, rather than silently quoting
// the legacy Business price. Never infer a tier from the monthly amount alone.
async function siteWebsitePrice(siteId, currency, store = require('../config/supabase')) {
  const result = await store.from('subscriptions').select('metadata').eq('site_id', siteId).maybeSingle();
  if (result.error) throw Object.assign(Error('Could not load your subscription price.'), { status: 503 });
  return tierPrice(result.data?.metadata?.website_plan_key) || require('./whop/websitePrices').price(currency);
}
module.exports = { siteWebsitePrice, tierPrice };
