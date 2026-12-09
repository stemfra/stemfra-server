const { test } = require('node:test');
const assert = require('node:assert/strict');
const { connectSeller, onboardingLink } = require('../lib/tenantPayments/onboarding');
function fixture() {
  let row; let creates = 0;
  const account = { id: 'biz_child', parent_account: { id: 'biz_parent' }, metadata: { stemfra_site_id: 'site-a' } };
  const store = {
    find: async () => row,
    claim: async value => { if (row) return false; row = value; return true; },
    bind: async value => { row = value; },
  };
  const client = { accounts: { create: async () => { creates++; return account; }, retrieve: async () => account } };
  return { input: { store, client, siteId: 'site-a', sandbox: true, parentAccount: 'biz_parent', email: 'owner@example.com', country: 'US', title: 'Business' }, creates: () => creates };
}
test('repeated connection reuses the stored business', async () => {
  const f = fixture(); await connectSeller(f.input); await connectSeller(f.input);
  assert.equal(f.creates(), 1);
});
test('concurrent connection requests cannot create two businesses', async () => {
  const f = fixture(); const results = await Promise.allSettled([connectSeller(f.input), connectSeller(f.input)]);
  assert.equal(f.creates(), 1); assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
});
test('uncertain provider creation retains its claim and blocks another create', async () => {
  const f = fixture(); let calls = 0;
  f.input.client.accounts.create = async () => { calls++; throw Error('timeout'); };
  await assert.rejects(connectSeller(f.input), /timeout/);
  await assert.rejects(connectSeller(f.input), /seller_creation_pending/);
  assert.equal(calls, 1);
});
test('wrong parent cannot be bound or returned', async () => {
  const f = fixture(); f.input.parentAccount = 'biz_other';
  await assert.rejects(connectSeller(f.input), /seller_binding_mismatch/);
});
test('onboarding redirects use configured CMS origin and validated Whop destination', async () => {
  let request;
  const client = { accountLinks: { create: async value => { request = value; return { url: 'https://sandbox.whop.com/verify-identity/biz_child/', expires_at: 'later' }; } } };
  const args = { client, accountId: 'biz_child', cmsOrigin: 'https://localhost:5180', sandbox: true };
  assert.match((await onboardingLink(args)).url, /^https:\/\/sandbox.whop.com\//);
  assert.equal(request.return_url, 'https://localhost:5180/settings/payments');
  client.accountLinks.create = async () => ({ url: 'https://whop.com.attacker.example/' });
  await assert.rejects(onboardingLink(args), /invalid_onboarding_destination/);
  client.accountLinks.create = async () => ({ url: 'https://whop.com/verify-identity/biz_child/' });
  await assert.rejects(onboardingLink(args), /invalid_onboarding_destination/);
});
test('existing seller resumes without business input or another account creation', async () => {
  const f = fixture(); await connectSeller(f.input);
  await connectSeller({ ...f.input, title: '', country: '' });
  assert.equal(f.creates(), 1);
});
test('invalid business input cannot claim storage or create a merchant', async () => {
  const f = fixture(); await assert.rejects(connectSeller({ ...f.input, country: '' }), /business name and country/);
  await connectSeller(f.input); assert.equal(f.creates(), 1);
});
test('HTTP return URL is rejected before contacting Whop', async () => {
  await assert.rejects(onboardingLink({ client: {}, accountId: 'biz_child', cmsOrigin: 'http://localhost:5180', sandbox: true }), /invalid_onboarding_return_origin/);
});
test('new merchant has a stable site identity and creation has no automatic retries', async () => {
  const f = fixture(); const create = f.input.client.accounts.create;
  f.input.client.accounts.create = async (request, options) => {
    assert.equal(request.metadata.external_id, 'stemfra:site:site-a');
    assert.equal(options.maxRetries, 0);
    assert.equal(request.orchestration_enabled, undefined);
    assert.equal(request.dispute_fighter_enabled, undefined);
    return create();
  };
  await connectSeller(f.input);
});
