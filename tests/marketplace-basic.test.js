const {test}=require('node:test');const assert=require('node:assert/strict');
const plans=require('../lib/websitePlans');
test('Marketplace has Basic capabilities with a separate immutable $20 offer and recovery price',async()=>{
 const basic=plans.offer('basic'),marketplace=plans.offer('marketplace');
 assert.equal(basic.cents,5000);assert.equal(marketplace.cents,2000);
 assert.deepEqual({...marketplace,key:basic.key,name:basic.name,cents:basic.cents,version:basic.version},basic);
 assert.deepEqual(Object.keys(plans.PLANS),['basic','standard','business']);
 const store={from:()=>({select(){return this;},eq(){return this;},maybeSingle:async()=>({data:{metadata:{website_plan_key:'marketplace'}}})})};
 assert.equal((await require('../lib/siteWebsitePrice').siteWebsitePrice('site','USD',store)).cents,2000);
 const sub={metadata:{acquisition_product:'marketplace',website_plan_key:'managed_website_business'}};
 assert.equal(plans.offer('basic',sub).key,'marketplace');assert.equal(plans.offer('business',sub).cents,29900);
});
test('Marketplace cannot inherit an unrelated legacy provider plan from the currency default',()=>{
 const cfg={sandbox:true,plans:{managed_website:{plan:'plan_legacy'}}};
 require('../lib/managedWebsiteCatalogue').configure(cfg,{rows:[{sandbox:true,plan_key:'marketplace',currency:'USD',monthly_cents:2000}]});
 assert.equal(cfg.plans.marketplace.plan,'');
});
test('completion binds Marketplace to the shared website ledger, preserves retry checkpoints and awaits shared media preparation',async()=>{
 const row={id:'order',auth_user_id:'owner',sandbox:true,plan_id:'plan_market',checkout_id:'ch_test',snapshot:{paid:true,order_id:'order',product:'website',plan_key:'marketplace',plan_id:'plan_market',currency:'USD',monthly_cents:2000}};
 const user={id:'owner',email:'owner@example.test'},calls=[];
 const db={from(table){assert.equal(table,'whop_checkout_intents');return {upsert:async(input,options)=>{assert.equal(input.site_id,'site');assert.equal(input.plan_key,'marketplace');assert.equal(input.product,'website');assert.equal(options.ignoreDuplicates,true);calls.push('intent');return {};}};},rpc:async(name,input)=>{assert.equal(name,'whop_reconcile');assert.equal(input.p_snapshot.product,'website');assert.equal(input.p_event,'purchase-order');calls.push('reconcile');return {};}};
 const dependencies={saveBilling:async()=>calls.push('billing'),attach:async()=>calls.push('attach')};
 const complete=require('../lib/marketplaceBilling').complete;
 await complete(db,row,user,'site',dependencies);await complete(db,row,user,'site',dependencies);
 assert.deepEqual(calls,['billing','intent','reconcile','attach','billing','intent','reconcile','attach']);
 for(const patch of [{checkout_id:null},{auth_user_id:'other'},{snapshot:{...row.snapshot,monthly_cents:5000}},{snapshot:{...row.snapshot,plan_id:'plan_other'}}])await assert.rejects(complete(db,{...row,...patch},user,'site',dependencies),/binding mismatch/);
 await assert.rejects(complete({...db,rpc:async()=>({error:Error('retry')})},row,user,'site',dependencies),/retry/);
});

test('Marketplace setup retains Basic access before billing recovery completes',async()=>{
 const store={from:table=>({select(){return this;},eq(){return this;},maybeSingle:async()=>({data:table==='sites'?{metadata:{onboarding:{fees_policy:{product:'marketplace'}}}}:null})})};
 assert.deepEqual(await require('../lib/websiteEntitlements').websiteEntitlements(store,'site'),{name:'Marketplace',frontdesk:false});
});

test('Marketplace release configuration requires its own plan, seed and permitted return origin',()=>{
 const check=require('../scripts/release/check-config.cjs').check;
 const base={SUPABASE_URL:'https://project.supabase.co',SUPABASE_SECRET_KEY:'test',CMS_URL:'https://cms.example.test',CLIENT_URL:'https://example.test',WEBSITES_ORIGIN:'https://websites.example.test',PUBLIC_BASE_URL:'https://api.example.test',MARKETING_URL:'https://example.test',WHOP_CARD_SETUP_ENABLED:'false',WHOP_TENANT_REFUND_QUEUE_ENABLED:'false',CUSTOMER_BOOKING_MANAGEMENT_ENABLED:'false',CUSTOMER_AUTO_REFUNDS_ENABLED:'false',WHOP_TENANT_PAYMENTS_ENABLED:'false',WHOP_TENANT_CHECKOUT_ENABLED:'false',WHOP_TENANT_RECONCILER_ENABLED:'false'};
 assert.doesNotThrow(()=>check(base));
 assert.throws(()=>check({...base,MARKETPLACE_PURCHASE_ENABLED:'true'}),/WHOP_PLAN_MARKETPLACE/);
 const enabled={...base,MARKETPLACE_PURCHASE_ENABLED:'true',WHOP_ENABLED:'true',WHOP_SANDBOX:'false',WHOP_API_KEY:'test',WHOP_ACCOUNT_ID:'biz_test',WHOP_WEBHOOK_SECRET:'test',WHOP_PLAN_MARKETPLACE:'plan_test',MARKETPLACE_SMART_SEED_SITE_ID:'11111111-1111-4111-8111-111111111111',MARKETPLACE_CHECKOUT_ORIGIN:'https://marketplace.example.test'};
 assert.doesNotThrow(()=>check(enabled));
 assert.throws(()=>check({...enabled,MARKETPLACE_CHECKOUT_ORIGIN:'http://localhost:5186'}),/public HTTPS/);
});

test('Marketplace card checkout rejects an HTTP localhost return before provider access',t=>{
 const previous=process.env.MARKETPLACE_CHECKOUT_ORIGIN;t.after(()=>{if(previous===undefined)delete process.env.MARKETPLACE_CHECKOUT_ORIGIN;else process.env.MARKETPLACE_CHECKOUT_ORIGIN=previous;});
 process.env.MARKETPLACE_CHECKOUT_ORIGIN='http://localhost:5186';assert.throws(()=>require('../lib/marketplaceCheckout').marketplaceOrigin(true),/HTTPS/);
 process.env.MARKETPLACE_CHECKOUT_ORIGIN='https://localhost:5186';assert.equal(require('../lib/marketplaceCheckout').marketplaceOrigin(true),'https://localhost:5186');
});

test('Marketplace card configuration uses the provider mode, independently of the build mode',async t=>{
 const previous=process.env.MARKETPLACE_CHECKOUT_ORIGIN;t.after(()=>{if(previous===undefined)delete process.env.MARKETPLACE_CHECKOUT_ORIGIN;else process.env.MARKETPLACE_CHECKOUT_ORIGIN=previous;});
 process.env.MARKETPLACE_CHECKOUT_ORIGIN='https://marketplace.example.test';const seedBefore=process.env.MARKETPLACE_SMART_SEED_SITE_ID;process.env.MARKETPLACE_SMART_SEED_SITE_ID='11111111-1111-4111-8111-111111111111';t.after(()=>{if(seedBefore===undefined)delete process.env.MARKETPLACE_SMART_SEED_SITE_ID;else process.env.MARKETPLACE_SMART_SEED_SITE_ID=seedBefore;});
 for(const sandbox of [true,false]){
  if(!sandbox)process.env.MARKETPLACE_CHECKOUT_ORIGIN='https://marketplace.example.test';
  const cfg={sandbox,account:'biz_test',plans:{marketplace:{plan:'plan_test'}},client:{plans:{retrieve:async()=>({id:'plan_test',account:{id:'biz_test'},currency:'usd',plan_type:'renewal',billing_period:30,initial_price:0,renewal_price:20,initial_price_due:{amount:'20.00',currency:'usd'}})}}};
  const db={rpc:async()=>({data:true}),from:()=>({select(){return this;},eq(){return this;},maybeSingle:async()=>({data:{currency:'USD',monthly_cents:2000,plan_id:'plan_test'}})})};
  const router=require('../lib/marketplaceCheckout').createMarketplaceCheckoutRouter({config:()=>cfg,database:()=>db,enabled:()=>true});
  const handler=router.stack.find(layer=>layer.route?.path==='/cart/card-config').route.stack[0].handle;let data;
  await handler({query:{currency:'USD',version:'marketplace-usd-20-v1'}},{json:value=>{data=value;},status(){return this;}});
  assert.equal(data.environment,sandbox?'sandbox':'production');assert.equal(data.planId,'plan_test');
 }
});
