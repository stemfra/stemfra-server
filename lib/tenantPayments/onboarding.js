const { validateSeller, verificationState } = require('./policy');

// Claim storage before creating a provider account. An uncertain provider result
// retains the claim so a retry cannot create a second business account.
async function connectSeller({ store, client, siteId, sandbox, parentAccount, email, country, title }) {
  let binding = await store.find(siteId, sandbox);
  if (!binding) {
    if (!email || typeof title !== 'string' || !title.trim() || title.length > 100 || !/^[A-Z]{2}$/.test(country)) {
      throw Object.assign(Error('Enter your business name and country.'), { status: 400 });
    }
    const claimed = await store.claim({ site_id: siteId, sandbox, state: 'verification_pending' });
    if (!claimed) throw Error('seller_creation_pending');
    const account = await client.accounts.create({
      // The pinned SDK predates the top-level external_id field. Whop supports
      // this metadata alias on every API version for idempotent seller creation.
      email, country, title, metadata: { stemfra_site_id: siteId, external_id: `stemfra:site:${siteId}` },
      send_customer_emails: false,
    }, { maxRetries: 0 });
    binding = { site_id: siteId, sandbox, account_id: account.id };
    validateSeller(account, binding, parentAccount);
    await store.bind({ ...binding, state: verificationState(account) });
  }
  if (!binding.account_id) throw Error('seller_creation_pending');
  return validateSeller(await client.accounts.retrieve({ id: binding.account_id }), binding, parentAccount);
}

async function onboardingLink({ client, accountId, cmsOrigin, sandbox }) {
  if (typeof sandbox !== 'boolean') throw Error('invalid_onboarding_environment');
  if (new URL(cmsOrigin).protocol !== 'https:') throw Error('invalid_onboarding_return_origin');
  const destination = new URL('/settings/payments', cmsOrigin).href;
  const link = await client.accountLinks.create({ account_id: accountId,
    refresh_url: destination, return_url: destination, use_case: 'account_onboarding' });
  const url = new URL(link.url);
  if (url.protocol !== 'https:' || url.hostname !== (sandbox ? 'sandbox.whop.com' : 'whop.com') || url.username || url.password) {
    throw Error('invalid_onboarding_destination');
  }
  return { url: url.href, expiresAt: link.expires_at };
}
module.exports = { connectSeller, onboardingLink };
