function origin(name, { local = false, localhostOnly = false, optional = false, relay = false } = {}) {
  const value = process.env[name]?.trim();
  if (!value && optional) return undefined;
  try {
    const url = new URL(value);
    const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    const protocolOk = (!isLocal && url.protocol === 'https:')
      || (local && url.hostname === 'localhost' && ['http:', 'https:'].includes(url.protocol));
    if (protocolOk && (!localhostOnly || isLocal)
      && (relay || !url.hostname.endsWith('.trycloudflare.com'))
      && !url.username && !url.password && !url.search && !url.hash && url.pathname === '/') {
      return url.origin;
    }
  } catch { /* Report the setting name without its value. */ }
  console.warn(`[checkout-config] Set ${name} to a valid checkout origin.`);
  throw Object.assign(Error('Checkout return is temporarily unavailable.'), { status: 503 });
}

function websiteReturnOrigin(_sandbox, requestedOrigin) {
  const local = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
  const canonical = origin('CLIENT_URL', { local });
  const alternate = origin('CLIENT_ALTERNATE_URL', { optional: true, local });
  const websites = origin('WEBSITES_ORIGIN', { optional: true, local });
  return requestedOrigin && [canonical, alternate, websites].includes(requestedOrigin) ? requestedOrigin : canonical;
}

function cmsCardReturnUrl(sandbox, siteId) {
  const base = origin('WHOP_RETURN_ORIGIN', { optional: true, local: process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test' }) || cmsOrigin();
  const url = new URL('/billing?checkout=returned', base);
  url.searchParams.set('site', siteId);
  return url;
}

function websitePublicUrl(path = '/') {
  return new URL(path, configuredOrigin('WEBSITES_ORIGIN')).href;
}
function configuredOrigin(name, options = {}) {
  return origin(name, { local: ['development', 'test'].includes(process.env.NODE_ENV), ...options });
}
function cmsOrigin() {
  // CMS_PUBLIC_URL is retained for existing email deployments; CMS_URL is canonical.
  return configuredOrigin(process.env.CMS_URL ? 'CMS_URL' : 'CMS_PUBLIC_URL');
}
module.exports = { configuredOrigin, cmsOrigin, origin, websiteReturnOrigin, cmsCardReturnUrl, websitePublicUrl };
