// Provider readback also runs when a buyer closes the browser before returning.
// Unknown charge outcomes keep the slot protected until reconciliation succeeds.
async function sweep({db,cfg,bookings}){
 await require('./webhook').drain(db,cfg);
 const {createCheckout}=require('./checkout');const engine=createCheckout({db,cfg,bookings});
 const rows=await db.from('tenant_payment_orders').select('*').eq('sandbox',cfg.sandbox).in('state',['held','processing']).order('updated_at',{ascending:true}).limit(50);
 if(rows.error)throw Error('tenant_reconciliation_storage_unavailable');
 for(const order of rows.data||[]){if(order.state==='held'&&Date.parse(order.expires_at)>Date.now())continue;try{await engine.status(order);}catch{console.error('[tenant-payments] Reconciliation pending for order',order.id);}}
 // A browser can close after the refund was accepted but before readback.
 // Recover that outcome through provider reads only, never another refund POST.
 const refunds=await db.from('tenant_payment_orders').select('*').eq('sandbox',cfg.sandbox).eq('state','paid').eq('attempt->refund->>status','processing').order('updated_at',{ascending:true}).limit(50);
 if(refunds.error)throw Error('tenant_refund_reconciliation_storage_unavailable');
 const financial=require('./refunds').createTenantRefunds({db,cfg});
 for(const order of refunds.data||[]){try{await financial.refresh(order);}catch{console.error('[tenant-payments] Refund reconciliation pending for order',order.id);}}
 if(cfg.refundQueueEnabled)await require('./refundQueue').createRefundQueue({db,cfg}).sweep();
}
function start(){
 if(process.env.WHOP_TENANT_RECONCILER_ENABLED!=='true')return;
 let running=false;const run=async()=>{if(running)return;running=true;try{const cfg=require('./config').config();if(cfg)await sweep({db:require('../../config/supabase'),cfg,bookings:require('../../controllers/bookingController')});}catch{console.error('[tenant-payments] Reconciliation temporarily unavailable.');}finally{running=false;}};
 const timer=setInterval(run,60000);timer.unref();return timer;
}
module.exports={start,sweep};
