const crypto = require('node:crypto');
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const fail = (message, status = 400) => Object.assign(Error(message), { status });

function createPurchaseCard({ db, table, product, label, assertCustom, cardReturnUrl, save }) {
  const quoteProof = (p, cfg, id) => crypto.createHmac('sha256', cfg.secret).update(`${p.id}:${id}`).digest('hex');
  function assertUsdCheckout(p) {
    if (p.currency !== 'USD') throw fail(`This checkout is no longer available. Start a new ${label} checkout in USD.`, 409);
  }
  async function quoteCard(p, cfg, input) {
    assertUsdCheckout(p);
    assertCustom(p, cfg);
    if (p.state !== 'pending' || p.selection.cardAttempt) throw fail('Check the existing payment before trying again.', 409);
    const address = {};
    for (const field of ['line1', 'line2', 'city', 'state', 'postal_code', 'country']) {
      if (typeof input?.[field] !== 'string' || input[field].length > 200) throw fail('Enter a valid billing address.');
      address[field] = input[field].trim();
    }
    if (!address.line1 || !address.city || !/^[A-Z]{2}$/.test(address.country)) throw fail('Enter a valid billing address.');
    require('./managedWebsiteCatalogue').assertAvailable(address.country, address.state);
    const quote = await cfg.client.paymentQuotes.create({ account_id: cfg.account, address,
      line_items: [{ plan_id: p.plan_id, quantity: 1 }] });
    return { id: quote.id, proof: quoteProof(p, cfg, quote.id), total: quote.total, tax: quote.tax_amount };
  }
  async function confirmCard(p, cfg, { token, quoteId, proof }) {
    assertCustom(p, cfg);
    if (typeof token !== 'string' || !/^ctok_[a-zA-Z0-9_-]{1,200}$/.test(token) ||
        typeof quoteId !== 'string' || !/^pq_[a-zA-Z0-9_-]{1,200}$/.test(quoteId) ||
        proof !== quoteProof(p, cfg, quoteId)) throw fail('Review the payment total and try again.');
    const returnUrl = cardReturnUrl(cfg, p.id, p.selection);
    const tokenHash = digest(token);
    const existing = p.selection.cardAttempt;
    if (!existing) assertUsdCheckout(p);
    if (p.state !== 'pending' || (existing && (existing.tokenHash !== tokenHash || existing.quoteId !== quoteId)))
      throw fail('Check the existing payment before trying again.', 409);
    let selection = p.selection;
    if (!existing) {
      const confirmation = await cfg.client.confirmationTokens.retrieve({ id: token, account_id: cfg.account });
      const address = confirmation.billing_address;
      if (!confirmation.billing_details?.email || !address?.line1 || !address?.country) throw fail('Enter your email and billing address.');
      require('./managedWebsiteCatalogue').assertAvailable(address.country, address.state);
      selection = { ...selection, cardAttempt: { tokenHash, quoteId, attemptId: crypto.randomUUID() } };
      const claim = await db.from(table).update({ selection }).eq('id', p.id)
        .eq('state', 'pending').is('selection->cardAttempt', null).select('id').maybeSingle();
      if (claim.error) throw claim.error;
      if (!claim.data) throw fail('Check the existing payment before trying again.', 409);
    }
    let payment;
    try { payment = await cfg.client.payments.create({ account_id: cfg.account, confirmation_token: token,
      quote_id: quoteId, off_session: false, return_url: returnUrl,
      metadata: { stemfra_order_id: p.id, stemfra_product: product,
        ...(p.selection.starterId ? { stemfra_template_id: p.selection.starterId } : {}),
        ...(p.selection.vertical ? { stemfra_business_type: p.selection.vertical } : {}) },
    }, { idempotencyKey: `stemfra-${product}-card-${p.id}${selection.cardAttempt.attemptId ? `-${selection.cardAttempt.attemptId}` : ''}` }); }
    catch (error) {
      // Only an explicit provider rejection proves no payment was created.
      // Network errors and unknown outcomes must retain the attempt fence.
      if (error.statusCode === 400 && error.body?.error?.code === 'quote_expired') {
        const { cardAttempt, ...rest } = selection;
        const reset = await db.from(table).update({ selection: { ...rest, lastCardFailure: { code: 'quote_expired' } } })
          .eq('id', p.id).eq('state', 'pending')
          .eq('selection->cardAttempt->>tokenHash', tokenHash).is('selection->cardAttempt->>paymentId', null)
          .select('id').maybeSingle();
        if (reset.error || !reset.data) throw fail('Check the existing payment before trying again.', 409);
        throw Object.assign(fail('Your payment total expired. Review it again before paying.', 409), { code: 'quote_expired' });
      }
      throw error;
    }
    await save(p.id, { selection: { ...selection, cardAttempt: { ...selection.cardAttempt, paymentId: payment.id } } });
    return { paymentId: payment.id, clientSecret: payment.client_secret };
  }
  return { quoteCard, confirmCard };
}

module.exports = { createPurchaseCard };
