const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {serializeEnvironment,payload}=require('../scripts/release/deploy-hostinger.cjs');
test('configuration readback waits for the accepted asynchronous update using reads only',async()=>{
 const {verifyEnvironment}=require('../scripts/release/deploy-hostinger.cjs');let calls=0;
 await verifyEnvironment('https://example.test/project','FLAG=false',{},async(_url,options)=>{
  assert.equal(options.method,undefined);calls++;return {ok:true,json:async()=>({environment:calls===1?'FLAG=old':'FLAG=false\n'})};
 },{attempts:2,interval:0});assert.equal(calls,2);
 await assert.rejects(verifyEnvironment('https://example.test/project','FLAG=false',{},async()=>({ok:true,json:async()=>({environment:'FLAG=old'})}),{attempts:2,interval:0}),/No second deployment/);
});
test('runtime whitelist matches the canonical workflow environment',()=>{
 const text=fs.readFileSync(path.join(__dirname,'../.github/workflows/deploy.yml'),'utf8');
 // Webhook ID is provider preflight metadata, not consumed by the running API.
 const declared=[...text.matchAll(/^      ([A-Z][A-Z0-9_]*):/gm)].map(m=>m[1]).filter(key=>key!=='WHOP_TENANT_WEBHOOK_ID');
 assert.deepEqual(require('../scripts/release/runtime-env.json'),declared);
});
test('transfer encodes quotes and shell syntax as literal environment data',()=>{
 const v='{"name":"It\'s $HOME `uname` $(uname)"}\nnext';
 const result=serializeEnvironment({VALUE:v},['VALUE']);
 assert.equal(result,'VALUE='+JSON.stringify(v.replace(/\$/g,()=> '$$')));
 assert.equal(serializeEnvironment({EMPTY:'',FLAG:'false'},['EMPTY','FLAG']),'FLAG=false');
 assert.throws(()=>serializeEnvironment({VALUE:'bad\0value'},['VALUE']),/VALUE/);
});
test('deployment is pinned to the exact approved commit and excludes tooling credentials',()=>{
 const env={GITHUB_SERVER_URL:'https://github.com',GITHUB_REPOSITORY:'stemfra/stemfra-server',GITHUB_SHA:'a'.repeat(40),SUPABASE_ACCESS_TOKEN:'private-ci-only',PERSONAL_ACCESS_TOKEN:'private-local-only',HOSTINGER_API_KEY:'private-deployer-only'};
 const body=payload(env);
 assert.equal(body.content,`https://github.com/stemfra/stemfra-server/blob/${env.GITHUB_SHA}/docker-compose.yml`);
 assert.ok(!body.environment.includes('private-'));
 assert.throws(()=>payload({...env,GITHUB_SHA:'main'}),/GITHUB_SHA/);
 assert.throws(()=>payload({...env,WEBSITE_BASIC_SEED_SITE_IDS:'x'.repeat(8193)}),/8192-character/);
});
