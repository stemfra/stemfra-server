const express = require('express');
const router = express.Router();
const { requireCmsAuth } = require('../../middleware/cmsAuth');
const { getReadiness, publish, unpublish, billingCheckout, requestPublishInvoice, getSampleStatus, getQuality } = require('../../controllers/cms/publishController');

// All auth-gated + ownership-checked in the controller.
router.get('/readiness/:siteId', requireCmsAuth, getReadiness);
router.get('/marketplace-preview/:siteId', requireCmsAuth, async(req,res)=>{
  res.set('Cache-Control','no-store');
  try {
    const db=require('../../config/supabase');
    const site=await require('../../middleware/cmsAuth').verifySiteOwnership(req.cmsUser.id,req.params.siteId);
    if(!site)return res.status(403).json({error:'Not your business.'});
    if(!require('../../lib/marketplaceProfile').isMarketplaceOnly(site))return res.sendStatus(404);
    const {data:purchase,error}=await db.from('marketplace_purchases').select('listing_category,listing_id').eq('site_id',site.id).eq('state','complete').maybeSingle();
    if(error||!purchase)throw Error('Profile unavailable.');
    const address=await require('../../lib/marketplaceProfile').profileAddress(db,site);
    let row={id:site.id,site_id:site.id,slug:address.slug,claimed:true,booking_enabled:false,name:'',category:purchase.listing_category,city:'',country:''};
    if(purchase.listing_id){const r=await db.from('marketplace_listings').select('*').eq('id',purchase.listing_id).single();if(r.error)throw r.error;row={...r.data,booking_enabled:false};}
    const hydrated=await require('../../lib/marketplaceSite').hydrateMarketplaceSite(db,row,{preview:true});
    if(!hydrated)return res.sendStatus(404);
    hydrated.name=hydrated.profile.business.name || site.subdomain;
    res.json({listing:require('../../lib/marketplace').publicListing(hydrated)});
  }catch{res.status(503).json({error:'Could not load your profile preview.'});}
});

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
