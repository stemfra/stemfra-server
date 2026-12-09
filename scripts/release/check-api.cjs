// Read-only compatibility check for independently deployed repositories.
const {setTimeout:delay}=require('node:timers/promises');
async function check({origin=process.env.VITE_SERVER_URL,attempts=30,interval=10000}={}){
 const url=new URL('/health',origin);if(url.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(url.hostname))throw Error('Invalid API verification origin');
 for(let n=0;n<attempts;n++){
  try{const response=await fetch(url,{signal:AbortSignal.timeout(10000),headers:{'cache-control':'no-cache'}});const body=await response.json();if(response.ok&&body.release?.contract==='booking-checkout-v1')return;}catch{/* API may still be rolling out. */}
  if(n+1<attempts)await delay(interval);
 }
 throw Error('Deploy the compatible API release before publishing frontend artifacts. No customer operation was submitted.');
}
if(require.main===module)check().then(()=>console.log('Required API contract verified')).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={check};
