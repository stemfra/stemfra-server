const {test}=require('node:test'),assert=require('node:assert/strict');
const {issue,verify}=require('../lib/bookingManagementToken');
const {calculateRefund,PRESETS}=require('../lib/tenantPayments/refundPolicy');
const env={BOOKING_MANAGE_TOKEN_SECRET:'test-only-secret-with-at-least-32-characters'};
const booking={id:'booking-a',site_id:'site-a',customer_id:'customer-a',starts_at:'2026-12-15T14:00:00Z'};
test('management token is scoped to booking, tenant and customer without email',()=>{
 const token=issue(booking,env),data=verify(token,env,Date.parse('2026-12-09'));
 assert.equal(data.id,booking.id);assert.equal(data.site,booking.site_id);assert.equal(data.customer,booking.customer_id);assert.equal(data.email,undefined);
 assert.throws(()=>verify(token+'x',env,0));assert.throws(()=>verify(token,{BOOKING_MANAGE_TOKEN_SECRET:'different-test-secret-with-at-least-32-characters'},0));
 assert.throws(()=>verify(token,env,Date.parse('2026-12-17')));assert.throws(()=>issue(booking,{}));
 const [payload,sig]=token.split('.');const modified=Buffer.from(JSON.stringify({...data,site:'other-site'})).toString('base64url');assert.throws(()=>verify(modified+'.'+sig,env,0));
});
test('moving an appointment cannot reopen the free-cancellation window',()=>{
 const decision=calculateRefund({policy:PRESETS.strict,startsAt:'2026-12-20T14:00:00Z',deadlineStartsAt:'2026-12-10T14:00:00Z',at:'2026-12-10T12:00:00Z',amountCents:4000,kind:'customer_cancel'});
 assert.equal(decision.timely,false);assert.equal(decision.targetRefundCents,2000);
 // Cancellation remains possible after the original appointment time if rescheduled.
 assert.equal(calculateRefund({policy:PRESETS.moderate,startsAt:'2026-12-20T14:00:00Z',deadlineStartsAt:'2026-12-10T14:00:00Z',at:'2026-12-11T12:00:00Z',amountCents:4000,kind:'customer_cancel'}).targetRefundCents,3000);
});
