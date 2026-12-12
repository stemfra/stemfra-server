const test=require('node:test');
const assert=require('node:assert/strict');
const {buildConciergeContext}=require('../lib/conciergeContext');
const {buildAiPlanResponse,buildWebsitePlanResponse,buildMarketplaceResponse,guideResponse}=require('../lib/conciergePresentation');
const context=buildConciergeContext();
test('current website tiers retain distinct prices, domains and AI entitlements',()=>{
 assert.deepEqual(context.websites.plans.map(p=>[p.name,p.monthly_usd,p.frontdesk,p.domain_allowance_usd]),[
  ['Basic',50,false,0],['Standard',199,false,30],['Business',299,true,30]]);
 assert.equal(context.marketplace.monthly_usd,20);
 assert.equal(context.links.marketplace_fees,'/marketplace/business-terms');
 assert.equal(context.websites.trial_days,0);
 assert.equal(context.websites.setup_fee,0);
 assert.equal(context.websites.booking_commission,0);
 assert.equal(buildWebsitePlanResponse(context).card.rows.length,3);
 assert.equal(buildMarketplaceResponse(context).card.rows[0].price,'$20/month');
});
test('AI comparison renders monthly prices and allowances without annual fields or discount',()=>{
 const response=buildAiPlanResponse(context);
 assert.deepEqual(response.card.rows.map(p=>p.price),['$100/month','$200/month','$300/month']);
 assert.deepEqual(context.ai.plans.map(p=>[p.seats,p.monthly_credits]),[[5,2000],[10,5000],[25,10000]]);
 assert.ok(response.card.rows.every(p=>!Object.hasOwn(p,'annual')));
 assert.doesNotMatch(JSON.stringify(response),/undefined|\/year|paid upfront|price of 10/);
});
test('product context changes general guidance without trusting arbitrary plan or origins',()=>{
 const website=buildConciergeContext({surface:'websites',plan:'standard',page:'/pricing',origin:'https://untrusted.invalid'});
 assert.equal(website.visitor.selected_plan,'standard');
 assert.equal(guideResponse('How does pricing work?',website).card.layout,'plan_comparison');
 assert.equal(guideResponse('How does pricing work?',context).card.actions.length,4);
 assert.equal(guideResponse('How do I get started?',website).card.actions[0].href,'/pricing');
 assert.equal(guideResponse('How do I get started?',context).card.actions.length,4);
 assert.equal(buildConciergeContext(null).visitor.surface,'marketing');
 assert.equal(buildConciergeContext({plan:'free_forever'}).visitor.selected_plan,null);
});
test('billing and project enquiries are not replaced by generic tier cards',()=>{
 assert.equal(guideResponse('How do website upgrades and refunds work?',context),null);
 assert.equal(guideResponse('How does Custom Software pricing work?',context),null);
 assert.match(context.websites.billing.plan_changes,/next renewal/);
 assert.match(context.websites.billing.plan_changes,/no proration or charge/);
 assert.match(context.websites.billing.refunds,/not an automatic refund/);
 assert.match(context.custom_software.description,/rather than quoting a universal starting price/);
 assert.equal(context.custom_software.starting_price_usd,undefined);
});
