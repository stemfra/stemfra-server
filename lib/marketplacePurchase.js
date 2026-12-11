const { randomUUID, randomBytes, timingSafeEqual } = require('node:crypto');
const { digest } = require('./managedWebsitePurchase');
const { checkoutSelection } = require('./marketplaceCheckout');
const { claimAddress } = require('./marketplaceClaimEmail');
const { marketplaceOrigin, marketplaceReturnUrl } = require('./marketplaceCheckout');

const unavailable = () => Object.assign(Error('Checkout is temporarily unavailable.'), { status: 503 });
const missingPurchase = () => Object.assign(Error('Purchase not found.'), { status: 404 });

async function start(db, cfg, body) {
  const { offer, listingSlug, teamSize, country } = checkoutSelection(body);
  const plan = cfg.plans.marketplace;
  if (!plan?.plan || plan.cents !== offer.monthlyCents || plan.currency !== offer.currency) throw unavailable();
  marketplaceOrigin(cfg.sandbox);
  let listingId = null;
  if (listingSlug) {
    const result = await db.from('marketplace_listings').select('id,site_id,source_label,source_url')
      .eq('slug', listingSlug).eq('status', 'published').eq('owner_visible', true)
      .eq('source_approved', true).eq('claimed', false).maybeSingle();
    if (result.error) throw unavailable();
    if (!result.data) throw Object.assign(Error('This listing is unavailable to claim.'), { status: 409 });
    await claimAddress(db, result.data);
    listingId = result.data.id;
  }
  const id = randomUUID();
  const key = randomBytes(32).toString('hex');
  const result = await db.from('marketplace_purchases').insert({
    id, secret_hash: digest(key), sandbox: cfg.sandbox, plan_id: plan.plan,
    currency: offer.currency, monthly_cents: offer.monthlyCents, listing_id: listingId,
    selection: { listingSlug, teamSize, country, pricingVersion: offer.version, legalVersions: { businessTerms: '2026-12-11-v2', privacy: '2026-12-11', refund: '2026-12-11-v2' }, acceptedAt: new Date().toISOString() },
  });
  if (result.error) throw unavailable();
  const cardReturn = marketplaceReturnUrl(cfg.sandbox, id);
  const checkout = await require('./whop/core').checkout(cfg, { id, product: 'website', plan_key: 'marketplace' }, cardReturn.href);
  const stored = await db.from('marketplace_purchases').update({ checkout_id: checkout.checkoutId }).eq('id', id);
  if (stored.error) throw unavailable();
  return { id, key, embeddedCheckout: {
    customCard: { accountId: cfg.account, planId: plan.plan, environment: cfg.sandbox ? 'sandbox' : 'production' }, cardReturnUrl: cardReturn.href,
  } };
}

async function load(db, cfg, id, key) {
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) ||
      typeof key !== 'string' || !/^[a-f0-9]{64}$/.test(key)) throw missingPurchase();
  const { data, error } = await db.from('marketplace_purchases').select('*')
    .eq('id', id).eq('sandbox', cfg.sandbox).maybeSingle();
  if (error) throw unavailable();
  if (!data || !timingSafeEqual(Buffer.from(data.secret_hash, 'hex'), Buffer.from(digest(key), 'hex'))) throw missingPurchase();
  return data;
}

// Only a provider-retrieved snapshot can enter here. Browser returns and
// membership activation alone cannot establish the initial payment.
async function receive(db, cfg, snapshot) {
  if (!snapshot || !['website','marketplace'].includes(snapshot.product) || snapshot.plan_key !== 'marketplace' || !snapshot.order_id || (snapshot.paid && !snapshot.payment_id)) return false;
  const { data, error } = await db.from('marketplace_purchases').select('*')
    .eq('id', snapshot.order_id).eq('sandbox', cfg.sandbox).maybeSingle();
  if (error) throw unavailable();
  if (!data || data.state === 'complete') return false;
  if (data.plan_id !== snapshot.plan_id || data.currency !== snapshot.currency ||
      data.monthly_cents !== snapshot.monthly_cents || (snapshot.checkout_id && snapshot.checkout_id !== data.checkout_id)) throw Error('Marketplace purchase binding mismatch.');
  if (!snapshot.paid) return true;
  if (!snapshot.customer_email || snapshot.status !== 'active' || !Number.isFinite(Date.parse(snapshot.period_end)) || Date.parse(snapshot.period_end) <= Date.now()) throw Error('Incomplete Marketplace payment details.');
  if (data.state !== 'pending') return data.payment_id === snapshot.payment_id;
  const saved = await db.from('marketplace_purchases').update({
    state: 'paid', payment_id: snapshot.payment_id, snapshot,
  }).eq('id', data.id).eq('state', 'pending').select('id').maybeSingle();
  if (saved.error) throw unavailable();
  if (saved.data) return true;
  // Another delivery may have completed the transition concurrently.
  const winner = await db.from('marketplace_purchases').select('payment_id').eq('id', data.id).maybeSingle();
  if (winner.error) throw unavailable();
  return winner.data?.payment_id === snapshot.payment_id;
}

function cards(db) {
  return require('./purchaseCard').createPurchaseCard({
    db, table: 'marketplace_purchases', product: 'website', label: 'Marketplace',
    assertCustom(p, cfg) {
      if (cfg.sandbox !== p.sandbox || cfg.plans.marketplace?.plan !== p.plan_id ||
          p.monthly_cents !== cfg.plans.marketplace?.cents) throw unavailable();
    },
    cardReturnUrl(cfg, id) {
      return marketplaceReturnUrl(cfg.sandbox, id).href;
    },
    async save(id, patch) {
      const { error } = await db.from('marketplace_purchases').update(patch).eq('id', id);
      if (error) throw unavailable();
    },
  });
}

async function verifyCode(db, row, code, authFactory = verificationAuth) {
  if (!row.snapshot?.paid || !row.auth_user_id) {
    throw Object.assign(Error('Request a verification code for your paid checkout first.'), { status: 409 });
  }
  if (typeof code !== 'string' || !/^\d{8}$/.test(code)) {
    throw Object.assign(Error('Enter the eight-digit verification code.'), { status: 400 });
  }
  const { data, error } = await authFactory().verifyOtp({
    email: row.snapshot.customer_email.toLowerCase(), token: code, type: 'email',
  });
  if (error || !data.session || !require('./managedWebsitePurchase').isPurchaseOwner(row, data.user)) {
    throw Object.assign(Error('That code could not be verified. Check it or request a new one.'), { status: 400 });
  }
  const grant = randomBytes(32).toString('hex');
  const result = await db.from('marketplace_purchases').update({
    setup_grant_hash: digest(grant), setup_grant_expires_at: new Date(Date.now() + 120000).toISOString(),
  }).eq('id', row.id).eq('auth_user_id', data.user.id).select('id').maybeSingle();
  if (result.error || !result.data) throw unavailable();
  return { grant };
}

function verificationAuth() {
  return require('@supabase/supabase-js').createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).auth;
}

async function complete(db, row, input, provision = (...args) => require('./paidWebsiteProvision').provision(...args)) {
  if (!row.snapshot?.paid || !row.auth_user_id || !/^[a-f0-9]{64}$/.test(input.grant || '')) {
    throw Object.assign(Error('Verify your email again to continue.'), { status: 410 });
  }
  const company = typeof input.company === 'string' ? input.company.trim() : '';
  if (!company || company.length > 200) throw Object.assign(Error('Enter your business name.'), { status: 400 });
  if (!row.listing_id && !require('./marketplace').CATEGORIES.includes(input.category)) {
    throw Object.assign(Error('Choose your business category.'), { status: 400 });
  }
  const needsPassword = row.new_account && !row.site_id;
  if (needsPassword && (typeof input.password !== 'string' || input.password.length < 8)) {
    throw Object.assign(Error('Use at least 8 characters for your password.'), { status: 400 });
  }
  const auth = await db.auth.admin.getUserById(row.auth_user_id);
  if (auth.error || !require('./managedWebsitePurchase').isPurchaseOwner(row, auth.data.user)) {
    throw Object.assign(Error('Verify your email again to continue.'), { status: 403 });
  }
  const claim = await db.from('marketplace_purchases').update({ setup_grant_hash: null, setup_grant_expires_at: null,
    ...(!row.listing_id ? { listing_category: input.category } : {}) })
    .eq('id', row.id).eq('setup_grant_hash', digest(input.grant))
    .gt('setup_grant_expires_at', new Date().toISOString()).select('id').maybeSingle();
  if (claim.error) throw unavailable();
  if (!claim.data) throw Object.assign(Error('Your setup link expired. Verify your email again to continue.'), { status: 410 });
  if (row.state === 'complete' && row.site_id) return { siteId: row.site_id };
  if (needsPassword) {
    const changed = await db.auth.admin.updateUserById(auth.data.user.id, { password: input.password });
    if (changed.error) throw Object.assign(Error('Request a new code and choose another password.'), { status: 400 });
  }
  const siteId = row.site_id || (await provision(row, auth.data.user, company, 'marketplace')).site.siteId;
  await require('./marketplaceBilling').complete(db, row, auth.data.user, siteId);
  const result = await db.from('marketplace_purchases').update({ state: 'complete', completed_at: new Date().toISOString() })
    .eq('id', row.id).eq('site_id', siteId).select('id').maybeSingle();
  if (result.error || !result.data) throw unavailable();
  return { siteId };
}

module.exports = { start, load, receive, cards, verifyCode, complete };
