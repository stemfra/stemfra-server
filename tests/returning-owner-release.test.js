const {test}=require('node:test'),assert=require('node:assert/strict');
const {createCodeSender}=require('../lib/purchaseVerification');
test('returning verified owner can use existing login while new owners retain verification',async()=>{
 let mails=0,isNew=false;
 const db={from(){const q={update(){return q},eq(){return q},or(){return q},select(){return q},async maybeSingle(){return{data:{id:'purchase'}}}};return q},auth:{admin:{generateLink:async()=>({data:{user:{id:'owner',email_confirmed_at:isNew?null:'now'},properties:{email_otp:'fixture'}}})}}};
 const send=createCodeSender({db,table:'purchases',save:async()=>{},mail:async()=>{mails++;return true},resumeUrl:()=>new URL('https://checkout.example.test/checkout'),setupName:'website',canUseExistingLogin:()=>true});
 const purchase={id:'purchase',state:'paid',auth_user_id:'owner',new_account:false,snapshot:{paid:true,customer_email:'owner@example.test'}};
 assert.deepEqual(await send(purchase,'fixture',true),{existingLogin:true});assert.equal(mails,0);
 isNew=true;assert.equal((await send({...purchase,new_account:true},'fixture',true)).newAccount,true);assert.equal(mails,1);
});
test('release verification checks source digest as well as reported revision',async()=>{
 const {verify}=require('../scripts/release/verify.cjs'),fetch=global.fetch;
 try{global.fetch=async()=>({ok:true,json:async()=>({release:{revision:'approved',sourceDigest:'old'}})});
 await assert.rejects(verify({url:'https://api.example.test/health',revision:'approved',digest:'new',attempts:1}),/does not match/);
 global.fetch=async()=>({ok:true,json:async()=>({release:{revision:'approved',sourceDigest:'new'}})});
 await verify({url:'https://api.example.test/health',revision:'approved',digest:'new',attempts:1});
 }finally{global.fetch=fetch}
});
test('production configuration cannot activate tenant payments through a secret',()=>{
 const {check}=require('../scripts/release/check-config.cjs');
 const env=Object.fromEntries(['CMS_URL','CLIENT_URL','WEBSITES_ORIGIN','PUBLIC_BASE_URL','MARKETING_URL','SUPABASE_URL'].map(k=>[k,'https://example.test']));env.SUPABASE_SECRET_KEY='fixture';
 for(const k of ['WHOP_TENANT_PAYMENTS_ENABLED','WHOP_TENANT_CHECKOUT_ENABLED','WHOP_TENANT_REFUND_QUEUE_ENABLED','WHOP_TENANT_RECONCILER_ENABLED','CUSTOMER_BOOKING_MANAGEMENT_ENABLED','CUSTOMER_AUTO_REFUNDS_ENABLED','WHOP_CARD_SETUP_ENABLED'])env[k]='false';
 check(env);assert.throws(()=>check({...env,WHOP_TENANT_PAYMENTS_ENABLED:'true'}),/explicit live activation required/);
});
test('deployed tenant modes require explicit activation and isolated site settings',()=>{
 const {check}=require('../scripts/release/check-config.cjs');
 const id='311ffed8-32bc-4a5b-ae42-2682811ecd95';
 const env=Object.fromEntries(['CMS_URL','CLIENT_URL','WEBSITES_ORIGIN','PUBLIC_BASE_URL','MARKETING_URL','SUPABASE_URL'].map(k=>[k,'https://example.test']));env.SUPABASE_SECRET_KEY='fixture';
 for(const k of ['WHOP_TENANT_REFUND_QUEUE_ENABLED','CUSTOMER_BOOKING_MANAGEMENT_ENABLED','CUSTOMER_AUTO_REFUNDS_ENABLED','WHOP_CARD_SETUP_ENABLED'])env[k]='false';
 Object.assign(env,{WHOP_TENANT_PAYMENTS_ENABLED:'true',WHOP_TENANT_CHECKOUT_ENABLED:'true',WHOP_TENANT_RECONCILER_ENABLED:'true',WHOP_TENANT_SANDBOX:'true',WHOP_TENANT_SANDBOX_SITE_IDS:id,WHOP_TENANT_PREVIEW_SITE_IDS:id,WHOP_TENANT_API_KEY:'fixture',WHOP_TENANT_ACCOUNT_ID:'biz_fixture',WHOP_TENANT_CMS_ORIGIN:'https://cms.example.test',WHOP_TENANT_WEBHOOK_SECRET:'fixture',WHOP_TENANT_SITE_DOMAIN:'example.test'});
 check(env);
 assert.throws(()=>check({...env,WHOP_TENANT_SANDBOX:'false'}),/explicit live activation required/);
 assert.throws(()=>check({...env,WHOP_TENANT_SANDBOX_SITE_IDS:''}),/allowlist required/);
 check({...env,WHOP_TENANT_REFUND_QUEUE_ENABLED:'true'});
 const live={...env,WHOP_TENANT_SANDBOX:'false',WHOP_TENANT_LIVE_ENABLED:'true',WHOP_TENANT_SANDBOX_SITE_IDS:'',WHOP_TENANT_PREVIEW_SITE_IDS:'',WHOP_TENANT_WEBHOOK_ID:'hook_fixture'};check(live);assert.throws(()=>check({...live,WHOP_TENANT_SANDBOX_SITE_IDS:id}),/cannot include sandbox/);assert.throws(()=>check({...live,WHOP_TENANT_WEBHOOK_ID:''}),/WHOP_TENANT_WEBHOOK_ID/);
 assert.throws(()=>check({...env,WHOP_TENANT_PREVIEW_SITE_IDS:'22222222-2222-4222-8222-222222222222'}),/must be allowlisted/);
});
test('schema preflight rejects missing, renamed or changed applied migrations',()=>{
 const fs=require('node:fs'),path=require('node:path'),{checkRows,hash}=require('../scripts/release/check-schema.cjs');
 const rows=require('../scripts/release/schema.json').map(item=>({...item,statements:[fs.readFileSync(path.join(__dirname,`../supabase/migrations/${item.version}_${item.name}.sql`),'utf8')]}));
 checkRows(rows);assert.throws(()=>checkRows(rows.slice(1)),/prerequisite differs/);
 assert.throws(()=>checkRows(rows.map((r,i)=>i? r:{...r,statements:['select 1;']})),/prerequisite differs/);
 assert.notEqual(hash("select 'a b';"),hash("select 'ab';"));
});
test('frontend release waits for the backend contract rather than accepting an old healthy API',async()=>{
 const {check}=require('../scripts/release/check-api.cjs'),fetch=global.fetch;
 try{global.fetch=async()=>({ok:true,json:async()=>({status:'ok'})});await assert.rejects(check({origin:'https://api.example.test',attempts:1}),/compatible API/);
 global.fetch=async()=>({ok:true,json:async()=>({release:{contract:'booking-checkout-v1'}})});await check({origin:'https://api.example.test',attempts:1});
 }finally{global.fetch=fetch}
});

test('refund activation requires token configuration and its operational dependencies',()=>{
 const {check}=require('../scripts/release/check-config.cjs');
 const env=Object.fromEntries(['CMS_URL','CLIENT_URL','WEBSITES_ORIGIN','PUBLIC_BASE_URL','MARKETING_URL','SUPABASE_URL'].map(k=>[k,'https://example.test']));
 Object.assign(env,{SUPABASE_SECRET_KEY:'fixture',WHOP_CARD_SETUP_ENABLED:'false',WHOP_TENANT_PAYMENTS_ENABLED:'true',WHOP_TENANT_CHECKOUT_ENABLED:'true',WHOP_TENANT_RECONCILER_ENABLED:'true',WHOP_TENANT_SANDBOX:'false',WHOP_TENANT_LIVE_ENABLED:'true',WHOP_TENANT_API_KEY:'fixture',WHOP_TENANT_ACCOUNT_ID:'biz_fixture',WHOP_TENANT_CMS_ORIGIN:'https://cms.example.test',WHOP_TENANT_WEBHOOK_SECRET:'fixture',WHOP_TENANT_WEBHOOK_ID:'hook_fixture',WHOP_TENANT_SITE_DOMAIN:'example.test',WHOP_TENANT_REFUND_QUEUE_ENABLED:'true',CUSTOMER_BOOKING_MANAGEMENT_ENABLED:'true',CUSTOMER_AUTO_REFUNDS_ENABLED:'true',BOOKING_MANAGE_TOKEN_SECRET:'a'.repeat(32)});
 check(env);
 for(const key of ['WHOP_TENANT_PAYMENTS_ENABLED','WHOP_TENANT_RECONCILER_ENABLED','WHOP_TENANT_REFUND_QUEUE_ENABLED','CUSTOMER_BOOKING_MANAGEMENT_ENABLED'])assert.throws(()=>check({...env,[key]:'false'}),/dependency/);
 assert.throws(()=>check({...env,BOOKING_MANAGE_TOKEN_SECRET:''}),/BOOKING_MANAGE_TOKEN_SECRET/);
 assert.throws(()=>check({...env,BOOKING_MANAGE_PUBLIC_ORIGIN:'http://localhost:5185'}),/BOOKING_MANAGE_PUBLIC_ORIGIN/);
 assert.throws(()=>check({...env,BACKGROUND_JOBS_ENABLED:'false'}),/BACKGROUND_JOBS_ENABLED/);
 assert.throws(()=>check({...env,WHOP_CARD_SETUP_ENABLED:'true'}),/card setup dependency/);
 const billing={...env,WHOP_CARD_SETUP_ENABLED:'true',WHOP_ENABLED:'true',WHOP_SANDBOX:'false',WHOP_API_KEY:'fixture',WHOP_ACCOUNT_ID:'biz_fixture',WHOP_WEBHOOK_SECRET:'fixture',WHOP_SAVED_CARD_ENABLED:'true',WHOP_WEBSITE_PLAN_CHANGES_ENABLED:'true',WHOP_WEBSITE_PLAN_CHANGES_PRODUCTION:'true'};check(billing);
 assert.throws(()=>check({...billing,WHOP_SAVED_CARD_ENABLED:'false'}),/dependency/);
 assert.throws(()=>check({...billing,WHOP_WEBSITE_PLAN_CHANGES_PRODUCTION:'false'}),/explicit plan change activation/);
});
