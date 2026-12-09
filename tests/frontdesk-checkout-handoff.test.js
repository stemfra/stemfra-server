const {test}=require('node:test'),assert=require('node:assert/strict');
function stub(path,exports){const id=require.resolve(path);require.cache[id]={id,filename:id,loaded:true,exports};}
let kind='appointment',placed=0,enrolled=0;
const service={id:'service',name:'Haircut',price_cents:4000,bookable:true,is_active:true};
const db={rpc:async()=>({data:true}),from(table){const q={select(){return q},update(){return q},eq(){return q},order(){return q},then(resolve){return Promise.resolve({data:table==='site_services'?[{...service,kind}]:table==='site_team_members'?[{id:'staff',name:'Peter',is_active:true}]:[]}).then(resolve)}};return q;}};
stub('../config/supabase',db);
stub('../controllers/sitePaymentsController',{});stub('../lib/paymentCredentials',{});
stub('../lib/tenantPayments/config',{config:()=>({sandbox:true})});
stub('../lib/tenantPayments/checkout',{collectionAvailable:()=>true,createCheckout:()=>({seller:async()=>({})})});
stub('../controllers/bookingController',{computeAvailability:async()=>({ok:true,slots:['09:00']}),placeBooking:async()=>{placed++;return{ok:true,booking:{id:'b',date:'Monday',time:'9 AM'}}},listClassSessions:async()=>({ok:true,sessions:[{id:'session',date:'2035-01-08',time:'09:00',spotsLeft:1,label:'Monday at 9 AM'}]}),bookClassSession:async()=>{enrolled++;return{ok:true,booking:{id:'c',date:'Monday',time:'9 AM'}}}});
const {runBookingTool}=require('../lib/frontdeskBooking');
const base={site:{id:'site',booking_config:{pay_at_venue:'always'},time_zone:'UTC'},zone:'UTC',userMessage:'Yes',booking:{intent:'book',service:'Haircut',barber:'Peter',date:'2035-01-08',time:'09:00',confirm:true,customer:{name:'UI Review',email:'eenglishwithpeter@gmail.com',phone:'2125550123'}}};
test('paid appointment offers choices without booking and retains details',async()=>{
 const r=await runBookingTool(base);assert.equal(placed,0);assert.deepEqual(r.card.actions.map(a=>a.label),['Pay at venue','Pay online now']);
 const s=r.card.actions[1].checkout;assert.equal(s.siteId,'site');assert.equal(s.teamMemberId,'staff');assert.equal(s.customer.email,base.booking.customer.email);assert.equal(s.customer.name,'UI Review');assert.equal(s.kind,'appointment');
});
test('class handoff keeps canonical session without enrolling',async()=>{
 kind='class';const r=await runBookingTool(base);assert.equal(enrolled,0);const s=r.card.actions[1].checkout;assert.equal(s.kind,'class');assert.equal(s.sessionId,'session');assert.equal(s.customer.name,'UI Review');
});
test('prepayment-required business cannot silently accept pay at venue',async()=>{
 kind='appointment';const r=await runBookingTool({...base,site:{...base.site,booking_config:{pay_at_venue:'never'}},userMessage:'Pay at venue and confirm my booking.'});assert.equal(placed,0);assert.deepEqual(r.card.actions.map(a=>a.label),['Pay online now']);
});

test('venue action completes appointment and class without an online checkout',async()=>{
 kind='appointment';const a=await runBookingTool({...base,userMessage:'Pay at venue and confirm my booking.'});assert.equal(a.card.kind,'booking_done');assert.equal(placed,1);
 kind='class';const c=await runBookingTool({...base,userMessage:'Pay at venue and confirm my booking.'});assert.equal(c.card.kind,'booking_done');assert.equal(enrolled,1);
});
