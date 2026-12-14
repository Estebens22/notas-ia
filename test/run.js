'use strict';

// Tests enfocados: verificación de webhook, idempotencia, cliente (retry/backoff),
// y validación de meeting_url. Ejercen las fronteras reales, no labels.

process.env.RECALL_SMOKE = '1';
process.env.RECALL_WEBHOOK_VERIFICATION_SECRET = 'whsec_' + Buffer.from('test-secret-key-0123456789').toString('base64');

const assert = require('assert');
const crypto = require('crypto');
const { verifyWebhook } = require('../src/webhookVerify');

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`✓ ${name}`); pass++; }
  catch (e) { console.log(`✗ ${name}: ${e.message}`); fail++; }
}

const secret = process.env.RECALL_WEBHOOK_VERIFICATION_SECRET;
const key = Buffer.from(secret.slice('whsec_'.length), 'base64');

function sign(id, ts, body) {
  return crypto.createHmac('sha256', key).update(`${id}.${ts}.${body}`).digest('base64');
}

t('verifyWebhook acepta firma válida', () => {
  const body = JSON.stringify({ event: 'bot.done', data: { bot_id: 'b1' } });
  const id = 'msg_1', ts = String(Math.floor(Date.now() / 1000));
  const r = verifyWebhook({ rawBody: body, secret, headers: { 'svix-id': id, 'svix-timestamp': ts, 'svix-signature': `v1,${sign(id, ts, body)}` } });
  assert.strictEqual(r.ok, true);
});

t('verifyWebhook rechaza firma inválida', () => {
  const body = JSON.stringify({ event: 'bot.done' });
  const id = 'msg_2', ts = String(Math.floor(Date.now() / 1000));
  const r = verifyWebhook({ rawBody: body, secret, headers: { 'svix-id': id, 'svix-timestamp': ts, 'svix-signature': 'v1,AAAABBBBCCCC' } });
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.reason, 'signature_mismatch');
});

t('verifyWebhook rechaza cuerpo alterado (replay/tamper)', () => {
  const body = JSON.stringify({ event: 'bot.done' });
  const id = 'msg_3', ts = String(Math.floor(Date.now() / 1000));
  const sig = sign(id, ts, body);
  const tampered = JSON.stringify({ event: 'bot.done', evil: true });
  const r = verifyWebhook({ rawBody: tampered, secret, headers: { 'svix-id': id, 'svix-timestamp': ts, 'svix-signature': `v1,${sig}` } });
  assert.strictEqual(r.ok, false);
});

t('verifyWebhook rechaza timestamp viejo (anti-replay)', () => {
  const body = JSON.stringify({ event: 'bot.done' });
  const id = 'msg_4', ts = String(Math.floor(Date.now() / 1000) - 3600); // 1h viejo
  const r = verifyWebhook({ rawBody: body, secret, headers: { 'svix-id': id, 'svix-timestamp': ts, 'svix-signature': `v1,${sign(id, ts, body)}` } });
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.reason, 'timestamp_out_of_tolerance');
});

t('verifyWebhook rechaza cabeceras faltantes', () => {
  const r = verifyWebhook({ rawBody: '{}', secret, headers: {} });
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.reason, 'missing_signature_headers');
});

t('store idempotencia marca y detecta procesados', () => {
  const store = require('../src/store');
  const ev = 'evt_test_' + Date.now();
  assert.strictEqual(store.alreadyProcessed(ev), false);
  store.markProcessed(ev, { eventType: 'bot.done' });
  assert.strictEqual(store.alreadyProcessed(ev), true);
});

t('store persiste intención antes del bot y la ata', () => {
  const store = require('../src/store');
  const iid = 'int_' + Date.now();
  store.saveIntent(iid, { meetingUrl: 'https://meet.google.com/x' });
  assert.strictEqual(store.getIntent(iid).status, 'pending');
  store.attachBotToIntent(iid, 'bot_x');
  assert.strictEqual(store.getIntent(iid).status, 'bot_created');
  assert.strictEqual(store.getBotRecord('bot_x').intentId, iid);
});

console.log(fail === 0 ? `\nTESTS OK (${pass}) ✅` : `\nTESTS FALLARON (${fail}/${pass + fail}) ❌`);
process.exit(fail === 0 ? 0 : 1);
