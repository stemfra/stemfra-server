const { randomBytes, createHash } = require('node:crypto');
const digest = value => createHash('sha256').update(value).digest('hex');
const fail = (message, status) => Object.assign(Error(message), { status });

async function claimAddress(db, listing) {
  if (listing.site_id || listing.source_label !== 'Google Business Profile' || !listing.source_url) {
    throw fail('This listing is unavailable to claim.', 409);
  }
  const lead = await db.from('leads').select('email').eq('id', listing.id).eq('source_detail', listing.source_url).maybeSingle();
  if (lead.error) throw lead.error;
  const email = lead.data?.email?.trim().toLowerCase();
  if (!email || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) throw fail('This business has no email address on record.', 409);
  return email;
}

async function businessEmail(db, siteId, userId, code, mail) {
  const purchase = await db.from('marketplace_purchases').select('id,listing_id').eq('site_id', siteId)
    .eq('auth_user_id', userId).eq('state', 'complete').maybeSingle();
  if (purchase.error) throw purchase.error;
  if (!purchase.data?.listing_id) throw fail('This listing is unavailable to verify.', 409);
  const listing = await db.from('marketplace_listings').select('id,name,site_id,source_label,source_url').eq('id', purchase.data.listing_id)
    .eq('source_label', 'Google Business Profile').eq('claimed', false).eq('source_approved', true)
    .eq('owner_visible', true).eq('status', 'published').maybeSingle();
  if (listing.error) throw listing.error;
  if (!listing.data?.source_url) throw fail('This listing is unavailable to verify.', 409);
  const email = await claimAddress(db, listing.data);
  const id = purchase.data.id;
  if (code === undefined) {
    const token = randomBytes(16).toString('hex');
    const now = Date.now();
    const saved = await db.from('marketplace_purchases').update({ claim_code_hash: digest(token), claim_code_email: email,
      claim_code_sent_at: new Date(now).toISOString(), claim_code_expires_at: new Date(now + 900000).toISOString() })
      .eq('id', id).or(`claim_code_sent_at.is.null,claim_code_sent_at.lt.${new Date(now - 60000).toISOString()}`).select('id').maybeSingle();
    if (saved.error) throw saved.error;
    if (!saved.data) throw fail('Please wait a minute before requesting another code.', 429);
    if (!await mail({ to: email, subject: 'Verify your business on Stemfra', text:
      `Enter this code in your Stemfra dashboard to claim ${listing.data.name}:\n\n${token}\n\nThe code expires in 15 minutes. If you did not request this, you can ignore this email.` })) throw fail('Email could not be sent. Please try again.', 503);
    return { sent: true };
  }
  if (typeof code !== 'string' || !/^[a-f0-9]{32}$/.test(code)) throw fail('Enter the verification code from your business email.', 400);
  const saved = await db.from('marketplace_purchases').update({ verified_business_email: email, claim_code_hash: null, claim_code_expires_at: null })
    .eq('id', id).eq('claim_code_email', email).eq('claim_code_hash', digest(code))
    .gt('claim_code_expires_at', new Date().toISOString()).select('id').maybeSingle();
  if (saved.error) throw saved.error;
  if (!saved.data) throw fail('The code is incorrect or expired.', 400);
  const attached = await db.rpc('attach_published_marketplace_claim', { p_site: siteId });
  if (attached.error) throw attached.error;
  return { marketplaceClaim: attached.data };
}
module.exports = { businessEmail, claimAddress };
