const router = require('express').Router();
const db = require('../../config/supabase');
const { requireCmsAuth, verifySiteOwnership } = require('../../middleware/cmsAuth');
const { config } = require('../../lib/tenantPayments/config');
const { validateSeller, verificationState } = require('../../lib/tenantPayments/policy');
const { collectionAvailable } = require('../../lib/tenantPayments/checkout');
const { connectSeller, onboardingLink } = require('../../lib/tenantPayments/onboarding');
router.use(requireCmsAuth);
async function context(req) {
  const siteId = req.query.siteId || req.body?.siteId;
  if (typeof siteId !== 'string' || !/^[0-9a-f-]{36}$/i.test(siteId) || !await verifySiteOwnership(req.cmsUser.id, siteId)) {
    throw Object.assign(Error('Not your site'), { status: 403 });
  }
  return { siteId, cfg: config() };
}
router.get('/status', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const { siteId, cfg } = await context(req);
    if (!cfg) return res.json({ available: false, connected: false, onlinePaymentsEnabled: false, platformFeeCents: 0 });
    const row = await db.from('tenant_whop_accounts').select('*').eq('site_id', siteId).eq('sandbox', cfg.sandbox).maybeSingle();
    if (row.error) throw Error('seller_storage_unavailable');
    if (!row.data?.account_id) return res.json({ available: true, connected: false, state: 'not_connected', onlinePaymentsEnabled: false, platformFeeCents: 0 });
    const account = validateSeller(await cfg.client.accounts.retrieve({ id: row.data.account_id }), row.data, cfg.parentAccount);
    const state = verificationState(account);
    const saved = await db.from('tenant_whop_accounts').update({ state, updated_at: new Date().toISOString() }).eq('site_id', siteId).eq('sandbox', cfg.sandbox);
    if (saved.error) throw Error('seller_storage_unavailable');
    res.json({ available: true, connected: true, state, canEnable: collectionAvailable(cfg) && state === 'verified' && account.capabilities?.accept_card_payments === 'active', onlinePaymentsEnabled: collectionAvailable(cfg) && row.data.collection_enabled && state === 'verified' && account.capabilities?.accept_card_payments === 'active', platformFeeCents: 0 });
  } catch (e) { res.status(e.status === 403 ? 403 : 503).json({ error: e.status === 403 ? 'Not your site' : 'Business payment status is temporarily unavailable. Pay at venue remains available.' }); }
});
router.post('/collection', async (req,res) => {
  try {
    const {siteId,cfg}=await context(req);
    if(!cfg || typeof req.body.enabled!=='boolean') return res.status(400).json({error:'Invalid payment setting.'});
    const site=await db.from('sites').select('owner_contact_id').eq('id',siteId).single();
    const owner=await db.from('contacts').select('auth_user_id').eq('id',site.data?.owner_contact_id).single();
    if(owner.error||owner.data?.auth_user_id!==req.cmsUser.id)return res.status(403).json({error:'Only the account owner can change business payments.'});
    const row=await db.from('tenant_whop_accounts').select('*').eq('site_id',siteId).eq('sandbox',cfg.sandbox).single();
    if(row.error||!row.data.account_id)throw Error('seller_missing');
    if(req.body.enabled){
      const a=validateSeller(await cfg.client.accounts.retrieve({id:row.data.account_id}),row.data,cfg.parentAccount);
      if(!collectionAvailable(cfg)||verificationState(a)!=='verified'||a.capabilities?.accept_card_payments!=='active')return res.status(409).json({error:'Online payments are not ready. Pay at venue remains available.'});
    }
    const r=await db.from('tenant_whop_accounts').update({collection_enabled:req.body.enabled,updated_at:new Date().toISOString()}).eq('site_id',siteId).eq('sandbox',cfg.sandbox);
    if(r.error)throw Error('save_failed');
    res.json({ok:true});
  }catch(e){res.status(e.status||503).json({error:'Could not change online payments.'});}
});
router.post('/connect', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const { siteId, cfg } = await context(req);
    if (!cfg) return res.status(503).json({ error: 'Online payment setup is not available yet.' });
    // Financial onboarding must use the actual owner, not the staff bypass.
    const site = await db.from('sites').select('owner_contact_id').eq('id', siteId).single();
    if (site.error) throw Error('seller_storage_unavailable');
    const owner = await db.from('contacts').select('auth_user_id').eq('id', site.data.owner_contact_id).single();
    if (owner.error || owner.data?.auth_user_id !== req.cmsUser.id) return res.status(403).json({ error: 'The account owner must connect business payments.' });
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const country = typeof req.body.country === 'string' ? req.body.country.toUpperCase() : '';
    const store = {
      async find(id, sandbox) {
        const result = await db.from('tenant_whop_accounts').select('*').eq('site_id', id).eq('sandbox', sandbox).maybeSingle();
        if (result.error) throw Error('seller_storage_unavailable');
        return result.data;
      },
      async claim(value) {
        const result = await db.from('tenant_whop_accounts').insert(value);
        if (result.error?.code === '23505') return false;
        if (result.error) throw Error('seller_storage_unavailable');
        return true;
      },
      async bind(value) {
        const result = await db.from('tenant_whop_accounts').update({ account_id: value.account_id, state: value.state, updated_at: new Date().toISOString() })
          .eq('site_id', value.site_id).eq('sandbox', value.sandbox).is('account_id', null).select('account_id').single();
        if (result.error || result.data?.account_id !== value.account_id) throw Error('seller_storage_unavailable');
      },
    };
    const account = await connectSeller({ store, client: cfg.client, siteId, sandbox: cfg.sandbox,
      parentAccount: cfg.parentAccount, email: req.cmsUser.email, title, country });
    res.json(await onboardingLink({ client: cfg.client, accountId: account.id, cmsOrigin: cfg.cmsOrigin, sandbox: cfg.sandbox }));
  } catch (e) {
    const pending = e.message === 'seller_creation_pending';
    console.warn('[tenant-payments] setup failed', { code: e.statusCode || e.status || null, reason: e.message?.startsWith('Invalid WHOP_') ? e.message : pending ? 'seller_creation_pending' : 'onboarding_unavailable' });
    res.status(e.status === 403 ? 403 : e.status === 400 ? 400 : pending ? 409 : 503).json({ error: e.status === 400 ? 'Enter your business name and country.' : pending
      ? 'Business payment setup is being checked. Please contact support before trying again.'
      : 'Business payment setup is temporarily unavailable. Pay at venue remains available.' });
  }
});
module.exports = router;
