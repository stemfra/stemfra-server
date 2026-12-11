// Validate injected deployment values, without printing credentials or enabling features.
function check(env) {
 const missing=[];
 const need=key=>{if(!env[key]?.trim())missing.push(key)};
 for(const key of ['SUPABASE_URL','SUPABASE_SECRET_KEY','CMS_URL','CLIENT_URL','WEBSITES_ORIGIN','PUBLIC_BASE_URL','MARKETING_URL'])need(key);
 for(const key of ['CMS_URL','CLIENT_URL','WEBSITES_ORIGIN','PUBLIC_BASE_URL','MARKETING_URL']) {
  try{const u=new URL(env[key]);if(u.protocol!=='https:'||/^(localhost|127\.|\[::1\])/.test(u.hostname)||u.username||u.password)throw Error();}catch{missing.push(key+' (public HTTPS required)')}
 }
 if(!['true','false'].includes(env.WHOP_CARD_SETUP_ENABLED))missing.push('WHOP_CARD_SETUP_ENABLED (explicit boolean required)');
 if(env.WHOP_CARD_SETUP_ENABLED==='true')for(const key of ['WHOP_ENABLED','WHOP_SAVED_CARD_ENABLED'])if(env[key]!=='true')missing.push(key+' (card setup dependency)');
 if(env.WHOP_WEBSITE_PLAN_CHANGES_ENABLED==='true'){
  for(const key of ['WHOP_ENABLED','WHOP_SAVED_CARD_ENABLED'])if(env[key]!=='true')missing.push(key+' (subscription plan change dependency)');
  if(env.WHOP_SANDBOX==='false'&&env.WHOP_WEBSITE_PLAN_CHANGES_PRODUCTION!=='true')missing.push('WHOP_WEBSITE_PLAN_CHANGES_PRODUCTION (explicit plan change activation required)');
 }
 const automationKeys=['WHOP_TENANT_REFUND_QUEUE_ENABLED','CUSTOMER_BOOKING_MANAGEMENT_ENABLED','CUSTOMER_AUTO_REFUNDS_ENABLED'];
 for(const key of automationKeys)if(!['true','false'].includes(env[key]))missing.push(key+' (explicit boolean required)');
 if(env.CUSTOMER_BOOKING_MANAGEMENT_ENABLED==='true'){
  if(!env.BOOKING_MANAGE_TOKEN_SECRET||env.BOOKING_MANAGE_TOKEN_SECRET.length<32)missing.push('BOOKING_MANAGE_TOKEN_SECRET (at least 32 characters required)');
  if(env.BOOKING_MANAGE_PUBLIC_ORIGIN){try{const u=new URL(env.BOOKING_MANAGE_PUBLIC_ORIGIN);if(u.protocol!=='https:'||/^(localhost|127\.|\[::1\])/.test(u.hostname)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error();}catch{missing.push('BOOKING_MANAGE_PUBLIC_ORIGIN (public HTTPS origin required)')}}
 }
 if(env.WHOP_TENANT_REFUND_QUEUE_ENABLED==='true'){
  for(const key of ['WHOP_TENANT_PAYMENTS_ENABLED','WHOP_TENANT_RECONCILER_ENABLED'])if(env[key]!=='true')missing.push(key+' (refund queue dependency)');
  if(env.BACKGROUND_JOBS_ENABLED==='false')missing.push('BACKGROUND_JOBS_ENABLED (refund queue requires worker)');
 }
 if(env.CUSTOMER_AUTO_REFUNDS_ENABLED==='true'){
  for(const key of ['CUSTOMER_BOOKING_MANAGEMENT_ENABLED','WHOP_TENANT_REFUND_QUEUE_ENABLED'])if(env[key]!=='true')missing.push(key+' (automatic refund dependency)');
 }
 const tenantKeys=['WHOP_TENANT_PAYMENTS_ENABLED','WHOP_TENANT_CHECKOUT_ENABLED','WHOP_TENANT_RECONCILER_ENABLED'];
 for(const key of tenantKeys)if(!['true','false'].includes(env[key]))missing.push(key+' (explicit boolean required)');
 if(tenantKeys.some(key=>env[key]==='true')){
  if(!['true','false'].includes(env.WHOP_TENANT_SANDBOX))missing.push('WHOP_TENANT_SANDBOX (explicit mode required)');
  if(env.WHOP_TENANT_SANDBOX!=='true'&&env.WHOP_TENANT_LIVE_ENABLED!=='true')missing.push('WHOP_TENANT_LIVE_ENABLED (explicit live activation required)');
  if(env.WHOP_TENANT_PAYMENTS_ENABLED!=='true')missing.push('WHOP_TENANT_PAYMENTS_ENABLED');
  for(const key of ['WHOP_TENANT_API_KEY','WHOP_TENANT_ACCOUNT_ID','WHOP_TENANT_CMS_ORIGIN','WHOP_TENANT_WEBHOOK_SECRET','WHOP_TENANT_SITE_DOMAIN'])need(key);
  const ids=(env.WHOP_TENANT_SANDBOX_SITE_IDS||'').split(',').filter(Boolean);
  if(env.WHOP_TENANT_SANDBOX==='true'&&(!ids.length||ids.some(id=>!/^[a-f0-9-]{36}$/i.test(id))))missing.push('WHOP_TENANT_SANDBOX_SITE_IDS (sandbox site allowlist required)');
  if((env.WHOP_TENANT_PREVIEW_SITE_IDS||'').split(',').filter(Boolean).some(id=>!ids.includes(id)))missing.push('WHOP_TENANT_PREVIEW_SITE_IDS (must be allowlisted)');
  if(env.WHOP_TENANT_SANDBOX==='false'){
   if(ids.length||env.WHOP_TENANT_PREVIEW_SITE_IDS)missing.push('Live tenant mode cannot include sandbox or preview sites');
   need('WHOP_TENANT_WEBHOOK_ID');
  }
  try{require('../../lib/tenantPayments/config').config(env)}catch(e){missing.push(e.message)}
 }
 if(env.WHOP_ENABLED==='true'){
  if(env.WHOP_SANDBOX!=='false')missing.push('WHOP_SANDBOX (production must be explicit)');
  for(const key of ['WHOP_API_KEY','WHOP_ACCOUNT_ID','WHOP_WEBHOOK_SECRET'])need(key);
 }
 if(env.MANAGED_WEBSITE_PURCHASE_ENABLED==='true'){
  for(const key of ['WHOP_PLAN_MANAGED_WEBSITE_BASIC','WHOP_PLAN_MANAGED_WEBSITE_STANDARD','WHOP_PLAN_MANAGED_WEBSITE_BUSINESS','WEBSITE_BASIC_SEED_SITE_IDS'])need(key);
  if(env.WHOP_ENABLED!=='true'||env.WHOP_WEBSITE_CUSTOM_PRODUCTION!=='true')missing.push('Custom website checkout configuration');
  try{const seeds=JSON.parse(env.WEBSITE_BASIC_SEED_SITE_IDS);for(const vertical of ['barbershops','salons','massage','spa'])if(!/^[0-9a-f-]{36}$/i.test(seeds[vertical]||''))throw Error();}catch{missing.push('WEBSITE_BASIC_SEED_SITE_IDS (four supported verticals required)')}
 }
 if(env.MARKETPLACE_PURCHASE_ENABLED==='true'){
  if(env.WHOP_ENABLED!=='true')missing.push('WHOP_ENABLED (Marketplace billing dependency)');
  for(const key of ['WHOP_PLAN_MARKETPLACE','MARKETPLACE_SMART_SEED_SITE_ID','MARKETPLACE_CHECKOUT_ORIGIN'])need(key);
  if(!/^plan_[A-Za-z0-9]+$/.test(env.WHOP_PLAN_MARKETPLACE||''))missing.push('WHOP_PLAN_MARKETPLACE (dedicated plan required)');
  if(!/^[a-f0-9-]{36}$/i.test(env.MARKETPLACE_SMART_SEED_SITE_ID||''))missing.push('MARKETPLACE_SMART_SEED_SITE_ID (UUID required)');
  try{const u=new URL(env.MARKETPLACE_CHECKOUT_ORIGIN);if(u.protocol!=='https:'||/^(localhost|127\.|\[::1\])/.test(u.hostname)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error();}catch{missing.push('MARKETPLACE_CHECKOUT_ORIGIN (public HTTPS origin required)')}
 }
 if(env.MARKETPLACE_ENABLED==='true'&&env.WHOP_TENANT_CHECKOUT_ENABLED==='true'){
  if(!(env.WHOP_TENANT_RETURN_ORIGINS||'').split(',').includes(env.MARKETPLACE_CHECKOUT_ORIGIN))missing.push('WHOP_TENANT_RETURN_ORIGINS (Marketplace checkout origin required)');
 }
 if(env.EMAIL_PROVIDER==='resend')need('RESEND_API_KEY');
 if(missing.length)throw Error('Release configuration incomplete: '+[...new Set(missing)].join(', '));
}
if(require.main===module){try{check(process.env);console.log('Deployment configuration and explicit tenant payment mode verified')}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={check};
