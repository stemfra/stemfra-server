const {snapshotPolicy,policyText}=require('./refundPolicy');
const crypto = require('node:crypto');
const {validateSeller,verificationState,assertPaid}=require('./policy');
const {quoteService}=require('./quote');
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
const fail=(message,status=409)=>Object.assign(Error(message),{status});
function validKey(key){return typeof key==='string'&&/^[a-f0-9]{64}$/.test(key);}
function collectionAvailable(cfg){return !!cfg&&process.env.WHOP_TENANT_CHECKOUT_ENABLED==='true';}
function allowedStatuses(cfg,siteId){return cfg.sandbox&&(cfg.sandboxSiteIds?.includes(siteId)||(process.env.WHOP_TENANT_PREVIEW_SITE_IDS||'').split(',').includes(siteId))?['live','previewing']:['live'];}
function returnUrl(value,site,id,cfg){
 const u=new URL(value);const allowed=(process.env.WHOP_TENANT_RETURN_ORIGINS||'').split(',').filter(Boolean);
 const hosts=[site.custom_domain,site.subdomain&&process.env.WHOP_TENANT_SITE_DOMAIN&&`${site.subdomain}.${process.env.WHOP_TENANT_SITE_DOMAIN}`].filter(Boolean);
 if(u.username||u.password||!['http:','https:'].includes(u.protocol)||(!cfg.sandbox&&(u.protocol!=='https:'||['localhost','127.0.0.1','[::1]'].includes(u.hostname)))||!(allowed.includes(u.origin)||(u.protocol==='https:'&&hosts.includes(u.hostname))))throw fail('Invalid checkout return destination.',400);
 u.searchParams.set('tenant_checkout',id);u.hash='';return u.href;
}
function createCheckout({db,cfg,bookings}){
 async function save(order,patch,guard){let q=db.from('tenant_payment_orders').update({...patch,updated_at:new Date().toISOString()}).eq('id',order.id).eq('sandbox',cfg.sandbox);if(guard)q=guard(q);const r=await q.select('*').maybeSingle();if(r.error)throw fail('Payment storage is temporarily unavailable.',503);return r.data;}
 async function load(id,key){if(!validKey(key)||typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id))throw fail('Checkout not found.',404);const r=await db.from('tenant_payment_orders').select('*').eq('id',id).eq('key_hash',digest(key)).eq('sandbox',cfg.sandbox).maybeSingle();if(r.error)throw fail('Payment storage is temporarily unavailable.',503);if(!r.data)throw fail('Checkout not found.',404);return r.data;}
 async function seller(siteId,requireEnabled=true){
  if(cfg.sandbox&&cfg.sandboxSiteIds?.length&&!cfg.sandboxSiteIds.includes(siteId))throw fail('Online payments are unavailable. Please pay at venue.');
  const r=await db.from('tenant_whop_accounts').select('*').eq('site_id',siteId).eq('sandbox',cfg.sandbox).maybeSingle();
  if(r.error||!r.data?.account_id)throw fail('Online payments are unavailable. Please pay at venue.');
  if(requireEnabled&&(!collectionAvailable(cfg)||!r.data.collection_enabled))throw fail('Online payments are unavailable. Please pay at venue.');
  const account=validateSeller(await cfg.client.accounts.retrieve({id:r.data.account_id}),r.data,cfg.parentAccount);
  if(verificationState(account)!=='verified'||account.capabilities?.accept_card_payments!=='active')throw fail('Business payment setup needs attention. Please pay at venue.');
  return {binding:r.data,account};
 }
 async function expireHolds(siteId){
  const rows=await db.from('tenant_payment_orders').select('*').eq('sandbox',cfg.sandbox).eq('site_id',siteId).eq('state','held').lt('expires_at',new Date().toISOString()).is('attempt',null).limit(100);
  if(rows.error)throw fail('Could not check appointment holds.',503);
  for(const row of rows.data||[])await status(row);
 }
 async function start(input){
  if(!validKey(input.key)||!/^[a-f0-9-]{36}$/i.test(input.id||''))throw fail('Invalid checkout request.',400);
  const prior=await db.from('tenant_payment_orders').select('id').eq('id',input.id).maybeSingle();if(prior.error)throw fail('Payment storage is temporarily unavailable.',503);if(prior.data)return load(input.id,input.key);
  const {binding}=await seller(input.siteId);await expireHolds(input.siteId);
  const {data:site,error}=await db.from('sites').select('id,status,subdomain,custom_domain,booking_config').eq('id',input.siteId).single();
  if(error||!allowedStatuses(cfg,input.siteId).includes(site.status))throw fail('This website is not accepting bookings.');
  const {data:service,error:se}=await db.from('site_services').select('id,site_id,name,price_cents,currency,kind,bookable,is_active').eq('id',input.serviceId).eq('site_id',site.id).single();
  if(se||!service||service.bookable!==true||service.is_active!==true||!Number.isSafeInteger(service.price_cents)||service.price_cents<100)throw fail('This service cannot be paid online.');
  if(!input.customer?.email||!input.customer.firstName)throw fail('Enter your name and email.',400);
  const isClass=service.kind==='class';
  if(isClass!==Boolean(input.classSessionId))throw fail('Choose a valid appointment or class session.',400);
  if(!isClass){
    const availability=await bookings.computeAvailability({...input,allowedStatuses:allowedStatuses(cfg,site.id)});
    if(!availability.ok||!availability.slots?.includes(input.time))throw fail('That time is unavailable. Choose another appointment.');
  } else {
    const ready=await db.rpc('class_checkout_ready');
    if(ready.error||ready.data!==true)throw fail('Online class payments are temporarily unavailable.',503);
    const session=await db.from('site_class_sessions').select('id,starts_at,status').eq('id',input.classSessionId).eq('site_id',site.id).eq('service_id',service.id).maybeSingle();
    if(session.error||!session.data||session.data.status!=='scheduled'||Date.parse(session.data.starts_at)<=Date.now())throw fail('That class is no longer available.');
  }
  const name=typeof service.name==='string'?service.name:service.name?.en;
  if(!name)throw fail('Service name is unavailable.');
  const refundPolicy=await require('./policyPage').currentPolicy(db,site);
  const row={quote:{refundPolicy},id:input.id,key_hash:digest(input.key),site_id:site.id,sandbox:cfg.sandbox,account_id:binding.account_id,service_id:service.id,service_name:name,price_cents:service.price_cents,currency:service.currency.toUpperCase(),return_url:returnUrl(input.returnUrl,site,input.id,cfg)};
  const inserted=await db.from('tenant_payment_orders').insert(row).select('*').single();
  if(inserted.error?.code==='23505')return load(input.id,input.key);if(inserted.error)throw fail('Could not prepare checkout.',503);
  // Explicitly pick booking inputs. Buyer-supplied internal flags cannot confirm or bypass a hold.
  const holdInput={siteId:site.id,customer:input.customer,notes:input.notes,pending:true,checkoutExpiresAt:inserted.data.expires_at,allowedStatuses:allowedStatuses(cfg,site.id)};
  const held=isClass
    ? await bookings.bookClassSession({...holdInput,sessionId:input.classSessionId,serviceId:service.id})
    : await bookings.placeBooking({...holdInput,teamMemberId:input.teamMemberId,serviceId:service.id,date:input.date,time:input.time});
  if(!held.ok){await save(row,{state:'failed'});throw fail(held.message,held.code);}
  const linked=await save(row,{booking_id:held.bookingId,state:'held'});
  if(!linked)throw fail('Could not save your appointment hold.',503);
  const booked=await db.from('site_bookings').select('metadata').eq('id',held.bookingId).eq('site_id',site.id).single();
  if(booked.error)throw fail('Could not save your booking policy.',503);
  const stamped=await db.from('site_bookings').update({metadata:{...(booked.data.metadata||{}),online_refund_policy:refundPolicy,online_payment_currency:row.currency}}).eq('id',held.bookingId).eq('site_id',site.id).eq('status','pending_payment');
  if(stamped.error)throw fail('Could not save your booking policy.',503);
  return linked;
 }
 async function assertHeld(order){
  const b=await db.from('site_bookings').select('status').eq('id',order.booking_id).eq('site_id',order.site_id).maybeSingle();
  if(b.error)throw fail('Could not check your appointment.',503);
  if(b.data?.status!=='pending_payment'){await save(order,{state:'expired'},r=>r.eq('state','held').is('attempt',null));throw fail('This appointment is no longer held. Start a new booking.');}
 }
 async function quote(order,address){
  await assertHeld(order);
  if(order.state!=='held'||order.attempt)throw fail('Check the existing payment before trying again.');
  if(Date.parse(order.expires_at)<=Date.now())throw fail('This appointment hold expired. Start a new booking.');
  const {account,binding}=await seller(order.site_id);
  const q=await quoteService({client:cfg.client,account,binding,parentAccount:cfg.parentAccount,service:{id:order.service_id,site_id:order.site_id,name:order.service_name,price_cents:order.price_cents,currency:order.currency},address});
  const saved=await save(order,{quote:{...q,address,refundPolicy:order.quote?.refundPolicy}},r=>r.eq('state','held').is('attempt',null));if(!saved)throw fail('Check the existing payment before trying again.');return q;
 }
 async function confirm(order,input){
  if(!/^ctok_[a-zA-Z0-9_-]{1,200}$/.test(input.token||''))throw fail('Enter complete card details.',400);
  await seller(order.site_id);await assertHeld(order);
  if(order.quote?.refundPolicy&&(input.policyAccepted!==true||input.policyVersion!==order.quote.refundPolicy.version))throw fail('Agree to the cancellation and refund policy before paying.',400);
  if(order.state!=='held'||order.attempt||order.quote?.quoteId!==input.quoteId)throw fail('Check the existing payment before trying again.');
  if(Date.parse(order.expires_at)<=Date.now()||Date.parse(order.quote.expiresAt)<=Date.now())throw fail('Your payment total expired. Review it again.');
  const token=await cfg.client.confirmationTokens.retrieve({id:input.token,account_id:order.account_id});
  if(!token.billing_details?.email)throw fail('Enter your billing email.',400);
  for(const field of ['line1','line2','city','state','postal_code','country'])if((token.billing_address?.[field]||'').trim()!==(order.quote.address[field]||'').trim())throw fail('Review your billing address again.');
  if(order.quote?.refundPolicy){
   const b=await db.from('site_bookings').select('metadata').eq('id',order.booking_id).eq('site_id',order.site_id).single();
   if(b.error)throw fail('Could not save policy acceptance.',503);
   const accepted=await db.from('site_bookings').update({metadata:{...(b.data.metadata||{}),online_refund_policy:order.quote.refundPolicy,refund_policy_accepted_at:new Date().toISOString()}}).eq('id',order.booking_id).eq('status','pending_payment').select('id').maybeSingle();
   if(accepted.error||!accepted.data)throw fail('Could not save policy acceptance.',503);
  }
  const attempt={id:crypto.randomUUID(),tokenHash:digest(input.token),quoteId:input.quoteId,...(order.quote?.refundPolicy?{policyVersion:order.quote.refundPolicy.version,policyAcceptedAt:new Date().toISOString()}: {})};
  const claimed=await save(order,{state:'processing',attempt},r=>r.eq('state','held').is('attempt',null).eq('quote->>quoteId',input.quoteId));if(!claimed)throw fail('Check the existing payment before trying again.');
  let payment;
  try{payment=await cfg.client.payments.create({account_id:order.account_id,confirmation_token:input.token,quote_id:input.quoteId,off_session:false,return_url:order.return_url,metadata:{stemfra_order_id:order.id,stemfra_site_id:order.site_id,stemfra_product:'appointment'}},{idempotencyKey:`stemfra-appointment-${order.id}-${attempt.id}`,maxRetries:0});}
  catch(e){if(e.statusCode===400&&e.body?.error?.code==='quote_expired'){await save(order,{state:'held',attempt:null,quote:order.quote?.refundPolicy?{refundPolicy:order.quote.refundPolicy}:null},r=>r.eq('state','processing').eq('attempt->>id',attempt.id).is('payment_id',null));throw fail('Your payment total expired. Review it again.');}throw fail('Payment is being checked. Do not submit another payment.',503);}
  const saved=await save(order,{payment_id:payment.id},r=>r.eq('attempt->>id',attempt.id));if(!saved)throw fail('Payment is being checked.',503);
  return {paymentId:payment.id,clientSecret:payment.client_secret};
 }
 async function status(order){
  // A signed event or provider list read can recover a lost charge response.
  // Never conclude 'unpaid' from an empty/unavailable list and never re-charge it.
  if(order.state==='processing'&&!order.payment_id&&order.attempt){
    const page=await cfg.client.payments.list({account_id:order.account_id,created_after:order.created_at,first:100});
    const matches=(page.data||[]).filter(p=>p.metadata?.stemfra_order_id===order.id&&p.quote_id===order.attempt.quoteId&&p.account_id===order.account_id);
    if(matches.length===1){order=await save(order,{payment_id:matches[0].id},r=>r.is('payment_id',null))||order;}
  }
  if(order.state==='paid'){const r=await bookings.finalizeBookingPayment({bookingId:order.booking_id});return {state:'paid',booking:r.booking};}
  if(!order.payment_id){
   if(order.state==='held'){try{await assertHeld(order);}catch(e){if(e.status===503)throw e;return {state:'expired'};}}
   if(order.state==='held'&&Date.parse(order.expires_at)<=Date.now()){
    const expired=await save(order,{state:'expired'},r=>r.eq('state','held').is('attempt',null));
    if(expired)await db.from('site_bookings').update({status:'canceled',payment_status:'failed'}).eq('id',order.booking_id).eq('status','pending_payment');
    return {state:expired?'expired':'processing'};
   }
   return {state:order.state};
  }
  const payment=await cfg.client.payments.retrieve({id:order.payment_id,account_id:order.account_id});
  if(payment.account_id!==order.account_id||payment.metadata?.stemfra_order_id!==order.id)throw fail('Payment needs review.',503);
  if(payment.status==='paid'){
   assertPaid(payment,{...order,total_cents:order.quote.totalCents});
   const r=await bookings.finalizeBookingPayment({bookingId:order.booking_id,amountCents:order.quote.totalCents});
   if(!r.ok){await save(order,{state:'review'});return {state:'review'};}
   await save(order,{state:'paid'});return {state:'paid',booking:r.booking};
  }
  if(['failed','canceled','blocked','uncollectible','price_too_low'].includes(payment.substatus)||['void','uncollectible'].includes(payment.status)){
   await save(order,{state:'failed'});await db.from('site_bookings').update({status:'canceled',payment_status:'failed'}).eq('id',order.booking_id).eq('status','pending_payment');return {state:'failed'};
  }
  const progress=await cfg.client.payments.retrieveStatus({id:order.payment_id});
  return {state:'processing',clientSecret:progress.status==='requires_action'?payment.client_secret:undefined};
 }
 function view(order){return {id:order.id,state:order.state,accountId:order.account_id,currency:order.currency,amountCents:order.price_cents,serviceName:order.service_name,refundPolicy:order.quote?.refundPolicy,refundPolicyText:order.quote?.refundPolicy?policyText(order.quote.refundPolicy):undefined,environment:cfg.sandbox?'sandbox':'production',expiresAt:order.expires_at,returnUrl:order.return_url};}
 return {start,load,quote,confirm,status,seller,view,expireHolds};
}
module.exports={createCheckout,digest,collectionAvailable,allowedStatuses,validKey};
