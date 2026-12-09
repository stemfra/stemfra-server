// Invoke the real handlers with isolated storage/identity doubles. No mail or payments.
const {test}=require('node:test'),assert=require('node:assert/strict');
const {issue}=require('../lib/bookingManagementToken');
function stub(path,exports){require.cache[require.resolve(path)]={id:require.resolve(path),filename:require.resolve(path),loaded:true,exports};}
let calls=0,lookup=true;
const booking={id:'b',site_id:'s',customer_id:'c',status:'confirmed',starts_at:'2030-01-01T10:00:00Z',site:{time_zone:'America/Toronto'},service:{name:{en:'Haircut'}}};
const db={from(table){let filters=[];return {select(){return this},eq(k,v){filters.push([k,v]);return this},async single(){const row=table==='site_bookings'?booking:{id:'c',site_id:'s',email:'customer@example.com'};return {data:lookup&&filters.every(([k,v])=>row[k]===v)?row:null}}}}};
stub('../controllers/bookingController',{});stub('../config/supabase',db);stub('../controllers/siteMembersController',{cancelBookingCore:async input=>{calls++;assert.equal(input.member.email,'customer@example.com');assert.equal(input.bookingId,'b');return {ok:true,refund:{targetRefundCents:3000}};}});
process.env.BOOKING_MANAGE_TOKEN_SECRET='isolated-test-secret-at-least-32-characters';
const router=require('../routes/bookingManagement');
const handler=router.stack.find(layer=>layer.route?.path==='/:action').route.stack[0].handle;
async function invoke(action,body){let status=200,result;await handler({params:{action},body},{status(value){status=value;return this},json(value){result=value;return this}});return {status,result};}
test('status and preview do not mutate; cancellation needs explicit confirmation',async()=>{
 calls=0;const token=issue(booking);
 const status=await invoke('status',{token});assert.equal(status.result.booking.timeZone,'America/Toronto');assert.equal(calls,0);
 assert.equal((await invoke('cancel',{token})).status,400);assert.equal(calls,0);
 assert.equal((await invoke('preview',{token})).status,200);assert.equal(calls,1);
 assert.equal((await invoke('cancel',{token,confirm:true,expectedRefundCents:3000})).status,200);assert.equal(calls,2);
});
test('tampered, expired and cross-tenant links cannot reach cancellation',async()=>{
 calls=0;const token=issue(booking);
 assert.equal((await invoke('cancel',{token:token+'x',confirm:true})).status,401);
 assert.equal((await invoke('cancel',{token:issue({...booking,site_id:'other'}),confirm:true})).status,404);
 assert.equal((await invoke('cancel',{token:issue({...booking,customer_id:'other'}),confirm:true})).status,404);
 assert.equal((await invoke('cancel',{token:issue({...booking,starts_at:'2020-01-01'}),confirm:true})).status,401);assert.equal(calls,0);
});
test('email link scanning has no GET mutation handler',()=>{
 assert.ok(router.stack.filter(layer=>layer.route).every(layer=>!layer.route.methods.get));
});

test('rescheduling requires explicit confirmation before reaching the save core',async()=>{
 const token=issue(booking);assert.equal((await invoke('reschedule',{token,date:'2030-01-03',time:'11:00'})).status,400);
});
