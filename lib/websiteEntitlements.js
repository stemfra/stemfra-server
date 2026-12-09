const { planFor } = require('./websitePlans');
async function websiteEntitlements(store, siteId) {
  const subscription = await store.from('subscriptions').select('metadata').eq('site_id', siteId).maybeSingle();
  if (subscription.error) throw Object.assign(Error('Subscription access is temporarily unavailable.'), { status: 503 });
  const current = planFor(subscription.data?.metadata?.website_plan_key);
  if (current) return { name: current.name, frontdesk: current.frontdesk };
  const result = await store.from('managed_website_purchases').select('plan_key')
    .eq('site_id', siteId).eq('state', 'complete').maybeSingle();
  if (result.error) throw Object.assign(Error('Subscription access is temporarily unavailable.'), { status: 503 });
  const plan = planFor(result.data?.plan_key);
  return { name: plan?.name || null, frontdesk: plan?.frontdesk !== false };
}
module.exports = { websiteEntitlements };
