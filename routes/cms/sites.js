const express = require('express');
const router = express.Router();
const catalogue = require('../../lib/managedWebsiteCatalogue');
router.use(catalogue.middleware);
const { requireCmsAuth } = require('../../middleware/cmsAuth');
const { createSite, cloneOwnSite, deleteOwnSite, restoreOwnSite, updateBusinessName } = require('../../controllers/cms/sitesController');

router.get('/:siteId/website-entitlements', requireCmsAuth, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const site = await require('../../middleware/cmsAuth').verifySiteOwnership(req.cmsUser.id, req.params.siteId);
    if (!site) return res.status(403).json({ error: 'You do not have access to this site.' });
    res.json(await require('../../lib/websiteEntitlements').websiteEntitlements(require('../../config/supabase'), site.id));
  } catch (error) { res.status(error.status || 503).json({ error: 'Subscription access is temporarily unavailable.' }); }
});

// Owner self-serve "+ New site" — provision an additional site for the
// authenticated owner.
router.get('/subscription-offer', requireCmsAuth, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    res.json(await require('../../lib/ownerSubscriptionOffer').ownerSubscriptionOffer(req.cmsUser.id, req.query.siteId, req));
  } catch (error) {
    res.status(error.status || 503).json({ error: error.status === 403 ? error.message : 'Could not load your subscription price. Please try again.' });
  }
});

router.post('/', requireCmsAuth, catalogue.requestGate, catalogue.newQuoteGate, createSite);
// Owner self-serve "Clone this shop" — duplicate an owned site (design + catalog
// + content) into a new one.
router.post('/clone', requireCmsAuth, catalogue.requestGate, catalogue.newQuoteGate, cloneOwnSite);
// Owner self-serve delete / restore (soft-delete, 90-day grace).
router.post('/:siteId/delete', requireCmsAuth, deleteOwnSite);
router.post('/:siteId/restore', requireCmsAuth, restoreOwnSite);
// Owner renames the business behind a site (companies.name — the public brand).
router.patch('/:siteId/business-name', requireCmsAuth, updateBusinessName);

module.exports = router;
