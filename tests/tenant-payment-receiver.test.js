const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { createReceiver } = require('../scripts/tenantPaymentsReceiver.cjs');

test('isolated delivery receiver exposes no CMS, refund, checkout or operational API', async t => {
  const router = express.Router();
  router.post('/', (req, res) => res.json({ raw: Buffer.isBuffer(req.body), size: req.body.length }));
  const server = createReceiver({ router }).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  const origin = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(`${origin}/health`)).status, 200);
  for (const path of ['/api/cms/refunds', '/api/tenant-checkout/start', '/api/twilio', '/api/admin/sites']) {
    assert.equal((await fetch(origin + path, { method: 'POST' })).status, 404);
  }
  const body = '{"type":"payment.succeeded"}';
  const result = await fetch(`${origin}/api/tenant-payments/webhook`, { method: 'POST', headers: { 'content-type': 'application/json' }, body });
  assert.deepEqual(await result.json(), { raw: true, size: Buffer.byteLength(body) });
  const oversized = await fetch(`${origin}/api/tenant-payments/webhook`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: 'x'.repeat(257 * 1024) });
  assert.equal(oversized.status, 503);
});
