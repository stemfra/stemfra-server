// The server owns the subscription terms for both solo and team listings.
const OFFER = Object.freeze({
  product: 'marketplace',
  name: 'Marketplace',
  currency: 'USD',
  monthlyCents: require('./websitePlans').MARKETPLACE_PLAN.cents,
  version: 'marketplace-usd-20-v1',
});
const teamSizes = new Set(['solo', '2-5', '6-10', '11+']);

function checkoutSelection(body = {}) {
  if (body.product !== OFFER.product || body.subscriptionCurrency !== OFFER.currency ||
      body.pricingVersion !== OFFER.version) {
    throw Object.assign(Error('The subscription price has changed. Refresh checkout to continue.'), { status: 409 });
  }
  if (body.termsAccepted !== true || !/^[A-Z]{2}$/.test(typeof body.country === 'string' ? body.country : '')) {
    throw Object.assign(Error('Confirm your billing country and subscription terms.'), { status: 400 });
  }
  const listingSlug = body.listingSlug || '';
  const teamSize = body.teamSize || '';
  if ((listingSlug || teamSize) && (typeof listingSlug !== 'string' || listingSlug.length > 240 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(listingSlug) || !teamSizes.has(teamSize))) {
    throw Object.assign(Error('Choose your business and team size again.'), { status: 400 });
  }
  return { offer: OFFER, country: body.country, listingSlug, teamSize };
}

async function verifyMarketplacePlan(cfg) {
  const expected = cfg.plans.marketplace.plan;
  const plan = await cfg.client.plans.retrieve({ id: expected });
  if (plan.id !== expected || plan.account?.id !== cfg.account || plan.currency !== 'usd' ||
      plan.plan_type !== 'renewal' || plan.billing_period !== 30 || plan.initial_price !== 0 || plan.renewal_price !== OFFER.monthlyCents / 100 ||
      Number(plan.trial_period_days ?? 0) !== 0 || plan.split_pay_required_payments ||
      require('./whop/core').cents(plan.initial_price_due) !== OFFER.monthlyCents) {
    throw Error('Marketplace subscription terms do not match the approved offer.');
  }
}

function marketplaceOrigin(sandbox) {
  const value = require('./checkoutOrigins').origin('MARKETPLACE_CHECKOUT_ORIGIN', { local: sandbox });
  if (new URL(value).protocol !== 'https:') throw Object.assign(Error('Set MARKETPLACE_CHECKOUT_ORIGIN to HTTPS for card checkout.'), {status:503});
  return value;
}
function marketplaceProviderOrigin(sandbox) {
  const selected = require('./checkoutOrigins').origin('MARKETPLACE_PROVIDER_RETURN_ORIGIN', { optional:true, relay:sandbox }) || marketplaceOrigin(sandbox);
  if (['localhost','127.0.0.1','[::1]'].includes(new URL(selected).hostname)) throw Object.assign(Error('Set MARKETPLACE_PROVIDER_RETURN_ORIGIN to a public HTTPS origin for provider redirects.'), {status:503});
  return selected;
}
function marketplaceReturnUrl(sandbox,id) {
  const url = new URL('/checkout', marketplaceProviderOrigin(sandbox));
  url.searchParams.set('purchase', id);
  return url;
}
async function verifyMarketplaceProvisioning(cfg, db) {
  marketplaceOrigin(cfg.sandbox);
  marketplaceProviderOrigin(cfg.sandbox);
  const source = process.env.MARKETPLACE_SMART_SEED_SITE_ID;
  if (!source || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(source)) {
    throw Error('Set MARKETPLACE_SMART_SEED_SITE_ID.');
  }
  const ready = await db.rpc('marketplace_provisioning_ready', { p_source: source });
  if (ready.error || ready.data !== true) throw Error('Marketplace CMS provisioning is unavailable.');
  const price = await db.from('managed_website_prices').select('plan_id,monthly_cents,currency').eq('sandbox', cfg.sandbox).eq('plan_key', 'marketplace').maybeSingle();
  if (price.error || price.data?.monthly_cents !== OFFER.monthlyCents || price.data?.currency !== OFFER.currency
    || (price.data.plan_id && price.data.plan_id !== cfg.plans.marketplace.plan)) throw Error('Marketplace billing catalogue is unavailable.');
}

function createMarketplaceCheckoutRouter({
  enabled = () => process.env.MARKETPLACE_PURCHASE_ENABLED === 'true',
  config = () => require('./whop/core').marketplaceConfig(),
  database = () => require('../config/supabase'),
} = {}) {
  const router = require('express').Router();
  const service = require('./marketplacePurchase');
  const unavailable = 'Checkout is temporarily unavailable. Please try again later.';
  router.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  router.get('/offer', async (_req, res) => {
    let available = false;
    if (enabled()) {
      try {
        const cfg = config();
        await verifyMarketplaceProvisioning(cfg, database());
        await verifyMarketplacePlan(cfg);
        available = true;
      } catch { /* The approved price is still public. */ }
    }
    res.json({ ...OFFER, available });
  });
  router.use((_req, res, next) => enabled() ? next() : res.status(503).json({ error: unavailable }));
  function route(handler, verifyNewPayment = false) {
    return async (req, res) => {
      try {
        const cfg = config();
        const db = database();
        if (verifyNewPayment) {
          await verifyMarketplaceProvisioning(cfg, db);
          await verifyMarketplacePlan(cfg);
        }
        res.json(await handler(req, cfg, db));
      }
      catch (error) {
        const status = [400, 403, 404, 409, 410, 429].includes(error.status) ? error.status : 503;
        res.status(status).json({ error: status === 503 ? unavailable : error.message });
      }
    };
  }
  router.get('/cart/card-config', route((req, cfg) => {
    if (req.query.currency !== OFFER.currency || req.query.version !== OFFER.version) {
      throw Object.assign(Error('The subscription price has changed. Refresh checkout to continue.'), { status: 409 });
    }
    return { accountId: cfg.account, planId: cfg.plans.marketplace.plan, environment: cfg.sandbox ? 'sandbox' : 'production' };
  }, true));
  router.post('/start', route((req, cfg, db) => service.start(db, cfg, req.body || {}), true));
  const load = (req, cfg, db) => service.load(db, cfg, req.body?.id, req.body?.key);
  router.post('/card/quote', route(async (req, cfg, db) =>
    service.cards(db).quoteCard(await load(req, cfg, db), cfg, req.body.address), true));
  router.post('/card/confirm', route(async (req, cfg, db) =>
    service.cards(db).confirmCard(await load(req, cfg, db), cfg, req.body), true));
  router.post('/code', route(async (req, cfg, db) => {
    const row = await load(req, cfg, db);
    const send = require('./purchaseVerification').createCodeSender({
      db, table: 'marketplace_purchases', mail: require('./mailer').sendMail, setupName: 'marketplace account',
      resumeUrl: p => new URL('/checkout', marketplaceOrigin(p.sandbox)),
      async save(id, patch) {
        const result = await db.from('marketplace_purchases').update(patch).eq('id', id);
        if (result.error) throw result.error;
      },
    });
    return send(row, req.body.key);
  }));
  router.post('/cart/verify', route(async (req, cfg, db) => {
    const row = await load(req, cfg, db);
    return service.verifyCode(db, row, req.body.code);
  }));
  router.post('/cart/complete', route(async (req, cfg, db) => {
    const row = await load(req, cfg, db);
    const result = await service.complete(db, row, req.body);
    const { data, error } = await db.auth.admin.generateLink({ type: 'magiclink', email: row.snapshot.customer_email });
    if (error || data?.user?.id !== row.auth_user_id || !data.properties?.hashed_token) return result;
    return { ...result, cmsToken: data.properties.hashed_token };
  }));
  router.post('/status', route(async (req, cfg, db) => {
    let row = await load(req, cfg, db);
    const paymentId = row.selection.cardAttempt?.paymentId || req.body.paymentId;
    if (row.state === 'pending' && row.selection.cardAttempt && typeof paymentId === 'string' && /^pay_[a-zA-Z0-9]+$/.test(paymentId)) {
      const snapshot = await require('./whop/core').snapshot(cfg, { type: 'payment.succeeded', data: { id: paymentId } });
      if (snapshot?.order_id === row.id && await service.receive(db, cfg, snapshot)) row = await load(req, cfg, db);
    }
    return { state: row.state, needsCategory: !row.listing_id, email: row.snapshot?.customer_email, codeSentAt: row.otp_sent_at,
      newAccount: row.new_account === true, cardPaymentStarted: Boolean(row.selection.cardAttempt),
      cardPaymentId: row.selection.cardAttempt?.paymentId || null };
  }));
  router.use((_req, res) => res.status(503).json({ error: unavailable }));
  return router;
}

module.exports = { marketplaceOrigin, marketplaceProviderOrigin, marketplaceReturnUrl, OFFER, verifyMarketplacePlan, checkoutSelection, createMarketplaceCheckoutRouter };
