// Server-owned plan rows. The model selects a presentation, not prices or entitlements.
const money = value => `$${value.toLocaleString('en-US')}/month`;
function comparison(reply, rows, notes, actions) {
  return { reply, quick_replies: [], card: { kind:'cta', layout:'plan_comparison', rows, notes, actions } };
}
function buildAiPlanResponse(context) {
  return comparison('Stemfra AI has three monthly plans.', context.ai.plans.map(p=>({
    label:p.name,price:money(p.monthly_usd),details:[`${p.seats} seats`,`${p.monthly_credits.toLocaleString('en-US')} credits/month`]
  })), ['Monthly billing only. No free trial. Credits renew monthly. Prices exclude applicable taxes.'],
  [{label:'Explore Stemfra AI',href:context.links.ai}]);
}
function buildWebsitePlanResponse(context) {
  return comparison('Choose the website plan that fits your business.',context.websites.plans.map(p=>({
    label:p.name,price:money(p.monthly_usd),details:[p.website,
      p.domain_allowance_usd ? `Domain registration up to US$${p.domain_allowance_usd} included` : 'Custom domain charged separately',
      p.frontdesk ? 'AI Front Desk included' : 'AI Front Desk not included',
      ...(p.tier==='basic' ? ['For barbershops, beauty salons, massage businesses and spas'] : [])]
  })),['Monthly subscriptions through Whop. No free trial, setup fee or Stemfra booking commission. Prices exclude applicable taxes.'],
  [{label:'View website plans',href:context.links.pricing},{label:'Browse websites',href:context.links.examples}]);
}
function buildMarketplaceResponse(context) {
  return comparison('Marketplace is a separate business listing subscription.',[
    {label:'Marketplace',price:money(context.marketplace.monthly_usd),details:['Business profile and booking in Marketplace','No standalone website or custom domain included']},
    {label:'Basic website',price:money(context.websites.plans.find(p=>p.tier==='basic').monthly_usd),details:['Standalone Smart website with a hosted address','Custom domain charged separately']}
  ],['Business subscriptions are separate from customer booking charges and refunds. No free trial or setup fee. Prices exclude applicable taxes.'],
  [{label:'Explore Marketplace',href:context.links.marketplace},{label:'View website plans',href:context.links.pricing}]);
}
function buildProductResponse(context) {
  return {reply:'Stemfra offers four products. Choose one to explore its pricing and next steps.',quick_replies:[],card:{kind:'cta',layout:'product_pricing',actions:[
    {label:'Websites',price:`From ${money(context.websites.plans[0].monthly_usd)}`,question:'Compare Basic, Standard and Business website plans.'},
    {label:'Marketplace',price:money(context.marketplace.monthly_usd),question:'Compare Marketplace and Basic websites.'},
    {label:'Stemfra AI',price:`From ${money(context.ai.plans[0].monthly_usd)}`,question:'Show me the Stemfra AI plans and pricing.'},
    {label:'Custom Software',price:'Estimated by project scope',question:'How does Custom Software pricing work?'}
  ]}};
}
function buildGettingStartedResponse(context) {
  if(context.visitor.surface==='websites') return {reply:'Choose a website plan and a design for your business, then complete your business details, services, team and appearance. A meeting is not required.',quick_replies:[],card:{kind:'cta',actions:[{label:'View website plans',href:context.links.pricing},{label:'Browse websites',href:context.links.examples}]}};
  return {reply:'You can start with Websites, Marketplace, Stemfra AI or Custom Software. Which would you like to explore?',quick_replies:[],card:{kind:'cta',actions:[{label:'Websites',href:context.links.websites},{label:'Marketplace',href:context.links.marketplace},{label:'Stemfra AI',href:context.links.ai},{label:'Custom Software',href:context.links.software}]}};
}
function guideResponse(message, context) {
  const text=String(message).trim();
  if(/^how do i get started[?.!]*$/i.test(text))return buildGettingStartedResponse(context);
  if(/^(what are your products|how does pricing work|what (?:are|is) (?:your |the )?(?:prices|pricing)|show (?:me )?(?:your )?(?:prices|pricing)|pricing)[?.!]*$/i.test(text)) {
    return context.visitor.surface==='websites' && !/products/i.test(text) ? buildWebsitePlanResponse(context) : buildProductResponse(context);
  }
  if (/(?:cancel|refund|upgrade|downgrade|prorat)/i.test(text)) return null;
  if(/(?:compare|plans|pricing|cost|how much)/i.test(text)&&/marketplace/i.test(text))return buildMarketplaceResponse(context);
  if(/(?:compare|plans|pricing)/i.test(text)&&/\bai\b/i.test(text)&&!/(?:front desk|website|basic|standard)/i.test(text))return buildAiPlanResponse(context);
  if(/(?:compare|plans|pricing)/i.test(text)&&/(?:websites?|basic|standard)/i.test(text)&&!/(?:cancel|refund|upgrade|downgrade)/i.test(text))return buildWebsitePlanResponse(context);
  return null;
}
module.exports={buildAiPlanResponse,buildWebsitePlanResponse,buildMarketplaceResponse,guideResponse};
