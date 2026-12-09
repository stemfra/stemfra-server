// Provider environment is explicit and independent of the Node build mode.
function sandboxMode(env = process.env) {
  if (!['true', 'false'].includes(env.WHOP_SANDBOX)) throw Error('Set WHOP_SANDBOX to true or false.');
  return env.WHOP_SANDBOX === 'true';
}
module.exports = { sandboxMode };
