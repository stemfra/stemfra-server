// Dedicated local worker, with all unrelated API background jobs left off.
require('dotenv').config({quiet:true});
const worker=require('../lib/whop/websitePlanChanges');
if(process.env.WHOP_WEBSITE_PLAN_CHANGES_ENABLED!=='true')throw Error('Set WHOP_WEBSITE_PLAN_CHANGES_ENABLED.');
worker.runtime(); // Validate provider mode and production gate before polling.
let running=false;
async function tick(){if(running)return;running=true;try{await worker.drain();}catch{console.error('[website-plan-changes] Check pending changes.');}finally{running=false;}}
void tick();const timer=setInterval(()=>void tick(),60000);
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{clearInterval(timer);process.exit(0);});
