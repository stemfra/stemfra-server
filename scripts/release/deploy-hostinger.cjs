// Send configuration as data, never as shell source. No customer transactions.
const keys=require('./runtime-env.json');
function serializeEnvironment(env,selected=keys){
 return selected.filter(key=>env[key]!==undefined&&env[key]!==null&&String(env[key])!=='').map(key=>{
  const value=String(env[key]??'');
  if(value.includes('\0'))throw Error(`Invalid environment value: ${key}`);
  // Compose double quotes decode JSON escapes; $$ preserves literal dollars.
  const encoded=/^[A-Za-z0-9_./:@%+?&=,;!~-]+$/.test(value)?value:JSON.stringify(value.replace(/\$/g,()=> '$$'));
  return `${key}=${encoded}`;
 }).join('\n');
}
function payload(env){
 if(!/^[a-f0-9]{40}$/.test(env.GITHUB_SHA||''))throw Error('Set GITHUB_SHA');
 if(!/^[\w.-]+\/[\w.-]+$/.test(env.GITHUB_REPOSITORY||''))throw Error('Set GITHUB_REPOSITORY');
 if(env.GITHUB_SERVER_URL!=='https://github.com')throw Error('Set GITHUB_SERVER_URL');
 let environment=serializeEnvironment(env);
 if(environment.length>8192){
  const {pack,carrier}=require('../../lib/runtimeEnvironment.cjs');
  const external=['COMPOSE_PROJECT_NAME','API_HOST'];
  const values=Object.fromEntries(keys.filter(k=>!external.includes(k)&&env[k]!==undefined&&env[k]!==null&&String(env[k])!=='').map(k=>[k,String(env[k])]));
  environment=serializeEnvironment({...env,[carrier]:pack(values)},[...external,carrier]);
 }
 if(environment.length>8192)throw Error('Hostinger environment exceeds its 8192-character limit. No deployment requested.');
 return {project_name:'stemfra-server',content:`${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/blob/${env.GITHUB_SHA}/docker-compose.yml`,environment};
}
async function verifyEnvironment(url,expected,headers,request=fetch,{attempts=30,interval=5000}={}){
 for(let attempt=0;attempt<attempts;attempt++){
  try{
   const readback=await request(url,{headers,signal:AbortSignal.timeout(15000)});
   if(readback.ok&&(await readback.json()).environment?.trimEnd()===expected.trimEnd())return;
  }catch{ /* Hostinger applies accepted deployments asynchronously. */ }
  if(attempt+1<attempts)await require('node:timers/promises').setTimeout(interval);
 }
 throw Error('Hostinger environment transfer is not yet verified. No second deployment was requested.');
}
async function deploy(env=process.env,request=fetch){
 require('./check-config.cjs').check(env);
 if(!env.HOSTINGER_API_KEY)throw Error('Set HOSTINGER_API_KEY');
 if(!/^\d+$/.test(env.HOSTINGER_VM_ID||''))throw Error('Set HOSTINGER_VM_ID');
 const body=payload(env),url=`https://developers.hostinger.com/api/vps/v1/virtual-machines/${env.HOSTINGER_VM_ID}/docker`;
 const headers={Authorization:`Bearer ${env.HOSTINGER_API_KEY}`,'Content-Type':'application/json'};
 const response=await request(url,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error(`Hostinger deployment request failed (${response.status}); response omitted to protect configuration.`);
 await verifyEnvironment(url+'/stemfra-server',body.environment,headers,request);
 console.log('Deployment initiated; literal runtime environment verified. Awaiting running-source verification.');
}
if(require.main===module)deploy().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={serializeEnvironment,payload,deploy,verifyEnvironment};
