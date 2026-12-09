const {test}=require('node:test');
const assert=require('node:assert/strict');

// All Auth/provider/database operations below are doubles. Never load local credentials.
test('magic links use configured HTTP localhost or HTTPS and reject missing/unsafe origins before Auth', async t=>{
 const dbPath=require.resolve('../config/supabase'), modulePath=require.resolve('../lib/cmsMagicLink');
 const before=[require.cache[dbPath],require.cache[modulePath]], env={...process.env};
 let calls=0,redirect;
 require.cache[dbPath]={id:dbPath,filename:dbPath,loaded:true,exports:{auth:{admin:{
  getUserById:async()=>{calls++;return {data:{user:{email:'owner@example.test'}}}},
  generateLink:async input=>{redirect=input.options.redirectTo;return {data:{properties:{action_link:'https://auth.example.test/verify'}}}}
 }}}};
 delete require.cache[modulePath];
 t.after(()=>{[dbPath,modulePath].forEach((p,i)=>{if(before[i])require.cache[p]=before[i];else delete require.cache[p]});
 for(const key of ['NODE_ENV','CMS_URL','CMS_PUBLIC_URL']){if(env[key]===undefined)delete process.env[key];else process.env[key]=env[key]}});
 const {cmsMagicLink}=require('../lib/cmsMagicLink');
 for(const [mode,url] of [['development','http://localhost:5180'],['production','https://cms.example.test']]){
  process.env.NODE_ENV=mode;process.env.CMS_URL=url;
  assert.equal(await cmsMagicLink('owner','/bookings'),'https://auth.example.test/verify');
  assert.equal(redirect,`${url}/bookings`);
 }
 process.env.CMS_URL='http://localhost:5180';
 assert.equal(await cmsMagicLink('owner','/bookings'),null);assert.equal(calls,2);
 delete process.env.CMS_URL;delete process.env.CMS_PUBLIC_URL;
 assert.equal(await cmsMagicLink('owner','/bookings'),null);assert.equal(calls,2);
});

test('card setup selects the configured mode and paid binding; its rollout gate blocks provider access',async t=>{
 const paths=['../config/supabase','../lib/whop/savedCards','../lib/billingProfile'].map(require.resolve);
 const before=paths.map(p=>require.cache[p]),env={...process.env};
 const core=require('../lib/whop/core'),oldConfig=core.config;
 let sandbox=true,providerCalls=0,boundMode;
 const db={from(table){return {select(){return this},eq(key,value){if(table==='whop_checkout_intents'&&key==='sandbox')boundMode=value;return this},
  async maybeSingle(){return {data:table==='subscriptions'?{metadata:{whop_membership_id:'mem_owned'},currency:'USD',provider:'whop',status:'active'}:{receipt_email:'owner@example.test'}}},
  async single(){return {data:{company:{billing_profile:{}}}}}
 }}};
 require.cache[paths[0]]={id:paths[0],filename:paths[0],loaded:true,exports:db};
 require.cache[paths[2]]={id:paths[2],filename:paths[2],loaded:true,exports:{}};
 delete require.cache[paths[1]];
 core.config=()=>({sandbox,account:'biz_owned',client:{memberships:{retrieve:async()=>{providerCalls++;return {account:{id:'biz_owned'},status:'active',member_id:'mber_owned'}}},members:{retrieve:async()=>({id:'mber_owned',account_id:'biz_owned',email:'owner@example.test'})}}});
 t.after(()=>{core.config=oldConfig;paths.forEach((p,i)=>{if(before[i])require.cache[p]=before[i];else delete require.cache[p]});
 for(const key of ['WHOP_CARD_SETUP_ENABLED','WHOP_SAVED_CARD_ENABLED']){if(env[key]===undefined)delete process.env[key];else process.env[key]=env[key]}});
 const {setupConfig}=require('../lib/whop/savedCards');
 process.env.WHOP_CARD_SETUP_ENABLED='false';process.env.WHOP_SAVED_CARD_ENABLED='true';
 await assert.rejects(setupConfig('site','owner'),/card_change_unavailable/);assert.equal(providerCalls,0);
 process.env.WHOP_CARD_SETUP_ENABLED='true';
 for(sandbox of [true,false]){const result=await setupConfig('site','owner');assert.equal(result.environment,sandbox?'sandbox':'production');assert.equal(boundMode,sandbox)}
});

test('deployment maps new rollout settings with off defaults',()=>{
 const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../.github/workflows/deploy.yml'),'utf8');
 for(const key of ['WHOP_CARD_SETUP_ENABLED','WEBSITE_DOMAIN_ATTACHMENT_ENABLED','WHOP_WEBSITE_PLAN_CHANGES_ENABLED','WHOP_WEBSITE_PLAN_CHANGES_PRODUCTION']) {
   const declaration=source.split('\n').find(line=>line.startsWith(`      ${key}: `));
   assert.ok(declaration && (declaration.includes('"false"') || declaration.includes("|| 'false'")),key);
   assert.ok(require('../scripts/release/runtime-env.json').includes(key),key+' runtime binding');
 }
});
