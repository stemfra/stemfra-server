const {readPaymentFinancialState}=require('../whop/paymentFinancialState');
const {validateSeller}=require('./policy');
const {minorUnits}=require('./quote');
// Reuse the billing provider readback exactly. Appointment ownership and
// financial totals use the tenant order rather than a Stemfra subscription.
async function readTenantFinancialState({cfg,order,binding}){
 if(order.sandbox!==cfg.sandbox||binding.sandbox!==cfg.sandbox||order.account_id!==binding.account_id||order.site_id!==binding.site_id)throw Error('payment_environment_or_tenant_mismatch');
 const account=validateSeller(await cfg.client.accounts.retrieve({id:order.account_id}),binding,cfg.parentAccount);
 const {payment,state}=await readPaymentFinancialState({client:cfg.client,account:order.account_id},order.payment_id);
 if(payment.metadata?.stemfra_order_id!==order.id||payment.quote_id!==order.quote?.quoteId||payment.currency?.toUpperCase()!==order.currency||minorUnits(payment.total,order.currency)!==order.quote.totalCents)throw Error('payment_order_mismatch');
 const refundedCents=state.refunded_amount?minorUnits(state.refunded_amount,order.currency):0;
 if(refundedCents<0||refundedCents>order.quote.totalCents)throw Error('refund_amount_mismatch');
 return {account,payment,state,refundedCents};
}
module.exports={readTenantFinancialState};
