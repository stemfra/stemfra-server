const express = require('express');
const router = express.Router();
const { requireCmsAuth } = require('../../middleware/cmsAuth');
const { connect, status, disconnect, searchDomains, checkOne, registerOwn, manage, setAutoRenew, portfolio } = require('../../controllers/cms/domainController');

// A Marketplace profile has no standalone host or domain-purchase capability.
router.use(requireCmsAuth, async(req,res,next)=>{
  try {
  const id=req.body?.siteId||req.query.siteId;
  if(!id)return next();
  const site=await require('../../middleware/cmsAuth').verifySiteOwnership(req.cmsUser.id,id);
  if(!site)return res.status(403).json({error:'Not your business.'});
  if(require('../../lib/marketplaceProfile').isMarketplaceOnly(site))return res.status(403).json({error:'Upgrade to a website plan to use a dedicated domain.'});
  next();
  } catch { res.status(503).json({error:'Domain settings are temporarily unavailable.'}); }
});

// Owner self-serve brand-domain connect (all gated by CMS owner auth).
router.get('/', status);        // ?siteId= → current connection + CF status
router.post('/', connect);      // { siteId, domain }
router.delete('/', disconnect); // { siteId }

// Owner "buy a domain" (Hostinger-style search → instant register + invoice).
router.get('/search', searchDomains); // ?siteId=&q= → exact (live) + alternates (cached pricing)
router.get('/check', checkOne);       // ?siteId=&domain= → one live availability check
router.post('/register', registerOwn); // { siteId, domain } → register + DNS + attach + invoice

// Namecheap-style manage (2026-08-10): registrar record + renewal controls +
// the owner's cross-site domain overview.
router.get('/manage', manage);          // ?siteId= → expiry / auto-renew / renewal price
router.post('/auto-renew', setAutoRenew); // { siteId, enabled }
router.get('/portfolio', portfolio);    // → all the owner's domains across their sites

module.exports = router;
