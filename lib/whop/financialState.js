const db=require('../../config/supabase'),core=require('./core');
const {EVENTS}=require('./paymentFinancialState');
async function refresh(cfg,paymentId,eventId,store=db) {
 const {payment,state}=await require('./paymentFinancialState').readPaymentFinancialState(cfg,paymentId);
 const charge=await store.from('billing_charges').select('id,site_id,provider,metadata').eq('provider','whop').eq('metadata->>whop_payment_id',payment.id).maybeSingle();
 if(charge.error)throw Error('financial_lookup_unavailable');
 if(!charge.data)throw Error('unbound_whop_payment');
 if(charge.data.metadata?.sandbox!==cfg.sandbox)throw Error('payment_environment_mismatch');
 const bound=await store.from('whop_checkout_intents').select('id').eq('site_id',charge.data.site_id).eq('membership_id',payment.membership_id).eq('sandbox',cfg.sandbox).eq('state','paid').maybeSingle();
 if(bound.error||!bound.data)throw Error('unbound_whop_payment');
 const recorded=await store.rpc('whop_record_financial_state',{p_charge:charge.data.id,p_event:eventId,p_state:state});
 if(recorded.error)throw Error('financial_record_unavailable');
 return {...state,paymentId:payment.id,manageUrl:core.safeUrl(charge.data.metadata.whop_manage_url,cfg.sandbox)|| (cfg.sandbox?core.PORTAL.replace('whop.com','sandbox.whop.com'):core.PORTAL)};
}
async function receive(cfg,event,deliveryId,store=db){
 if(!EVENTS.has(event.type))return null;
 const paymentId=await require('./paymentFinancialState').readFinancialEvent(cfg,event);
 const result=await refresh(cfg,paymentId,deliveryId,store);return {financial_state_recorded:true,payment_id:result.paymentId};
}
module.exports={refresh,receive,EVENTS};
