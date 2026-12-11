const {test}=require('node:test');const assert=require('node:assert/strict');
const {isMarketplaceOnly,profileAddress}=require('../lib/marketplaceProfile');
const metadata={onboarding:{fees_policy:{plan_key:'marketplace'}}};
test('Marketplace profile boundary follows the paid tier, not the acquisition channel',()=>{
 assert.equal(isMarketplaceOnly({metadata}),true);
 assert.equal(isMarketplaceOnly({metadata:{...metadata,website_plan_key:'managed_website_standard'}}),false);
 assert.equal(isMarketplaceOnly({metadata:{acquisition_product:'marketplace',website_plan_key:'managed_website_basic'}}),false);
 assert.equal(isMarketplaceOnly({metadata:{onboarding:{fees_policy:{plan_key:'managed_website_basic'}}}}),false);
});
test('profile addresses retain an existing claimed slug and never select a tenant hostname',async()=>{
 const before=process.env.MARKETPLACE_CHECKOUT_ORIGIN;process.env.MARKETPLACE_CHECKOUT_ORIGIN='https://marketplace.example.test';
 try {
 const db={from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:{slug:'original-business'}})})};
 assert.equal((await profileAddress(db,{id:'site',subdomain:'internal'})).liveUrl,'https://marketplace.example.test/business/original-business');
 db.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null})});
 assert.equal((await profileAddress(db,{id:'site',subdomain:'new-business'})).slug,'new-business-site');
 const mode=process.env.NODE_ENV;
 process.env.NODE_ENV='production';process.env.MARKETPLACE_CHECKOUT_ORIGIN='https://localhost:5186';
 try{await assert.rejects(profileAddress(db,{id:'site',subdomain:'internal'}),/MARKETPLACE_CHECKOUT_ORIGIN/);}finally{if(mode===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=mode;}
 process.env.MARKETPLACE_CHECKOUT_ORIGIN='https://user:secret@marketplace.example.test';
 await assert.rejects(profileAddress(db,{id:'site',subdomain:'internal'}),/MARKETPLACE_CHECKOUT_ORIGIN/);
 }finally{if(before===undefined)delete process.env.MARKETPLACE_CHECKOUT_ORIGIN;else process.env.MARKETPLACE_CHECKOUT_ORIGIN=before;}
});
test('profile publication checks completeness, retries safely and never attaches a domain or sends website launch mail',async()=>{
 const paths=['../config/supabase','../lib/siteCompleteness','../lib/attachSiteDomain','../lib/siteLifecycleEmails','../lib/activity'];const saved=paths.map(p=>[require.resolve(p),require.cache[require.resolve(p)]]);
 let state='previewing',ready=true,rpcResult='attached',domainCalls=0,attachments=0,emailCalls=0;
 const site={id:'site',subdomain:'test-business',metadata};
 const db={from(table){const q={select(){return q},eq(){return q},update(patch){q.patch=patch;return q},single:async()=>({data:{...site,status:state}}),maybeSingle:async()=>({data:table==='marketplace_listings'?{slug:'public-profile'}:null}),then(resolve){if(q.patch?.status)state=q.patch.status;resolve({data:null,error:null})}};return q},rpc:async()=>{attachments++;return{data:rpcResult}}};
 const old=[process.env.MARKETPLACE_CHECKOUT_ORIGIN,process.env.MARKETPLACE_PURCHASE_ENABLED];
 process.env.MARKETPLACE_CHECKOUT_ORIGIN='https://marketplace.example.test';process.env.MARKETPLACE_PURCHASE_ENABLED='true';
 const mocks=[db,{evaluateCompleteness:async()=>({ready})},{attachSiteDomain:async()=>{domainCalls++;throw Error('must not attach')}},{sendSiteLiveEmail:async()=>emailCalls++,sendSiteUnpublishedEmail:async()=>emailCalls++},{logSiteActivity:async()=>{}}];
 for(let i=0;i<saved.length;i++)require.cache[saved[i][0]]={id:saved[i][0],filename:saved[i][0],loaded:true,exports:mocks[i]};
 delete require.cache[require.resolve('../lib/sitePublish')];
 try {
  const {publishSite,unpublishSite}=require('../lib/sitePublish');
  ready=false;await assert.rejects(publishSite('site'),/required business details/);assert.equal(state,'previewing');assert.equal(attachments,0);
  ready=true;const result=await publishSite('site');assert.equal(state,'live');assert.equal(result.profileOnly,true);assert.equal(result.liveUrl,'https://marketplace.example.test/business/public-profile');
  await publishSite('site');assert.equal(state,'live');assert.equal(domainCalls,0);
  await unpublishSite('site',{actorName:'owner'});assert.equal(state,'previewing');assert.equal(emailCalls,0);
  state='previewing';rpcResult='details_required';await assert.rejects(publishSite('site'),/profile details/);assert.equal(state,'previewing');
 }finally{
  delete require.cache[require.resolve('../lib/sitePublish')];for(const [p,entry]of saved){if(entry)require.cache[p]=entry;else delete require.cache[p];}
  for(const [i,k]of ['MARKETPLACE_CHECKOUT_ORIGIN','MARKETPLACE_PURCHASE_ENABLED'].entries()){if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i];}
 }
});
test('anonymous standalone lookup excludes Marketplace while preserving Basic, owner and API reads',async t=>{
 const {PGlite}=require('@electric-sql/pglite');const pg=new PGlite();t.after(()=>pg.close());
 await pg.exec(`create role anon;create role authenticated;create role service_role bypassrls;create table sites(id text,metadata jsonb);alter table sites enable row level security;grant select on sites to anon,authenticated,service_role;create policy public_sites on sites for select using(true);
 insert into sites values('marketplace','{"onboarding":{"fees_policy":{"plan_key":"marketplace"}}}'),('basic','{"onboarding":{"fees_policy":{"plan_key":"managed_website_basic"}}}'),('upgraded','{"website_plan_key":"managed_website_standard","onboarding":{"fees_policy":{"plan_key":"marketplace"}}}');`);
 await pg.exec(require('node:fs').readFileSync(require.resolve('../supabase/migrations/20261211111043_marketplace_profile_host_boundary.sql'),'utf8'));
 await pg.exec('set role anon');assert.deepEqual((await pg.query('select id from sites order by id')).rows.map(r=>r.id),['basic','upgraded']);
 for(const role of ['authenticated','service_role']){await pg.exec('reset role;set role '+role);assert.equal((await pg.query('select id from sites')).rows.length,3);}
});
