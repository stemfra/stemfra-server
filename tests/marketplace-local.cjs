/** Isolated acceptance host. Runs the real marketplace router against local PostgreSQL (PGlite).
 * Never loads .env, Supabase credentials, jobs, booking providers or email providers.
 * Usage: PORT=4016 MARKETPLACE_TEST_DATA_DIR=/tmp/stemfra-marketplace-qa node tests/marketplace-local.cjs
 */
const {PGlite}=require('@electric-sql/pglite');const fs=require('node:fs');const path=require('node:path');const express=require('express');const {createMarketplaceRouter}=require('../lib/marketplace');
async function start(){
 if(!process.env.PORT||!process.env.MARKETPLACE_TEST_DATA_DIR)throw Error('Set PORT and MARKETPLACE_TEST_DATA_DIR for isolated acceptance.');
 const pg=new PGlite(process.env.MARKETPLACE_TEST_DATA_DIR);await pg.waitReady;
 const exists=await pg.query("select to_regclass('public.marketplace_listings') as name");
 if(!exists.rows[0].name){
  await pg.exec('create role anon;create role authenticated;create role service_role bypassrls;create table sites(id uuid primary key);');
  for(const filename of ['20261104223516_marketplace_public_directory.sql','20261120100000_marketplace_contact_and_map.sql'])await pg.exec(fs.readFileSync(path.join(__dirname,'../supabase/migrations',filename),'utf8'));
  if(process.env.MARKETPLACE_TEST_PROSPECTS_FILE){
   const {hoursFromGoogle}=require('../lib/googlePlacesFinder');
   const rows=JSON.parse(fs.readFileSync(process.env.MARKETPLACE_TEST_PROSPECTS_FILE,'utf8'));
   const categories={'Beauty salon':'Beauty salons','Hairdresser':'Hair salons','Hair salon':'Hair salons','Barber shop':'Barbershops'};
   for(const {lead_id,record:r,services=[]} of rows){
    if(!categories[r.categoryName]||!r.title||!r.phone||!r.address||!r.city||!r.openingHours?.length||!services.length)throw Error('Incomplete prospect');
    const slug=r.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+lead_id.slice(0,8);
    await pg.query(`insert into marketplace_listings(id,slug,name,category,city,country,address,phone,source_label,source_url,source_license,source_approved,checked_at,reviewed_by,status,claimed,booking_enabled,profile,latitude,longitude) values($1,$2,$3,$4,$5,$6,$7,$8,'Google Business Profile',$9,'Isolated local review only; publication approval pending',true,$10,'00000000-0000-4000-8000-000000000001','published',false,false,$11,$12,$13)`,[lead_id,slug,r.title,categories[r.categoryName],r.city,r.countryCode,r.address,r.phone,r.url,r.scrapedAt,JSON.stringify({business:{about:r.description},businessHours:hoursFromGoogle(r.openingHours),services:services.map(s=>({name:s.name,category:categories[r.categoryName]})),photos:require('../lib/placePhoto').placePhoto(r)?[[require('../lib/placePhoto').placePhoto(r),r.title]]:[]}),r.location.lat,r.location.lng]);
   }
  }
  {
  const fixtures=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/marketplace.json'),'utf8'));
  const coords={argyle:[43.646,-79.408],maison:[40.724,-74.003],still:[51.538,-0.103],cedar:[40.69,-73.98],willow:[43.663,-79.33],petal:[51.54,-0.143],arch:[43.67,-79.41],'elm-directory':[51.521,-0.151]};
  for(const x of fixtures){const [lat,lng]=coords[x.id];const image=`https://images.unsplash.com/${x.image}?auto=format&fit=crop&w=1200&q=85`;const services=(x.directoryServices||[{name:x.service,category:x.category}]).map((v,i)=>({...v,id:`service-${i}`,featured:true,priceLabel:x.price,durationMinutes:x.duration}));const profile={is_test:true,business:{name:x.name,category:x.category,address:`${x.area}, ${x.city}`,phone:'+1 202-555-0100',about:`${x.name} offers ${x.service.toLowerCase()}.`},businessHours:Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,{open:'09:00',close:'17:00',closed:d==='sun'}])),services,photos:[[image,x.name]],team:[],testimonials:[]};await pg.query(`insert into marketplace_listings(slug,name,category,city,country,address,image_url,source_label,source_license,source_approved,checked_at,reviewed_by,status,claimed,profile,latitude,longitude) values($1,$2,$3,$4,$5,$6,$7,'Isolated acceptance data','Test only',true,now(),'00000000-0000-4000-8000-000000000001','published',$11,$8,$9,$10)`,[x.slug,x.name,x.category,x.city,x.country,`${x.area}, ${x.city}`,`https://images.unsplash.com/${x.image}?auto=format&fit=crop&w=1200&q=85`,JSON.stringify(profile),lat,lng,x.claimed]);}
  }
 }
 await pg.query("update marketplace_listings set phone=profile->'business'->>'phone' where profile->>'is_test'='true' and phone is null");
 // Adapter only translates the existing query interface to parameterized local SQL.
 const db={from(table){
  // Read the authorized local CRM snapshot through the same photo projection as production.
  if(table==='leads')return {select(){return this;},async in(key,urls){if(key!=='source_detail')throw Error('Invalid photo lookup');const rows=process.env.MARKETPLACE_TEST_PROSPECTS_FILE?JSON.parse(fs.readFileSync(process.env.MARKETPLACE_TEST_PROSPECTS_FILE,'utf8')):[];return {data:rows.filter(x=>urls.includes(x.record.url)).map(x=>({source_detail:x.record.url,raw_signal:x.record})),error:null};}};
  if(!['marketplace_listings','marketplace_requests'].includes(table))throw Error('Table outside isolated catalogue');let fields='*',filters=[],args=[],limit=1000,order='';
  const q={select(v){if(!/^[a-z_,*]+$/.test(v))throw Error('Invalid projection');fields=v;return q;},eq(k,v){if(!/^[a-z_]+$/.test(k))throw Error();args.push(v);filters.push(`${k}=$${args.length}`);return q;},order(k){if(!/^[a-z_]+$/.test(k))throw Error();order=` order by ${k}`;return q;},limit(v){limit=Math.min(1000,v);return q;},async maybeSingle(){const r=await run();return {...r,data:r.data?.[0]||null};},async insert(row){const keys=Object.keys(row);try{await pg.query(`insert into ${table} (${keys.join(',')}) values (${keys.map((_,i)=>'$'+(i+1)).join(',')})`,keys.map(k=>typeof row[k]==='object'?JSON.stringify(row[k]):row[k]));return {error:null};}catch(e){return {error:{code:e.code}};}},then(resolve,reject){return run().then(resolve,reject);}};
  async function run(){try{return {data:(await pg.query(`select ${fields} from ${table}${filters.length?' where '+filters.join(' and '):''}${order} limit ${limit}`,args)).rows,error:null};}catch(e){return {data:null,error:{code:e.code}};}}return q;}};
 const app=express();app.use((req,res,next)=>{res.set('Access-Control-Allow-Origin',process.env.MARKETPLACE_TEST_ORIGIN||'http://localhost:5186');res.set('Access-Control-Allow-Headers','Content-Type');if(req.method==='OPTIONS')return res.sendStatus(204);next();});app.use(express.json({limit:'9mb'}));app.use('/api/marketplace',createMarketplaceRouter({db,enabled:()=>true,auth:(req,res)=>res.sendStatus(401),owns:async()=>false}));
 app.use('/api/marketplace-purchase',require('../lib/marketplaceCheckout').createMarketplaceCheckoutRouter());
 const server=app.listen(Number(process.env.PORT),'localhost',()=>console.log('Isolated marketplace acceptance API listening.'));
 const close=()=>server.close(async()=>{await pg.close();process.exit(0);});process.on('SIGTERM',close);process.on('SIGINT',close);
}
start().catch(e=>{console.error(e.message);process.exit(1);});
