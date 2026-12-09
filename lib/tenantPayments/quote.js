const { validateSeller, verificationState } = require('./policy');

// Resolve service and merchant on the server before calling this adapter. It
// accepts no buyer-supplied amount, currency, product or merchant override.
function servicePurchase({ account, binding, parentAccount, service }) {
  validateSeller(account, binding, parentAccount);
  if (verificationState(account) !== 'verified' || account.capabilities?.accept_card_payments !== 'active') {
    throw Error('seller_not_ready');
  }
  if (service.site_id !== binding.site_id || !service.id || !service.name ||
      !Number.isSafeInteger(service.price_cents) || service.price_cents < 100 ||
      !['USD', 'CAD', 'GBP', 'KES'].includes(service.currency?.toUpperCase())) throw Error('service_not_payable');
  return {
    account_id: binding.account_id,
    plan: {
      currency: service.currency.toLowerCase(), plan_type: 'one_time', initial_price: service.price_cents / 100,
      product: { external_identifier: `stemfra:service:${binding.site_id}:${service.id}`, title: service.name },
      // Omit application_fee_amount entirely: Whop requires a positive value
      // when present, while Stemfra's agreed application fee is zero.
    },
  };
}

function minorUnits(money, currency) {
  const parts = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(money?.amount);
  if (!parts || money.currency?.toUpperCase() !== currency) throw Error('quote_mismatch');
  return Number(parts[1]) * 100 + Number((parts[2] || '').padEnd(2, '0'));
}

async function quoteService({ client, address, ...input }) {
  const purchase = servicePurchase(input);
  for (const field of ['line1', 'city', 'country']) {
    if (typeof address?.[field] !== 'string' || !address[field].trim() || address[field].length > 200) throw Error('invalid_billing_address');
  }
  if (!/^[A-Z]{2}$/.test(address.country)) throw Error('invalid_billing_address');
  const quote = await client.paymentQuotes.create({ ...purchase, address });
  const currency = input.service.currency.toUpperCase();
  if (quote.account_id !== purchase.account_id || quote.currency?.toUpperCase() !== currency ||
      quote.payment_id || quote.tax_status === 'unavailable' || !Number.isFinite(Date.parse(quote.expires_at)) ||
      Date.parse(quote.expires_at) <= Date.now() || minorUnits(quote.subtotal, currency) !== input.service.price_cents) throw Error('quote_mismatch');
  const totalCents = minorUnits(quote.total, currency);
  const taxCents = minorUnits(quote.tax_amount, currency);
  if (totalCents < 0 || taxCents < 0) throw Error('quote_mismatch');
  return { quoteId: quote.id, totalCents, taxCents, currency, expiresAt: quote.expires_at };
}
module.exports = { servicePurchase, quoteService, minorUnits };
