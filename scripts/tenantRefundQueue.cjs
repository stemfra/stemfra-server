// Operational recovery entry point. Normal daily processing runs in the tenant
// reconciler; --force is accepted only for explicit sandbox acceptance tests.
require('dotenv').config();
async function main(){
 const cfg=require('../lib/tenantPayments/config').config();
 if(!cfg?.refundQueueEnabled)throw Error('Refund queue is not enabled.');
 const db=require('../config/supabase'),queue=require('../lib/tenantPayments/refundQueue').createRefundQueue({db,cfg});
 if(process.argv.includes('--force')){
  if(!cfg.sandbox)throw Error('Forced runs require sandbox.');
  const rows=await db.from('tenant_refund_groups').select('sandbox,account_id,currency').eq('sandbox',true);
  if(rows.error)throw Error('Could not read sandbox refund schedule.');
  for(const group of rows.data||[])console.log(JSON.stringify(await queue.runGroup(group,{force:true})));
 }else{await queue.sweep();console.log('Due refund queues checked.');}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
