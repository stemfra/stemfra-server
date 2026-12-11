// Marketplace is Basic with its own acquisition price. It enters the same
// owned website billing ledger and lifecycle as every other CMS subscription.
async function complete(db, purchase, user, siteId, dependencies = {}) {
  const snapshot = purchase.snapshot;
  if (!snapshot?.paid || snapshot.order_id !== purchase.id || snapshot.plan_key !== 'marketplace'
    || snapshot.plan_id !== purchase.plan_id || snapshot.currency !== 'USD' || snapshot.monthly_cents !== 2000
    || !purchase.checkout_id || !user?.id || user.id !== purchase.auth_user_id) throw Error('Marketplace billing binding mismatch.');
  const saveBilling = dependencies.saveBilling || require('./billingProfile').saveCompanyBillingProfile;
  const prepareMedia = dependencies.prepareMedia || dependencies.attach || (async id => {
    require('./localizeSiteMedia').scheduleLocalizeSiteMedia(id);
  });
  const names = String(snapshot.customer_name || '').trim().split(/\s+/);
  await saveBilling(siteId, { ...(snapshot.billing_address || {}), first_name: names[0] || null, last_name: names.slice(1).join(' ') || null });
  const intent = await db.from('whop_checkout_intents').upsert({ id: purchase.id, site_id: siteId,
    requested_by: user.id, receipt_email: user.email, product: 'website', plan_key: 'marketplace',
    plan_id: purchase.plan_id, sandbox: purchase.sandbox, checkout_id: purchase.checkout_id,
    acquisition_mode: 'checkout' }, { onConflict: 'id', ignoreDuplicates: true });
  if (intent.error) throw intent.error;
  const result = await db.rpc('whop_reconcile', { p_event: `purchase-${purchase.id}`, p_type: 'payment.succeeded',
    p_snapshot: { ...snapshot, product: 'website' }, p_sandbox: purchase.sandbox });
  if (result.error) throw result.error;
  await prepareMedia(siteId);
}
module.exports = { complete };
