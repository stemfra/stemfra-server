/** Read-only browser acceptance of the real Marketplace and shared booking UI.
 * No env files, remote database, provider credentials, jobs or write routes.
 * PORT=4016 node tests/marketplace-basic-local.cjs
 */
const express=require('express');
const {createMarketplaceRouter}=require('../lib/marketplace');
const {createMarketplaceCheckoutRouter}=require('../lib/marketplaceCheckout');
const {createCheckout}=require('../lib/tenantPayments/checkout');
const site='11111111-1111-4111-8111-111111111111',service='22222222-2222-4222-8222-222222222222',staff='33333333-3333-4333-8333-333333333333';
const hours=Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(day=>[day,{open:'09:00',close:'17:00',closed:false}]));
const listings=[{id:'44444444-4444-4444-8444-444444444444',slug:'sandbox-review-barbershop',name:'Sandbox Review Barbershop',site_id:site,claimed:true,booking_enabled:true,category:'Barbershops',city:'New York',country:'US',address:'1 Review Street',phone:'+12025550100',status:'published',owner_visible:true,source_approved:true,profile:{}}];
const rows={managed_website_prices:[{sandbox:true,plan_key:'marketplace',currency:'USD',monthly_cents:2000,plan_id:'plan_local'}],marketplace_listings:listings,sites:[{id:site,status:'live',currency:'USD',business_hours:hours,booking_config:{}}],site_services:[{id:service,site_id:site,name:{en:"Men's haircut"},description:{en:'Haircut and finish'},price_cents:4000,duration_minutes:45,is_active:true,display_order:1}],site_team_members:[{id:staff,site_id:site,name:'Peter Okeme',role:{en:'Barber'},metadata:{solo:true},is_active:true}],site_team_service_links:[{site_id:site,service_id:service,team_member_id:staff}],site_theme_settings:[{site_id:site,metadata:{}}],site_pages:[],site_service_categories:[],site_testimonials:[],leads:[],tenant_whop_accounts:[{site_id:site,sandbox:true,account_id:'biz_local',collection_enabled:true}]};
const db={from(table){const filters=[];const q={select(){return q;},eq(k,v){filters.push(row=>row[k]===v);return q;},in(k,v){filters.push(row=>v.includes(row[k]));return q;},order(){return q;},limit(){return q;},maybeSingle:async()=>({data:(rows[table]||[]).filter(row=>filters.every(f=>f(row)))[0]||null}),then(resolve,reject){return Promise.resolve({data:(rows[table]||[]).filter(row=>filters.every(f=>f(row)))}).then(resolve,reject);}};return q;},rpc:async()=>({data:true})};
const cfg={sandbox:true,parentAccount:'biz_parent',sandboxSiteIds:[site],account:'biz_local',plans:{marketplace:{plan:'plan_local',currency:'USD',cents:2000}},client:{plans:{retrieve:async()=>({id:'plan_local',account:{id:'biz_local'},currency:'usd',plan_type:'renewal',billing_period:30,initial_price:0,renewal_price:20,initial_price_due:{currency:'usd',amount:'20.00'}})},accounts:{retrieve:async()=>({id:'biz_local',parent_account:{id:'biz_parent'},metadata:{stemfra_site_id:site},verification:{individual:{status:'approved'}},capabilities:{accept_card_payments:'active'}})}}};
const app=express();
app.use((req,res,next)=>{res.set('Access-Control-Allow-Origin','https://localhost:5186');res.set('Access-Control-Allow-Headers','Content-Type');if(req.method==='OPTIONS')return res.sendStatus(204);if(req.method!=='GET')return res.status(403).json({error:'Read-only acceptance host.'});next();});
app.use('/api/marketplace',createMarketplaceRouter({db,enabled:()=>true,auth:(_req,res)=>res.sendStatus(401),owns:async()=>false}));
process.env.MARKETPLACE_CHECKOUT_ORIGIN='https://localhost:5186';process.env.MARKETPLACE_SMART_SEED_SITE_ID=site;
app.use('/api/marketplace-purchase',createMarketplaceCheckoutRouter({database:()=>db,config:()=>cfg,enabled:()=>true}));
app.get('/api/tenant-checkout/config',async(req,res)=>{try{await createCheckout({db,cfg,bookings:{}}).seller(req.query.siteId,false);res.json({enabled:true});}catch{res.json({enabled:false});}});
app.get('/api/tenant-checkout/month',(req,res)=>{const dates=[];for(let i=1;i<=31;i++){const d=new Date(Number(req.query.year),Number(req.query.month)-1,i);if(d.getMonth()===Number(req.query.month)-1&&d.getTime()>Date.now())dates.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`);}res.json({availableDates:dates});});
app.get('/api/tenant-checkout/availability',(_req,res)=>res.json({ok:true,slots:['09:00','10:00','11:00','14:00']}));
app.get('/api/tenant-checkout/policy',(_req,res)=>res.json({version:'local-acceptance',text:require('../lib/tenantPayments/refundPolicy').policyText(require('../lib/tenantPayments/refundPolicy').snapshotPolicy())}));
const server=app.listen(Number(process.env.PORT),'localhost',()=>console.log('Read-only Marketplace acceptance API ready. All write requests are blocked.'));
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(()=>process.exit(0)));
