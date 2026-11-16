// Run with: npm test  (Node 22+, uses node:test with module mocks; no network or credentials needed)
import { test, mock, before } from 'node:test';
import assert from 'node:assert/strict';

process.env.ADMIN_SECRET = 'test-admin-secret';
process.env.CRON_SECRET = 'test-cron-secret';
process.env.GMAIL_USER = 'owner@example.com';
process.env.GMAIL_APP_PASSWORD = 'unused';

const sent = [];
const redisState = { pingFails: false, subscribed: false };
let rateLimitSuccess = true;

mock.module('@upstash/redis', {
  namedExports: {
    Redis: {
      fromEnv: () => ({
        ping: async () => { if (redisState.pingFails) throw new Error('down'); return 'PONG'; },
        sismember: async () => (redisState.subscribed ? 1 : 0),
        lrange: async () => [],
        exists: async () => 0,
        set: async () => 'OK',
      }),
    },
  },
});

mock.module('@upstash/ratelimit', {
  namedExports: {
    Ratelimit: class {
      static slidingWindow() { return {}; }
      async limit() { return { success: rateLimitSuccess }; }
    },
  },
});

mock.module('nodemailer', {
  defaultExport: { createTransport: () => ({ sendMail: async (msg) => { sent.push(msg); return {}; } }) },
});

function makeRes() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
  };
}

let contact, health, subscribe, email, config;

before(async () => {
  contact = (await import('../api/contact.js')).default;
  health = (await import('../api/health.js')).default;
  subscribe = (await import('../api/newsletter-subscribe.js')).default;
  email = await import('../api/_lib/email.js');
  config = await import('../api/_lib/config.js');
});

const validContact = { name: 'Ana', email: 'ana@example.com', message: 'Hello' };

test('contact: rejects non-POST with 405', async () => {
  const res = makeRes();
  await contact({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 405);
});

test('contact: returns 429 when rate limited', async () => {
  rateLimitSuccess = false;
  const res = makeRes();
  await contact({ method: 'POST', headers: {}, body: validContact }, res);
  rateLimitSuccess = true;
  assert.equal(res.statusCode, 429);
});

test('contact: validates required fields, email format and length', async () => {
  const cases = [
    [{ name: 'Ana' }, 'Missing required fields'],
    [{ ...validContact, email: 'not-an-email' }, 'Invalid email format'],
    [{ ...validContact, message: 'x'.repeat(5001) }, 'Input exceeds maximum length'],
  ];
  for (const [body, error] of cases) {
    const res = makeRes();
    await contact({ method: 'POST', headers: {}, body }, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, error);
  }
});

test('contact: sends escaped email on valid input', async () => {
  sent.length = 0;
  const res = makeRes();
  await contact({ method: 'POST', headers: {}, body: { ...validContact, name: '<b>Ana</b>' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].replyTo, 'ana@example.com');
  assert.ok(sent[0].html.includes('&lt;b&gt;Ana&lt;/b&gt;'));
  assert.ok(!sent[0].html.includes('<b>Ana</b>'));
});

test('health: enforces method and bearer auth, reports redis status', async () => {
  let res = makeRes();
  await health({ method: 'POST', headers: {} }, res);
  assert.equal(res.statusCode, 405);

  res = makeRes();
  await health({ method: 'GET', headers: { authorization: 'Bearer wrong-secret!!' } }, res);
  assert.equal(res.statusCode, 401);

  const headers = { authorization: 'Bearer test-cron-secret' };
  res = makeRes();
  await health({ method: 'GET', headers }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.redis, 'connected');

  redisState.pingFails = true;
  res = makeRes();
  await health({ method: 'GET', headers }, res);
  redisState.pingFails = false;
  assert.equal(res.statusCode, 503);
});

test('newsletter-subscribe: 405, 400 and confirmation email', async () => {
  let res = makeRes();
  await subscribe({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 405);

  res = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'bad' } }, res);
  assert.equal(res.statusCode, 400);

  sent.length = 0;
  res = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'Reader@Example.com' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'reader@example.com');
  assert.ok(sent[0].text.includes('/api/newsletter-confirm?email=reader%40example.com&token='));
});

test('newsletter-subscribe: already subscribed sends nothing', async () => {
  redisState.subscribed = true;
  sent.length = 0;
  const res = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'reader@example.com' } }, res);
  redisState.subscribed = false;
  assert.equal(res.body.message, 'Already subscribed');
  assert.equal(sent.length, 0);
});

test('email helpers: escapeHtml and markdown link sanitizing', () => {
  assert.equal(email.escapeHtml(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#039;&amp;');
  const html = email.markdownToHtml('[click](javascript:alert(1))');
  assert.ok(html.includes('href="#"'));
  assert.ok(email.markdownToHtml('[ok](https://chikielau.com)').includes('href="https://chikielau.com"'));
});

test('email helpers: tokens are 32 hex chars and distinct per purpose', () => {
  const unsub = email.makeUnsubToken('a@b.com');
  const confirm = email.makeConfirmToken('a@b.com');
  assert.match(unsub, /^[0-9a-f]{32}$/);
  assert.match(confirm, /^[0-9a-f]{32}$/);
  assert.notEqual(unsub, confirm);
});

test('email helpers: buildEmail includes unsubscribe and tracking links', () => {
  const { html, text, unsubUrl } = email.buildEmail('Subject', 'Body **bold**', 'a@b.com', 'n1');
  assert.ok(unsubUrl.includes('/api/newsletter-unsubscribe?email=a%40b.com&token='));
  assert.ok(html.includes('/api/newsletter-track?id=n1'));
  assert.ok(text.includes('Unsubscribe:'));
});

test('config: safeCompare and adminAuth', () => {
  assert.equal(config.safeCompare('abc', 'abc'), true);
  assert.equal(config.safeCompare('abc', 'abd'), false);
  assert.equal(config.safeCompare('abc', 'abcd'), false);
  assert.equal(config.adminAuth({ method: 'GET', headers: { 'x-admin-secret': 'test-admin-secret' } }), true);
  assert.equal(config.adminAuth({ method: 'GET', headers: { 'x-admin-secret': 'nope' } }), false);
  assert.equal(config.adminAuth({ method: 'POST', headers: { 'x-admin-secret': 'test-admin-secret' } }), false);
  assert.equal(config.adminAuth({ method: 'POST', headers: { 'x-admin-secret': 'test-admin-secret', 'x-csrf-token': 'x'.repeat(16) } }), true);
});
