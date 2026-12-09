// Shared provider readback used by Stemfra billing and connected businesses.
// Record/tenant ownership is checked by each caller before it saves this state.
const {iso}=require('./core');
const EVENTS=new Set(['refund.created','refund.updated','dispute.created','dispute.updated','dispute_alert.created','resolution_center_case.created','resolution_center_case.updated']);
async function readPaymentFinancialState(cfg,paymentId){
 const payment=await cfg.client.payments.retrieve({id:paymentId});
 if(payment.id!==paymentId)throw Error('payment_id_mismatch');
 if(payment.account_id!==cfg.account)throw Error('wrong_whop_account');
 return {payment,state:{status:payment.status,substatus:payment.substatus,updated_at:iso(payment.updated_at),
  refunded_amount:payment.refunded_amount?{amount:payment.refunded_amount.amount,currency:payment.refunded_amount.currency}:null,
  refund_review:!!payment.refunded_at||/refund|dispute|resolution/.test(payment.substatus||'')}};
}
async function readFinancialEvent(cfg,event){
 const kind=event.type.split('.')[0];
 const resource=await cfg.client[kind==='refund'?'refunds':kind==='dispute'?'disputes':kind==='resolution_center_case'?'resolutionCenterCases':'disputeAlerts'].retrieve({id:event.data.id});
 if((resource.account_id||resource.account?.id)!==cfg.account)throw Error('wrong_whop_account');
 const paymentId=resource.payment_id||resource.payment?.id;if(!paymentId)throw Error('unbound_whop_payment');return paymentId;
}
module.exports={readPaymentFinancialState,readFinancialEvent,EVENTS};
