const {test}=require('node:test');const assert=require('node:assert/strict');
const {prepare,environment}=require('../scripts/prepareMarketplacePlan.cjs');
function fixture(){
 const variants=[];let creates=0,updates=0;
 const cfg={sandbox:true,account:'biz_test',plans:{managed_website_basic:{plan:'plan_basic'}},client:{plans:{
  retrieve:async({id})=>id==='plan_basic'?{id,account:{id:'biz_test'},product:{id:'prod_websites'}}:variants.find(p=>p.id===id),
  list:async()=>variants,
  create:async(input,options)=>{creates++;assert.equal(input.product_id,'prod_websites');assert.equal(input.title,'Marketplace');assert.equal(input.renewal_price,20);assert.equal(input.initial_price,0);assert.equal(input.trial_period_days,0);assert.equal(input.visibility,'hidden');assert.equal(options.idempotencyKey,'stemfra-marketplace-monthly-usd-20-sandbox');const p={...input,id:'plan_marketplace',account:{id:input.account_id},product:{id:input.product_id},initial_price_due:{currency:'usd',amount:'20.00'}};variants.push(p);return p;},
  update:async({id,title})=>{updates++;variants.find(p=>p.id===id).title=title;},
 }}};return {cfg,variants,count:()=>({creates,updates})};
}
test('Marketplace plan preparation reads by default and creates one hidden $20 recurring variant on explicit apply',async()=>{
 const f=fixture();assert.equal((await prepare({cfg:f.cfg})).prepared,false);assert.deepEqual(f.count(),{creates:0,updates:0});
 assert.equal((await prepare({cfg:f.cfg,apply:true})).title,'Marketplace');
 await prepare({cfg:f.cfg,apply:true});assert.deepEqual(f.count(),{creates:1,updates:0});
});
test('existing Marketplace labels can be corrected without repricing; foreign bindings fail before a write',async()=>{
 const f=fixture();await prepare({cfg:f.cfg,apply:true});f.variants[0].title='Basic';
 await assert.rejects(prepare({cfg:f.cfg}),/display name/);
 await prepare({cfg:f.cfg,apply:true});assert.equal(f.variants[0].title,'Marketplace');assert.deepEqual(f.count(),{creates:1,updates:1});
 f.variants[0].renewal_price=50;await assert.rejects(prepare({cfg:f.cfg,apply:true}),/terms/);assert.deepEqual(f.count(),{creates:1,updates:1});
 f.variants[0].product.id='prod_other';await assert.rejects(prepare({cfg:f.cfg,apply:true}),/binding mismatch/);
});
test('main plan preparation requires explicit main credentials and cannot inherit sandbox price bindings',()=>{
 const base={WHOP_API_KEY:'sandbox',WHOP_PLAN_MARKETPLACE:'plan_sandbox',WHOP_PLAN_MANAGED_WEBSITE_BASIC:'plan_basic_sandbox'};
 assert.throws(()=>environment(true,base),/WHOP_API_KEY_PROD/);
 const main=environment(true,{...base,WHOP_API_KEY_PROD:'main',WHOP_ACCOUNT_ID_PROD:'biz_main',WHOP_WEBHOOK_SECRET_PROD:'main-secret',WHOP_PLAN_MANAGED_WEBSITE_PROD:'plan_main'});
 assert.equal(main.WHOP_SANDBOX,'false');assert.equal(main.WHOP_API_KEY,'main');assert.equal(main.WHOP_PLAN_MARKETPLACE,undefined);assert.equal(main.WHOP_PLAN_MANAGED_WEBSITE_BASIC,undefined);
});
