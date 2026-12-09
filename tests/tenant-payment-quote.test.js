const { test } = require('node:test');
const assert = require('node:assert/strict');
const { servicePurchase, quoteService } = require('../lib/tenantPayments/quote');
function input() {
  return { binding: { site_id: 'site-a', account_id: 'biz_a' }, parentAccount: 'biz_parent',
    account: { id: 'biz_a', parent_account: { id: 'biz_parent' }, metadata: { stemfra_site_id: 'site-a' }, verification: { individual: { status: 'approved' } }, capabilities: { accept_card_payments: 'active' } },
    service: { id: 'service-a', site_id: 'site-a', name: 'Haircut', price_cents: 4000, currency: 'USD' } };
}
test('service purchase is a one-time merchant charge with no Stemfra commission', () => {
  const purchase = servicePurchase(input());
  assert.equal(purchase.account_id, 'biz_a'); assert.equal(purchase.plan.initial_price, 40);
  assert.equal(purchase.plan.plan_type, 'one_time'); assert.equal(purchase.plan.application_fee_amount, undefined);
});
test('pending verification, inactive cards and cross-site services cannot be quoted', () => {
  const a = input(); a.account.verification = {}; assert.throws(() => servicePurchase(a), /seller_not_ready/);
  const b = input(); b.account.capabilities.accept_card_payments = 'inactive'; assert.throws(() => servicePurchase(b), /seller_not_ready/);
  const c = input(); c.service.site_id = 'site-b'; assert.throws(() => servicePurchase(c), /service_not_payable/);
});
test('provider quote must match seller, server price, currency and expiry', async () => {
  const quote = { id: 'pq_a', account_id: 'biz_a', currency: 'usd', subtotal: { amount: '40', currency: 'usd' }, total: { amount: '43.20', currency: 'usd' }, tax_amount: { amount: '3.20', currency: 'usd' }, expires_at: new Date(Date.now() + 60000).toISOString() };
  const args = { ...input(), address: { line1: '123 Main Street', city: 'New York', country: 'US' }, client: { paymentQuotes: { create: async () => quote } } };
  assert.equal((await quoteService(args)).totalCents, 4320);
  for (const patch of [{ account_id: 'biz_other' }, { currency: 'cad' }, { subtotal: { amount: '1', currency: 'usd' } }, { expires_at: 'invalid' }, { tax_status: 'unavailable' }]) {
    args.client.paymentQuotes.create = async () => ({ ...quote, ...patch });
    await assert.rejects(quoteService(args), /quote_mismatch/);
  }
});
