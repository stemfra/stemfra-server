const {test}=require('node:test');
const assert=require('node:assert/strict');
// Exercise the actual paid provisioning orchestration with isolated IO boundaries.
const mock=(module,exports)=>{require.cache[require.resolve(module)]={id:require.resolve(module),filename:require.resolve(module),loaded:true,exports};};
let committed;
const fixtureRows=()=>[
 {table:'site_testimonials',records:[{id:'fictional-review',quote:{en:'A demo review'}}]},
 {table:'site_services',records:[{id:'service',name:{en:'Haircut'}}]},
 {table:'site_theme_settings',records:[{metadata:{}}]},
 {table:'site_sections',records:[]},
];
mock('../config/supabase',{from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:{id:'owner',full_name:'Owner'},error:null})}),rpc:async(name,args)=>{committed=args;return {data:'new-site',error:null};}});
mock('../lib/provisionSite',{prepareClone:async()=>({site:{business_hours:{}},rows:fixtureRows()}),SEED_SOURCE_BY_VERTICAL:{barbershops:'source'}});
mock('../lib/starters',{getApprovedStarter:async()=>null});
mock('../lib/soloTeam',{soloTeamRows:()=>({member:{id:'owner'},links:[],rules:[]})});
mock('../lib/claimTokens',{leadForClaimToken:async()=>null});
const {provision}=require('../lib/paidWebsiteProvision');
const purchase=plan_key=>({id:'purchase',plan_key,currency:'USD',monthly_cents:5000,sandbox:true,selection:{vertical:'barbershops',sourceSiteId:'source'},snapshot:{billing_address:{country:'US'}}});
test('Basic provisioning excludes seed reviews while preserving service and owner records',async()=>{
 await provision(purchase('managed_website_basic'),{id:'user',email:'test@example.com'},'New shop');
 assert.equal(committed.p_rows.some(row=>row.table==='site_testimonials'),false);
 assert.equal(committed.p_rows.find(row=>row.table==='site_services').records.length,1);
 assert.equal(committed.p_rows.find(row=>row.table==='site_team_members').records.length,1);
 assert.equal(fixtureRows()[0].records.length,1);
});

test('Marketplace provisioning inherits Basic cleanup and excludes Front Desk',async t=>{
 const before=process.env.MARKETPLACE_SMART_SEED_SITE_ID;process.env.MARKETPLACE_SMART_SEED_SITE_ID='source';
 t.after(()=>{if(before===undefined)delete process.env.MARKETPLACE_SMART_SEED_SITE_ID;else process.env.MARKETPLACE_SMART_SEED_SITE_ID=before;});
 await provision({...purchase('marketplace'),monthly_cents:2000},{id:'user',email:'test@example.com'},'New shop','marketplace');
 assert.equal(committed.p_rows.some(row=>row.table==='site_testimonials'),false);
 assert.equal(committed.p_rows.find(row=>row.table==='site_theme_settings').records[0].metadata.frontdesk_enabled,false);
 const acceptance=committed.p_rows.find(row=>row.table==='legal_acceptances').records[0].metadata;
 assert.equal(acceptance.plan_name,'Marketplace');assert.equal(acceptance.monthly_amount_cents,2000);
});
