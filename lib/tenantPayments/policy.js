// Provider and booking state are independent. Unknown verification never grants access.
function validateSeller(account, binding, parentAccount) {
  if (account.id !== binding.account_id || account.parent_account?.id !== parentAccount ||
      account.metadata?.stemfra_site_id !== binding.site_id) throw Error('seller_binding_mismatch');
  return account;
}
function verificationState(account) {
  const profiles = ['individual', 'business'].map(kind => account.verification?.[kind]).filter(Boolean);
  const statuses = profiles.map(profile => profile?.status);
  if (!statuses.length || statuses.some(status => !['approved', 'pending', 'manual_review', 'not_started', 'rejected'].includes(status))) return 'verification_pending';
  if (statuses.includes('rejected')) return 'restricted';
  // Account verification alone is insufficient to enable charging. The checkout
  // capability must additionally be verified by a server-side provider operation.
  return statuses.every(status => status === 'approved') ? 'verified' : 'verification_pending';
}
function platformFee() { return 0; }
function assertPaid(payment, order) {
  if (payment.account_id !== order.account_id || payment.id !== order.payment_id ||
      !order.quote?.quoteId || payment.quote_id !== order.quote.quoteId ||
      payment.metadata?.stemfra_order_id !== order.id || payment.currency?.toUpperCase() !== order.currency ||
      payment.status !== 'paid' || payment.substatus !== 'succeeded' || payment.refunded_at || !payment.total || payment.total.currency?.toUpperCase() !== order.currency ||
      !/^\d+(?:\.\d{1,2})?$/.test(payment.total.amount) || Math.round(Number(payment.total.amount) * 100) !== order.total_cents) {
    throw Error('payment_not_verified');
  }
}
module.exports = { validateSeller, verificationState, platformFee, assertPaid };
