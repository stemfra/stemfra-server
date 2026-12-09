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
 const environment=serializeEnvironment(env);
 if(environment.length>8192)throw Error('Hostinger environment exceeds its 8192-character limit. No deployment requested.');
 return {project_name:'stemfra-server',content:`${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/blob/${env.GITHUB_SHA}/docker-compose.yml`,environment};
}
async function deploy(env=process.env,request=fetch){
 require('./check-config.cjs').check(env);
 if(!env.HOSTINGER_API_KEY)throw Error('Set HOSTINGER_API_KEY');
 if(!/^\d+$/.test(env.HOSTINGER_VM_ID||''))throw Error('Set HOSTINGER_VM_ID');
 const body=payload(env),url=`https://developers.hostinger.com/api/vps/v1/virtual-machines/${env.HOSTINGER_VM_ID}/docker`;
 const headers={Authorization:`Bearer ${env.HOSTINGER_API_KEY}`,'Content-Type':'application/json'};
 const response=await request(url,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error(`Hostinger deployment request failed (${response.status}); response omitted to protect configuration.`);
 const readback=await request(url+'/stemfra-server',{headers,signal:AbortSignal.timeout(15000)});
 if(!readback.ok)throw Error('Hostinger configuration readback unavailable. Deployment is not verified.');
 const configured=await readback.json();
 if(configured.environment?.trimEnd()!==body.environment.trimEnd())throw Error('Hostinger environment transfer differs. Deployment is not verified.');
 console.log('Deployment initiated; literal runtime environment verified. Awaiting running-source verification.');
}
if(require.main===module)deploy().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={serializeEnvironment,payload,deploy};
