const express = require('express');
const router = express.Router();
const { requireCmsAuth } = require('../../middleware/cmsAuth');
const { getReadiness, publish, unpublish, billingCheckout, requestPublishInvoice, getSampleStatus, getQuality } = require('../../controllers/cms/publishController');

// All auth-gated + ownership-checked in the controller.
router.get('/readiness/:siteId', requireCmsAuth, getReadiness);
router.get('/sample-status/:siteId', requireCmsAuth, getSampleStatus);
router.get('/quality/:siteId', requireCmsAuth, getQuality);
router.post('/publish', requireCmsAuth, publish);
router.post('/claim-email', requireCmsAuth, async (req, res) => {
  if (process.env.MARKETPLACE_PURCHASE_ENABLED !== 'true') return res.sendStatus(404);
  try {
    const result = await require('../../lib/marketplaceClaimEmail').businessEmail(require('../../config/supabase'),
      req.body.siteId, req.cmsUser.id, req.body.code, require('../../lib/mailer').sendMail);
    res.set('Cache-Control', 'no-store').json(result);
  } catch (error) {
    const status = [400,409,429].includes(error.status) ? error.status : 503;
    res.status(status).json({ error: status === 503 ? 'Verification is temporarily unavailable.' : error.message });
  }
});
router.post('/unpublish', requireCmsAuth, unpublish);
router.post('/billing-checkout', requireCmsAuth, billingCheckout);
router.post('/request-invoice', requireCmsAuth, requestPublishInvoice); // Payoneer invoice-to-publish

module.exports = router;
