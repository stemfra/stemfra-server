const {EVENTS}=require('../whop/paymentFinancialState');
const inbox=require('../whop/webhookInbox');
function queueConfig(cfg){return {account:`tenant:${cfg.parentAccount}`,sandbox:cfg.sandbox};}
async function processEvent(db,cfg,event){
 const financial=EVENTS.has(event.type);
 if(!financial&&!['payment.succeeded','payment.failed','payment.updated'].includes(event.type))return {ignored:true};
 let paymentId=event.data.id,resourceAccount;
 if(financial){const kind=event.type.split('.')[0];const resource=await cfg.client[kind==='refund'?'refunds':kind==='dispute'?'disputes':kind==='resolution_center_case'?'resolutionCenterCases':'disputeAlerts'].retrieve({id:event.data.id});paymentId=resource.payment_id||resource.payment?.id;resourceAccount=resource.account_id||resource.account?.id;if(!paymentId)throw Error('unbound_whop_payment');}
 const payment=await cfg.client.payments.retrieve({id:paymentId});
 const found=await db.from('tenant_payment_orders').select('*').eq('id',payment.metadata?.stemfra_order_id||'00000000-0000-0000-0000-000000000000').eq('sandbox',cfg.sandbox).maybeSingle();
 if(found.error)throw Error('payment_lookup_unavailable');let order=found.data;
 if(!order||payment.account_id!==order.account_id||resourceAccount&&resourceAccount!==order.account_id||payment.quote_id!==order.quote?.quoteId||order.payment_id&&order.payment_id!==payment.id)throw Error('payment_order_mismatch');
 if(!order.payment_id){
  if(order.state!=='processing'||order.attempt?.quoteId!==payment.quote_id)throw Error('unbound_whop_payment');
  const bound=await db.from('tenant_payment_orders').update({payment_id:payment.id}).eq('id',order.id).eq('sandbox',cfg.sandbox).eq('state','processing').eq('attempt->>id',order.attempt.id).is('payment_id',null).select('*').maybeSingle();
  if(bound.error||!bound.data)throw Error('payment_binding_pending');order=bound.data;
 }
 if(financial)return require('./refunds').createTenantRefunds({db,cfg}).refresh(order);
 return require('./checkout').createCheckout({db,cfg,bookings:require('../../controllers/bookingController')}).status(order);
}
async function enqueue(db,cfg,event,id){return inbox.enqueue(db,queueConfig(cfg),event,id);}
async function drain(db,cfg){return inbox.drain(db,queueConfig(cfg),(_queue,event)=>processEvent(db,cfg,event));}
module.exports={processEvent,enqueue,drain,queueConfig};
