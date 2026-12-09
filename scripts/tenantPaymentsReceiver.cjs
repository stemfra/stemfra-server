// Isolated sandbox delivery tooling. Never import the full operational API here.
const express = require('express');

function createReceiver({ router = require('../routes/tenantPaymentWebhook') } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'tenant-payment-receiver' }));
  app.use('/api/tenant-payments/webhook', express.raw({ type: '*/*', limit: '256kb' }), router);
  app.use((_req, res) => res.sendStatus(404));
  app.use((_error, _req, res, _next) => res.status(503).json({ error: 'Webhook unavailable.' }));
  return app;
}

function start() {
  require('dotenv').config({ path: require('node:path').join(__dirname, '../.env') });
  const cfg = require('../lib/tenantPayments/config').config();
  if (!cfg?.sandbox) throw Error('The isolated receiver requires enabled sandbox tenant payments.');
  if (!process.env.WHOP_TENANT_WEBHOOK_SECRET) throw Error('Missing WHOP_TENANT_WEBHOOK_SECRET');
  const value = process.env.WHOP_TENANT_RECEIVER_PORT;
  if (!/^\d+$/.test(value || '') || Number(value) < 1 || Number(value) > 65535) throw Error('Invalid WHOP_TENANT_RECEIVER_PORT');
  const server = createReceiver().listen(Number(value), '127.0.0.1', () => {
    console.log(`Tenant sandbox receiver listening on localhost:${value}`);
  });
  // This starts only the tenant worker when explicitly configured. No billing,
  // outreach, notification, migration or other operational sweeper is started.
  const timer = require('../lib/tenantPayments/reconciler').start();
  const stop = () => { if (timer) clearInterval(timer); server.close(); };
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
  return server;
}

if (require.main === module) {
  try { start(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { createReceiver, start };
