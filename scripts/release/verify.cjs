// GET-only deployment verification; never exercises a customer mutation.
const {setTimeout:delay}=require('node:timers/promises');
async function verify({url,revision,digest,attempts=30,interval=10000}) {
 const target=new URL(url);if(target.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(target.hostname))throw Error('Invalid release verification origin');
 for(let attempt=0;attempt<attempts;attempt++){
  try {const response=await fetch(target,{headers:{'cache-control':'no-cache'},signal:AbortSignal.timeout(10000)});
   if(response.ok){const body=await response.json(), release=body.release||body;
    if(release.revision===revision&&(!digest||release.sourceDigest===digest))return;
   }
  } catch { /* Retry while the provider rolls out the approved artifact. */ }
  if(attempt+1<attempts)await delay(interval);
 }
 throw Error('Deployed release does not match the approved source. Deployment is not verified.');
}
if(require.main===module)verify({url:process.argv[2],revision:process.env.GITHUB_SHA,digest:process.env.EXPECTED_SOURCE_DIGEST}).then(()=>console.log('Deployed release verified')).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={verify};
