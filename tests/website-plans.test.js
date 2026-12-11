const test = require('node:test');
const assert = require('node:assert/strict');
const { offer, planFor, configured } = require('../lib/websitePlans');

test('new website prices and AI entitlements are distinct while existing subscriptions retain Business', () => {
  assert.equal(offer('basic').cents, 5000);
  assert.equal(offer('standard').cents, 19900);
  assert.equal(offer('business').cents, 29900);
  assert.equal(planFor('managed_website_standard').frontdesk, false);
  assert.equal(planFor('managed_website_basic').smart, true);
  for (const key of ['managed_website', 'managed_website_gbp', 'managed_website_private_test'])
    assert.equal(planFor(key).name, 'Business');
  assert.equal(planFor('marketplace').name, 'Marketplace');
  assert.equal(planFor('marketplace').cents, 2000);
  assert.equal(planFor('marketplace').frontdesk, false);
  assert.throws(() => offer('toString'), /Choose an available/);
});

test('a missing provider plan keeps checkout closed', () => {
  assert.equal(configured({ plans: {} }, 'standard'), false);
  assert.equal(configured({ plans: { managed_website_standard: { plan: 'plan_test' } } }, 'standard'), true);
});

test('provider verification rejects a different account, amount, currency and recurring terms', async () => {
 const {verifyProviderPlan}=require('../lib/websitePlans');
 const expected={account:{id:'biz_test'},currency:'usd',renewal_price:199,billing_period:30,initial_price:0,trial_period_days:0,plan_type:'renewal'};
 for(const patch of [{account:{id:'biz_other'}},{renewal_price:299},{currency:'gbp'},{billing_period:365},{initial_price:10},{trial_period_days:7},{split_pay_required_payments:3}]) {
  const cfg={account:'biz_test',plans:{managed_website_standard:{plan:'plan_standard'}},client:{plans:{retrieve:async()=>({...expected,...patch})}}};
  await assert.rejects(verifyProviderPlan(cfg,'managed_website_standard'),{status:503});
 }
 await verifyProviderPlan({account:'biz_test',plans:{managed_website_standard:{plan:'plan_standard'}},client:{plans:{retrieve:async()=>expected}}},'managed_website_standard');
});

test('Smart routing follows template identity and Basic seed selection fails closed', () => {
 const {projectFor}=require('../lib/verticalConfig');
 assert.equal(projectFor('barbershops',{slug:'smart-site-barbershops'}),'stemfra-smart-site');
 assert.equal(projectFor('salons',{metadata:{site_experience:'smart-site'}}),'stemfra-smart-site');
 assert.equal(projectFor('salons',{slug:'maison-lune'}),'stemfra-salons');
 const {basicSource}=require('../lib/websitePlans'), previous=process.env.WEBSITE_BASIC_SEED_SITE_IDS;
 try {
  process.env.WEBSITE_BASIC_SEED_SITE_IDS=JSON.stringify({salons:'11111111-1111-4111-8111-111111111111',crossfit:'11111111-1111-4111-8111-111111111111'});
  assert.equal(basicSource('salons'),'11111111-1111-4111-8111-111111111111');
  assert.equal(basicSource('crossfit'),null);assert.equal(basicSource('barbershops'),null);
  process.env.WEBSITE_BASIC_SEED_SITE_IDS='broken';assert.equal(basicSource('salons'),null);
 } finally {if(previous===undefined)delete process.env.WEBSITE_BASIC_SEED_SITE_IDS;else process.env.WEBSITE_BASIC_SEED_SITE_IDS=previous;}
});

test('server entitlements deny Basic and Standard AI and preserve legacy access; read failures fail closed',async()=>{
 const {websiteEntitlements}=require('../lib/websiteEntitlements');
 function store(key,error=null){const q={select(){return q},eq(){return q},maybeSingle:async()=>({data:key?{plan_key:key}:null,error})};return {from:()=>q};}
 assert.equal((await websiteEntitlements(store('managed_website_standard'),'site')).frontdesk,false);
 assert.equal((await websiteEntitlements(store('managed_website_basic'),'site')).frontdesk,false);
 assert.equal((await websiteEntitlements(store('managed_website_business'),'site')).frontdesk,true);
 assert.equal((await websiteEntitlements(store(null),'site')).frontdesk,true);
 await assert.rejects(websiteEntitlements(store(null,Error('offline')),'site'),{status:503});
});

test('CMS recovery keeps its purchased tier and never infers entitlements from a price',async()=>{
 const {siteWebsitePrice}=require('../lib/siteWebsitePrice');
 const store=(metadata,error=null)=>({from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:{metadata},error})})});
 assert.equal((await siteWebsitePrice('site','USD',store({website_plan_key:'managed_website_standard'}))).cents,19900);
 assert.equal((await siteWebsitePrice('site','USD',store({website_plan_key:'managed_website_basic'}))).key,'managed_website_basic');
 assert.equal((await siteWebsitePrice('site','USD',store(null))).key,'managed_website');
 await assert.rejects(siteWebsitePrice('site','USD',store(null,Error('offline'))),{status:503});
});
