const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function load(file){const captures=[],module={exports:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),{module,exports:module.exports,process:{env:{}},URL,require(name){if(name==='@whop/sdk')return {WhopClient:class{constructor(options){captures.push(options)}},WhopEnvironment:{Sandbox:'sandbox',Production:'main'}};if(name==='../managedWebsiteCatalogue')return {configure:x=>x};return require(require.resolve(name,{paths:[path.dirname(file)]}));}},{filename:file});return {api:module.exports,captures};}
test('subscription and tenant requests pin the accepted API version in both modes',()=>{
 const version=require('../lib/whop/apiVersion');
 const subscription=load(path.resolve(__dirname,'../lib/whop/core.js'));
 const tenant=load(path.resolve(__dirname,'../lib/tenantPayments/config.js'));
 for(const sandbox of ['true','false']){
 subscription.api.config({WHOP_ENABLED:'true',WHOP_API_KEY:'fixture',WHOP_ACCOUNT_ID:'biz_fixture',WHOP_WEBHOOK_SECRET:'fixture',WHOP_SANDBOX:sandbox});
 tenant.api.config({WHOP_TENANT_PAYMENTS_ENABLED:'true',WHOP_TENANT_API_KEY:'fixture',WHOP_TENANT_ACCOUNT_ID:'biz_fixture',WHOP_TENANT_SANDBOX:sandbox,WHOP_TENANT_LIVE_ENABLED:'true',WHOP_TENANT_CMS_ORIGIN:'https://cms.example.test'});
 }
 for(const client of [...subscription.captures,...tenant.captures])assert.equal(client.apiVersionDate,version);
 assert.deepEqual(subscription.captures.map(x=>x.environment),['sandbox','main']);
 assert.deepEqual(tenant.captures.map(x=>x.environment),['sandbox','main']);
});
