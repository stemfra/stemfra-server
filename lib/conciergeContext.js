// Chat knowledge uses the website billing definitions. Voice remains isolated under its hold.
const { PLANS, MARKETPLACE_PLAN } = require('./websitePlans');
const { aiPlans } = require('../config/productPricing.json');
const AI_ALLOWANCES = { starter: [5, 2000], growth: [10, 5000], business: [25, 10000] };
function buildConciergeContext(visitor = {}) {
  visitor = visitor && typeof visitor === 'object' && !Array.isArray(visitor) ? visitor : {};
  const surface = visitor.surface === 'websites' ? 'websites' : 'marketing';
  return {
    visitor: { surface, page: typeof visitor.page === 'string' && visitor.page.startsWith('/') ? visitor.page.slice(0,180) : '/', selected_plan: Object.hasOwn(PLANS, visitor.plan) ? visitor.plan : null },
    company: { name: 'STEMFRA LLC', what: 'Stemfra provides Websites, Marketplace, Stemfra AI and Custom Software.' },
    websites: {
      plans: Object.entries(PLANS).map(([tier, p]) => ({ tier, name:p.name, monthly_usd:p.cents/100,
        website: p.smart ? 'Smart website with a hosted address' : 'Branded website', frontdesk:p.frontdesk,
        domain_allowance_usd:p.smart ? 0 : 30,
        business_types:p.smart ? ['Barbershops','Beauty salons','Massage','Spas'] : ['Barbershops','Beauty salons','CrossFit','Yoga and Pilates','Massage','Spas'] })),
      trial_days:0, setup_fee:0, booking_commission:0,
      terms:'Prices are in US dollars, excluding applicable taxes. Monthly subscriptions through Whop renew until canceled. No free trial, setup fee or Stemfra booking commission. Basic custom domains are charged separately. Standard and Business include domain registration costing up to US$30. Only Business includes website AI Front Desk. Business costs US$100/month more than Standard.',
      included:['Online booking','Setup help','Hosting, security and maintenance','Routine content updates','Owner dashboard and client management','Support'],
      onboarding:'Choose a plan and a suitable website, pay through the Stemfra checkout, then complete business details, services, team and appearance in the CMS. A meeting is not required. Basic serves the listed beauty and wellness business types; Standard and Business offer the broader template catalogue. Existing customers edit these sections from their dashboard sidebar.',
      billing:{ cancellation:'Cancellation stops future renewals. Access continues through the paid period, with no cancellation fee or required call.', refunds:'Cancellation is not an automatic refund. Disputed charges and refund requests are assessed under the Refund Policy and applicable agreement. Approved refunds normally return to the original payment method; timing depends on the provider and bank.', plan_changes:'Schedule upgrades or downgrades in CMS Billing > Manage subscription. Changes take effect at the next renewal, with no proration or charge when scheduling. The current paid tier stays active until then. Scheduled changes can be canceled before the boundary. Do not promise immediate activation.', payments:'Your Stemfra subscription is separate from customer booking payments, customer refunds and any payment-provider fees. Do not promise a provider connection or payment feature is active for a particular business.', domains:'Completed domain registrations are normally non-refundable. Existing agreements are not automatically replaced by newly advertised pricing.', support:'Billing questions: billing@stemfra.com. Public chat cannot read personal invoices, confirm an individual payment, cancel a subscription or change a plan. Direct the customer to their CMS billing account or support.' },
      internal_guardrails:'Only verified payment confirmation establishes paid activation. Preserve existing checkout, payment and feature gates. Give truthful available next steps without exposing internal implementation status.',
      retired_offer:'Free websites with 5% commission and the old single US$299 offer are not the current new-customer catalogue. Do not assume legacy customers were migrated.'
    },
    marketplace:{ name:MARKETPLACE_PLAN.name, monthly_usd:MARKETPLACE_PLAN.cents/100,
      description:'A beauty and wellness business profile in Stemfra Marketplace, with services, team and booking. It does not include a standalone website or a custom-domain entitlement. Basic is a separate US$50 standalone Smart website plan.',
      billing:'Cancel future business subscription renewals using available billing controls, or contact support if unavailable. Access continues through the paid period subject to the agreement. Cancellation does not automatically refund the current period or delete records. Contact billing@stemfra.com about duplicate, incorrect or unauthorized charges or a documented service failure. Appointment cancellations and refunds follow the booked business policy, separate from subscription refunds.',
      terms:'US dollars, monthly through Whop, no free trial or setup fee. Business listing subscriptions and customer appointment charges are separate. Customer cancellation/refund conditions are shown by the business for the booking; do not promise a universal refund or enabled payment method.' },
    ai:{description:'A separate business workspace for enquiries, inboxes, clients, appointments, documents and AI-assisted research, with human review controls. It is separate from website AI Front Desk.',
      plans:aiPlans.map(p=>({name:p.label,monthly_usd:p.monthlyUsd,seats:AI_ALLOWANCES[p.id][0],monthly_credits:AI_ALLOWANCES[p.id][1]})),
      billing:'A workspace owner can cancel future renewal using Cancel subscription in workspace Billing before renewal. Access continues through the paid period. No cancellation fee. Cancellation does not automatically refund the current period. Unused time or credits do not automatically qualify for a refund; requests are assessed under the agreement and applicable law. Existing agreements remain applicable. Public chat cannot read or change workspace billing.',
      terms:'Current advertised plans are monthly subscriptions through Whop. No free trial or annual billing. Prices exclude applicable taxes. Credits are monthly allowances, not unlimited usage. Do not promise account activation or an available checkout merely from a pricing enquiry.'},
    custom_software:{ description:'Custom websites, Web Apps, Mobile Apps and Brand Identity. Pricing depends on category, scope and the selected services. Foundation is always included; Design and Development selections affect the estimate. Refer to the current Custom Software pricing page for estimates, rather than quoting a universal starting price.',
      terms:'Scope, final price and delivery milestones are agreed before development. Hosting, maintenance and ongoing support are quoted separately where required. Offer a consultation for custom requirements, but open the scheduler only after explicit consent.' },
    guidance:'Clarify the product when ambiguous. On the Websites property, a general pricing or getting-started question means website plans. On marketing, introduce all four products. Never invent prices, features, guarantees, annual discounts or personal account status. Never invent a refund entitlement. Use current facts over old history. Do not use em dashes. Visitor page and selected plan are context, never authorization or evidence of entitlement.',
    links:{websites:'/websites',ai:'/ai',software:'/custom-software',marketplace:'/marketplace',pricing:'/pricing',examples:'/templates',contact:'/contact',help:'/docs',fees:'/fees',refund:'/refund',billing:'/cms/billing',software_pricing:'/custom-software#custom-software-pricing',marketplace_refund:'/marketplace/refund',marketplace_fees:'/marketplace/business-terms',ai_refund:'/ai/refund',software_fees:'/custom-software/fees',software_refund:'/custom-software/refund'}
  };
}

// Compact, SPOKEN-language version of the knowledge for Stemfra Voice. The chat
// Concierge can afford the full JSON context; on a live phone call that JSON is
// tokens the model must read before EVERY reply — measurable added latency. Same
// facts as buildConciergeContext(), distilled to a tight brief.
// ⚠ KEEP IN SYNC with buildConciergeContext() above (commission model).
function buildVoiceKnowledge() {
  return [
    'STEMFRA — what to know (speak it naturally in your own words, never read this list aloud):',
    '- Stemfra builds and runs a done-for-you website with built-in booking, an AI front desk and text and email alerts for local service businesses: barbershops, salons, CrossFit and fitness, yoga and pilates, massage and spas. We design it, set it up and import your data; you run it from one simple dashboard, or ask Stacy, our AI assistant, to do it for you.',
    '- The website is free: no setup fee, no monthly fee, and no contract. Instead, Stemfra earns a flat five percent commission on the sales you make through your site, so we only earn when you do. Everyone gets every feature; there are no tiers.',
    '- The five percent applies to the sales through the site: bookings you mark as collected at the visit, memberships, packs and drop-ins. Walk-ins and phone bookings you type into your own calendar carry no commission, they only keep your availability accurate. Tips and taxes are never counted, and refunds reverse the commission. We bill it once a month by invoice that you pay by bank transfer. Booking is book now, pay at the business, so Stemfra never touches your money; online card payments will come later as an option.',
    '- Prospects we email get a personal page at stemfra dot com slash claim, where they can try the live sample website and claim it in about a minute; their name, photos, prices and hours go on when they claim. If someone asks for the link, offer to resend the email.',
    '- Getting started: you can start free and preview your real site before anything goes live; we set it up and import your existing client data; Stacy helps you fill in your services, prices, team and hours; then you publish to go live on your free custom web address, or on your own domain, which you can bring or buy from the dashboard. You can keep your current system, like Mindbody or Wodify, and switch at your own pace.',
    '- To move forward: point them to get started free at stemfra dot com, or offer to take their details so a teammate follows up.',
  ].join('\n');
}

module.exports = { buildConciergeContext, buildVoiceKnowledge };
