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
 const declared=[...text.matchAll(/^      ([A-Z][A-Z0-9_]*):/gm)].map(m=>m[1]);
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
 assert.throws(()=>payload({...env,WEBSITE_BASIC_SEED_SITE_IDS:require('node:crypto').randomBytes(10000).toString('base64')}),/8192-character/);
});

test('compact transport restores every literal runtime value and rejects conflicts',()=>{
 const {load,carrier}=require('../lib/runtimeEnvironment.cjs');
 const source={GITHUB_SERVER_URL:'https://github.com',GITHUB_REPOSITORY:'stemfra/stemfra-server',GITHUB_SHA:'a'.repeat(40),COMPOSE_PROJECT_NAME:'stemfra-server',API_HOST:'api.example.test',WEBSITE_BASIC_SEED_SITE_IDS:JSON.stringify({literal:'$HOME `test` \n'.repeat(700)}),MARKETPLACE_ENABLED:'true',WHOP_TENANT_WEBHOOK_ID:'hook_fixture'};
 const text=payload(source).environment;assert.ok(text.length<8192);assert.ok(text.includes(carrier));
 const restored=Object.fromEntries(text.split('\n').map(l=>{const i=l.indexOf('=');return [l.slice(0,i),l.slice(i+1)]}));load(restored);
 for(const key of ['WEBSITE_BASIC_SEED_SITE_IDS','MARKETPLACE_ENABLED','API_HOST','WHOP_TENANT_WEBHOOK_ID'])assert.equal(restored[key],source[key]);
 assert.throws(()=>load({[carrier]:'invalid'}),/Invalid/);
 const packed=payload(source).environment.split('\n').find(l=>l.startsWith(carrier+'=')).slice(carrier.length+1);
 assert.throws(()=>load({[carrier]:packed,MARKETPLACE_ENABLED:'false'}),/Conflicting/);
});
