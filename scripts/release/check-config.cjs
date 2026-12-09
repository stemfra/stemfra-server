// Validate injected deployment values, without printing credentials or enabling features.
function check(env) {
 const missing=[];
 const need=key=>{if(!env[key]?.trim())missing.push(key)};
 for(const key of ['SUPABASE_URL','SUPABASE_SECRET_KEY','CMS_URL','CLIENT_URL','WEBSITES_ORIGIN','PUBLIC_BASE_URL','MARKETING_URL'])need(key);
 for(const key of ['CMS_URL','CLIENT_URL','WEBSITES_ORIGIN','PUBLIC_BASE_URL','MARKETING_URL']) {
  try{const u=new URL(env[key]);if(u.protocol!=='https:'||/^(localhost|127\.|\[::1\])/.test(u.hostname)||u.username||u.password)throw Error();}catch{missing.push(key+' (public HTTPS required)')}
 }
 const held=['WHOP_TENANT_PAYMENTS_ENABLED','WHOP_TENANT_CHECKOUT_ENABLED','WHOP_TENANT_REFUND_QUEUE_ENABLED','WHOP_TENANT_RECONCILER_ENABLED','CUSTOMER_BOOKING_MANAGEMENT_ENABLED','CUSTOMER_AUTO_REFUNDS_ENABLED','WHOP_CARD_SETUP_ENABLED'];
 for(const key of held)if(env[key]!=='false')missing.push(key+' (must remain false for this release)');
 if(env.WHOP_ENABLED==='true'){
  if(env.WHOP_SANDBOX!=='false')missing.push('WHOP_SANDBOX (production must be explicit)');
  for(const key of ['WHOP_API_KEY','WHOP_ACCOUNT_ID','WHOP_WEBHOOK_SECRET'])need(key);
 }
 if(env.MANAGED_WEBSITE_PURCHASE_ENABLED==='true'){
  for(const key of ['WHOP_PLAN_MANAGED_WEBSITE_BASIC','WHOP_PLAN_MANAGED_WEBSITE_STANDARD','WHOP_PLAN_MANAGED_WEBSITE_BUSINESS','WEBSITE_BASIC_SEED_SITE_IDS'])need(key);
  if(env.WHOP_ENABLED!=='true'||env.WHOP_WEBSITE_CUSTOM_PRODUCTION!=='true')missing.push('Custom website checkout configuration');
  try{const seeds=JSON.parse(env.WEBSITE_BASIC_SEED_SITE_IDS);for(const vertical of ['barbershops','salons','massage','spa'])if(!/^[0-9a-f-]{36}$/i.test(seeds[vertical]||''))throw Error();}catch{missing.push('WEBSITE_BASIC_SEED_SITE_IDS (four supported verticals required)')}
 }
 if(env.EMAIL_PROVIDER==='resend')need('RESEND_API_KEY');
 if(missing.length)throw Error('Release configuration incomplete: '+[...new Set(missing)].join(', '));
}
if(require.main===module){try{check(process.env);console.log('Production configuration verified; payment activation remains off')}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={check};
