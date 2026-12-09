const crypto = require('node:crypto');
const fail = (message, status) => Object.assign(Error(message), { status });

function createCodeSender({ db, table, save, mail, resumeUrl, setupName, canUseExistingLogin = () => false }) {
  async function sendCode(p, key, preferLogin = false) {
    if (!p.snapshot?.paid) throw fail('Payment is still being confirmed.', 409);
    const email = p.snapshot.customer_email.toLowerCase();
    const resume = resumeUrl(p);
    // Claim the resend interval in the database, across tabs and API processes.
    const cutoff = new Date(Date.now() - 60000).toISOString();
    const claimed = await db.from(table).update({ otp_sent_at: new Date().toISOString() })
      .eq('id', p.id).or(`otp_sent_at.is.null,otp_sent_at.lt.${cutoff}`).select('id').maybeSingle();
    if (claimed.error) throw claimed.error;
    if (!claimed.data) throw fail('Please wait a minute before requesting another code.', 429);
    let authId = p.auth_user_id, isNew = p.new_account;
    if (!authId) {
      const created = await db.auth.admin.createUser({ email, password: crypto.randomBytes(48).toString('base64url'),
        email_confirm: false, user_metadata: { full_name: p.snapshot.customer_name || null } });
      if (created.error && !/already|registered|exists/i.test(created.error.message)) throw created.error;
      if (created.data?.user) { authId = created.data.user.id; isNew = true; await save(p.id, { auth_user_id: authId, new_account: true }); }
    }
    const link = await db.auth.admin.generateLink({ type: 'magiclink', email });
    if (link.error || !link.data?.properties?.email_otp) throw fail('Could not send a verification code.', 503);
    if (authId && authId !== link.data.user.id) throw fail('Account verification mismatch.', 409);
    await save(p.id, { auth_user_id: link.data.user.id, new_account: isNew });
    if (preferLogin && canUseExistingLogin(p) && !isNew && link.data.user.email_confirmed_at) return { existingLogin: true };
    resume.hash = new URLSearchParams({ purchase: p.id, key }).toString();
    const sent = await mail({ to: email, subject: 'Verify your Stemfra account',
      text: `Your Stemfra verification code is ${link.data.properties.email_otp}.\n\nEnter it to finish setting up your ${setupName}.\nResume setup: ${resume.href}\n\nIf you did not request this code, you can ignore this email.` });
    if (!sent) throw fail('Could not send a verification code. Please try again.', 503);
    return { email, newAccount: p.state !== 'complete' && isNew };
  }
  return sendCode;
}

module.exports = { createCodeSender };
