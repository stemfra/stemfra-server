const { WhopClient, WhopEnvironment } = require('@whop/sdk');
function config(env = process.env) {
  if (env.WHOP_TENANT_PAYMENTS_ENABLED !== 'true') return null;
  for (const name of ['WHOP_TENANT_API_KEY', 'WHOP_TENANT_ACCOUNT_ID', 'WHOP_TENANT_SANDBOX', 'WHOP_TENANT_CMS_ORIGIN']) {
    if (!env[name]) throw Object.assign(Error(`Missing ${name}`), { status: 503 });
  }
  if (!['true', 'false'].includes(env.WHOP_TENANT_SANDBOX)) throw Object.assign(Error('Invalid WHOP_TENANT_SANDBOX'), { status: 503 });
  const sandbox = env.WHOP_TENANT_SANDBOX === 'true';
  if (!sandbox && env.WHOP_TENANT_LIVE_ENABLED !== 'true') throw Object.assign(Error('WHOP_TENANT_LIVE_ENABLED requires explicit live activation'), { status: 503 });
  const origin = new URL(env.WHOP_TENANT_CMS_ORIGIN);
  if (origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash ||
      origin.protocol !== 'https:') {
    throw Object.assign(Error('Invalid WHOP_TENANT_CMS_ORIGIN'), { status: 503 });
  }
  if (!/^biz_[a-zA-Z0-9]+$/.test(env.WHOP_TENANT_ACCOUNT_ID)) throw Object.assign(Error('Invalid WHOP_TENANT_ACCOUNT_ID'), { status: 503 });
  return { sandbox, sandboxSiteIds:(env.WHOP_TENANT_SANDBOX_SITE_IDS||'').split(',').map(s=>s.trim()).filter(Boolean), refundQueueEnabled:env.WHOP_TENANT_REFUND_QUEUE_ENABLED==='true', parentAccount: env.WHOP_TENANT_ACCOUNT_ID, cmsOrigin: origin.origin,
    client: new WhopClient({ token: env.WHOP_TENANT_API_KEY, environment: sandbox ? WhopEnvironment.Sandbox : WhopEnvironment.Production,
      apiVersionDate: require('../whop/apiVersion'), timeoutInSeconds: 15, maxRetries: 1 }) };
}
module.exports = { config };
