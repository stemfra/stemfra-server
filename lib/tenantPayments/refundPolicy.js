const crypto = require('node:crypto');
const PRESETS = Object.freeze({
  moderate: Object.freeze({mode:'moderate',hours:24,lateRefundPercent:75,noShowRefundPercent:50}),
  strict: Object.freeze({mode:'strict',hours:24,lateRefundPercent:50,noShowRefundPercent:0}),
});
const DEFAULT_POLICY = PRESETS.moderate;
const REFUND_TIMING_TEXT = 'Refunds are not instant. We aim to issue eligible refunds within 3 business days of your request. Payment settlement may delay processing; contact us if your refund has not been issued within that time. Refunds return to the original payment method, and your bank may take additional time to show the credit.';
function validatePolicy(value) {
  const invalid=()=>Object.assign(Error('Choose Moderate or Strict.'),{status:400});
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw invalid();
  // Validate stored values, including historical snapshots. Never reprice an
  // agreed booking using a preset that may change in a later release.
  if(value.mode !== undefined&&!Object.hasOwn(PRESETS,value.mode))throw invalid();
  if(value.mode&&value.hours===undefined)return {...PRESETS[value.mode]};
  const {hours,lateRefundPercent,noShowRefundPercent}=value;
  if(!Number.isInteger(hours)||hours<1||hours>720||![lateRefundPercent,noShowRefundPercent].every(n=>Number.isInteger(n)&&n>=0&&n<=100))throw invalid();
  return {...(value.mode?{mode:value.mode}:{}),hours,lateRefundPercent,noShowRefundPercent};
}
function snapshotPolicy(value) {
  const policy = validatePolicy(value || DEFAULT_POLICY);
  return {...policy, version:crypto.createHash('sha256').update(JSON.stringify(policy)).digest('hex')};
}
function policyText(policy) {
  const p=validatePolicy(policy);
  if(typeof policy.text==='string'&&policy.text.trim())return policy.text;
  return `Cancel at least ${p.hours} hours before your appointment for a full refund. If you cancel with less notice, we retain ${100-p.lateRefundPercent}% of the payment as a cancellation fee and refund ${p.lateRefundPercent}%. If you miss your appointment without cancelling, we retain ${100-p.noShowRefundPercent}% as a no-show fee and refund ${p.noShowRefundPercent}%. If we cancel your appointment, you receive a full refund. We may waive cancellation or no-show fees. ${REFUND_TIMING_TEXT}`;
}
function calculateRefund({policy,startsAt,at,amountCents,kind,waive=false,refundedCents=0,deadlineStartsAt}) {
  const p=validatePolicy(policy), start=Date.parse(startsAt), now=Date.parse(at);
  if (!Number.isFinite(start)||!Number.isFinite(now)||!Number.isSafeInteger(amountCents)||amountCents<0||!Number.isSafeInteger(refundedCents)||refundedCents<0||refundedCents>amountCents) throw Object.assign(Error('This booking needs a payment review.'),{status:409});
  if (!['customer_cancel','business_cancel','no_show'].includes(kind)) throw Object.assign(Error('Choose a cancellation reason.'),{status:400});
  if (kind==='no_show'&&now<start) throw Object.assign(Error('An appointment cannot be marked as a no-show before it starts.'),{status:400});
  if (kind==='customer_cancel'&&now>=start) throw Object.assign(Error('For a missed appointment, choose no-show.'),{status:400});
  const deadline=deadlineStartsAt?Date.parse(deadlineStartsAt):start;
  if(!Number.isFinite(deadline))throw Object.assign(Error('Invalid cancellation deadline.'),{status:409});
  const timely=Math.min(start,deadline)-now>=p.hours*3600000;
  const refundPercent=waive||kind==='business_cancel'?100:kind==='no_show'?p.noShowRefundPercent:timely?100:p.lateRefundPercent;
  const targetRefundCents=Math.round(amountCents*refundPercent/100);
  return {refundPercent,targetRefundCents,refundDueCents:Math.max(0,targetRefundCents-refundedCents),retainedCents:Math.max(0,amountCents-Math.max(targetRefundCents,refundedCents)),timely};
}
module.exports={REFUND_TIMING_TEXT,PRESETS,DEFAULT_POLICY,validatePolicy,snapshotPolicy,policyText,calculateRefund};
