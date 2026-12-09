// Durable outbox lives beside the cancellation decision in booking metadata.
// Its stable decision UUID is also the queue approval key across every channel.
async function enqueueCancellationRefund({db,cfg,booking,queue,loadOrder}){
 const pending=booking.metadata?.automatic_cancellation_refund;
 if(!pending||pending.state==='queued'||pending.state==='settled')return pending||null;
 const engine=queue||require('./refundQueue').createRefundQueue({db,cfg});
 const order=await (loadOrder||require('./refunds').createTenantRefunds({db,cfg}).load)(booking.id);
 if(!order||order.site_id!==booking.site_id)throw Error('Cancellation payment binding unavailable.');
 const result=await engine.approve(order,undefined,pending.actor,pending.id,pending.targetCents);
 const next={...pending,state:result.settled?'settled':'queued',requestId:result.request?.id||null};
 const saved=await db.from('site_bookings').update({metadata:{...booking.metadata,automatic_cancellation_refund:next}}).eq('id',booking.id).eq('site_id',booking.site_id).eq('metadata',JSON.stringify(booking.metadata));
 if(saved.error)throw Error('Cancellation refund status could not be saved.');
 return next;
}
async function recoverCancellationRefunds({db,cfg}){
 if(process.env.CUSTOMER_AUTO_REFUNDS_ENABLED!=='true')return;
 const rows=await db.from('site_bookings').select('*').eq('status','canceled').eq('metadata->automatic_cancellation_refund->>state','pending').eq('metadata->automatic_cancellation_refund->>sandbox',String(cfg.sandbox)).limit(100);
 if(rows.error)throw Error('Cancellation refund recovery unavailable.');
 for(const booking of rows.data||[]){try{await enqueueCancellationRefund({db,cfg,booking});}catch{ /* Durable pending marker remains for next retry. */ }}
}
module.exports={enqueueCancellationRefund,recoverCancellationRefunds};
