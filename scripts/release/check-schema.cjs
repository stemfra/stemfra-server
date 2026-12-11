const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const manifest=require('./schema.json');
// Ignore comments/formatting while preserving quoted SQL values.
function normalize(s){return s.replace(/--[^\n]*/g,'').replace(/\bbegin\s*;|\bcommit\s*;/gi,'').split(/('(?:''|[^'])*')/g).map((v,i)=>i%2?v:v.replace(/\s+/g,'')).join('');}
const hash=s=>crypto.createHash('sha256').update(normalize(s)).digest('hex');
function checkRows(rows,requirements=manifest){for(const item of requirements){
 const file=path.join(__dirname,'../../supabase/migrations',`${item.version}_${item.name}.sql`);
 const local=hash(fs.readFileSync(file,'utf8')),applied=rows.find(r=>r.version===item.version&&r.name===item.name);
 if(local!==item.sourceHash||!applied||hash(applied.statements.join('\n'))!==local)throw Error(`Database migration prerequisite differs: ${item.name}. No migration was applied.`);
}}
async function check(env=process.env){
 if(!env.SUPABASE_ACCESS_TOKEN)throw Error('Set the deployment-only SUPABASE_ACCESS_TOKEN for read-only schema verification.');
 const url=new URL(env.SUPABASE_URL);if(!url.hostname.endsWith('.supabase.co'))throw Error('Set SUPABASE_URL to the target project.');
 const ref=url.hostname.split('.')[0];
 const requirements=env.MARKETPLACE_PURCHASE_ENABLED==='true'?[...manifest,...require('./marketplace-schema.json')]:manifest;
 const names=requirements.map(x=>`'${x.name}'`).join(',');
 const response=await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`,{method:'POST',headers:{Authorization:`Bearer ${env.SUPABASE_ACCESS_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify({query:`select name,version,statements from supabase_migrations.schema_migrations where name in (${names})`,read_only:true}),signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Read-only migration verification unavailable. No deployment performed.');
 checkRows(await response.json(),requirements);
 if(env.MARKETPLACE_PURCHASE_ENABLED==='true'){
  const ready=await fetch(new URL('/rest/v1/rpc/marketplace_provisioning_ready',env.SUPABASE_URL),{method:'POST',headers:{apikey:env.SUPABASE_SECRET_KEY,Authorization:`Bearer ${env.SUPABASE_SECRET_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({p_source:env.MARKETPLACE_SMART_SEED_SITE_ID}),signal:AbortSignal.timeout(15000)});
  if(!ready.ok||await ready.json()!==true)throw Error('Marketplace schema and Smart seed prerequisites are unavailable. No migration was applied.');
 }
 console.log('Applied migration versions and source verified; no database changes');
}
if(require.main===module)check().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={check,checkRows,hash};
