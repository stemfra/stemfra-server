const isMarketplaceOnly = site => (site?.metadata?.website_plan_key || site?.metadata?.onboarding?.fees_policy?.plan_key) === 'marketplace';
async function profileAddress(db, site) {
  const {data,error}=await db.from('marketplace_listings').select('slug').eq('site_id',site.id).maybeSingle();
  if(error)throw error;
  const slug=data?.slug || `${site.subdomain.slice(0,60)}-${site.id}`;
  const raw=process.env.MARKETPLACE_CHECKOUT_ORIGIN;
  let origin;
  try { origin=new URL(raw); if(!['https:','http:'].includes(origin.protocol)||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash||
    (process.env.NODE_ENV==='production'&&['localhost','127.0.0.1','[::1]'].includes(origin.hostname)) ||
    (origin.protocol!=='https:' && !(process.env.NODE_ENV!=='production'&&origin.hostname==='localhost')))throw Error(); }
  catch { throw Error('Set MARKETPLACE_CHECKOUT_ORIGIN to the marketplace origin.'); }
  return {slug,liveUrl:new URL(`/business/${slug}`,origin).href};
}
module.exports={isMarketplaceOnly,profileAddress};
