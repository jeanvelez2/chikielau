// Run with: npm test  (Node 22+, uses node:test with module mocks; no network or credentials needed)
import { test, mock, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

process.env.ADMIN_SECRET = 'test-admin-secret';
process.env.CRON_SECRET = 'test-cron-secret';
process.env.GMAIL_USER = 'owner@example.com';
process.env.GMAIL_APP_PASSWORD = 'unused';
process.env.SEND_DELAY_MS = '0';
process.env.NEWSLETTER_SIGNUPS = 'open';

/** Minimal in-memory stand-in for the Upstash client, covering the commands the API uses. */
class FakeRedis {
  constructor() { this.reset(); }
  reset() { this.strings = new Map(); this.hashes = new Map(); this.sets = new Map(); this.lists = new Map(); this.pingFails = false; }
  async ping() { if (this.pingFails) throw new Error('down'); return 'PONG'; }
  async get(k) { return this.strings.has(k) ? this.strings.get(k) : null; }
  async set(k, v, o = {}) { if (o.nx && this.strings.has(k)) return null; this.strings.set(k, String(v)); return 'OK'; }
  async incr(k) { const n = Number(this.strings.get(k) || 0) + 1; this.strings.set(k, String(n)); return n; }
  async expire() { return 1; }
  async exists(k) { return [this.strings, this.hashes, this.sets, this.lists].some(m => m.has(k)) ? 1 : 0; }
  async del(...keys) { for (const k of keys) for (const m of [this.strings, this.hashes, this.sets, this.lists]) m.delete(k); return keys.length; }
  async sadd(k, ...v) { if (!this.sets.has(k)) this.sets.set(k, new Set()); v.forEach(x => this.sets.get(k).add(x)); return v.length; }
  async srem(k, v) { return this.sets.get(k)?.delete(v) ? 1 : 0; }
  async sismember(k, v) { return this.sets.get(k)?.has(v) ? 1 : 0; }
  async smembers(k) { return [...(this.sets.get(k) || [])]; }
  async scard(k) { return this.sets.get(k)?.size || 0; }
  async lpush(k, v) { if (!this.lists.has(k)) this.lists.set(k, []); this.lists.get(k).unshift(v); return this.lists.get(k).length; }
  async lrange(k, a, b) { const l = this.lists.get(k) || []; return l.slice(a, b === -1 ? undefined : b + 1); }
  async ltrim(k, a, b) { if (this.lists.has(k)) this.lists.set(k, this.lists.get(k).slice(a, b + 1)); return 'OK'; }
  async lrem(k, _c, v) { if (this.lists.has(k)) this.lists.set(k, this.lists.get(k).filter(x => x !== v)); return 1; }
  async hset(k, o) { this.hashes.set(k, { ...(this.hashes.get(k) || {}), ...o }); return 1; }
  async hget(k, f) { return this.hashes.get(k)?.[f] ?? null; }
  async hgetall(k) { const h = this.hashes.get(k); return h && Object.keys(h).length ? { ...h } : null; }
  async hdel(k, f) { const h = this.hashes.get(k); if (h) delete h[f]; return 1; }
  async hincrby(k, f, n) { const h = this.hashes.get(k) || {}; h[f] = Number(h[f] || 0) + n; this.hashes.set(k, h); return h[f]; }
  pipeline() {
    const ops = [];
    const self = this;
    const p = new Proxy({}, {
      get(_, name) {
        if (name === 'exec') return async () => { const out = []; for (const [n, a] of ops) out.push(await self[n](...a)); return out; };
        return (...a) => { ops.push([name, a]); return p; };
      }
    });
    return p;
  }
}

const redis = new FakeRedis();
const sent = [];
const mail = { failWith: null };
let rateLimitSuccess = true;
let rateLimitThrows = false;

mock.module('@upstash/redis', { namedExports: { Redis: { fromEnv: () => redis } } });
mock.module('@upstash/ratelimit', {
  namedExports: {
    Ratelimit: class {
      static slidingWindow() { return {}; }
      async limit() { if (rateLimitThrows) throw new Error('redis down'); return { success: rateLimitSuccess }; }
    },
  },
});
mock.module('nodemailer', {
  defaultExport: {
    createTransport: () => ({
      sendMail: async (msg) => {
        const err = mail.failWith?.(msg);
        if (err) throw err;
        sent.push(msg);
        return {};
      }
    })
  },
});

function makeRes() {
  return {
    statusCode: 200, body: undefined, headers: {},
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
    send(payload) { this.body = payload; return this; },
    end() { return this; },
    setHeader(k, v) { this.headers[k] = v; },
  };
}

let contact, health, subscribe, confirm, unsubscribe, prefs, track, cron, adminNewsletters, adminGuard, email, config;
let archive, instagram, cronRefresh, adminSubscribers, adminReasons;

before(async () => {
  contact = (await import('../api/contact.js')).default;
  health = (await import('../api/health.js')).default;
  subscribe = (await import('../api/newsletter-subscribe.js')).default;
  confirm = (await import('../api/newsletter-confirm.js')).default;
  unsubscribe = (await import('../api/newsletter-unsubscribe.js')).default;
  prefs = (await import('../api/newsletter-preferences.js')).default;
  track = (await import('../api/newsletter-track.js')).default;
  cron = (await import('../api/cron-newsletter.js')).default;
  adminNewsletters = (await import('../api/admin/newsletters.js')).default;
  archive = (await import('../api/newsletter-archive.js')).default;
  instagram = (await import('../api/instagram.js')).default;
  cronRefresh = (await import('../api/cron-refresh.js')).default;
  adminSubscribers = (await import('../api/admin/subscribers.js')).default;
  adminReasons = (await import('../api/admin/unsub-reasons.js')).default;
  adminGuard = await import('../api/_lib/admin.js');
  email = await import('../api/_lib/email.js');
  config = await import('../api/_lib/config.js');
});

beforeEach(() => {
  redis.reset();
  sent.length = 0;
  mail.failWith = null;
  rateLimitSuccess = true;
  rateLimitThrows = false;
});

const validContact = { name: 'Ana', email: 'ana@example.com', message: 'Hello' };
const adminHeaders = { 'x-admin-secret': 'test-admin-secret', 'x-csrf-token': 'x'.repeat(16) };

async function addSubscribers(...addrs) {
  for (const a of addrs) {
    await redis.sadd('subscribers', a);
    await redis.hset(`subscriber:${a}`, { email: a });
  }
}

// ---------- contact ----------

test('contact: rejects non-POST with 405', async () => {
  const res = makeRes();
  await contact({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 405);
});

test('contact: returns 429 when rate limited', async () => {
  rateLimitSuccess = false;
  const res = makeRes();
  await contact({ method: 'POST', headers: {}, body: validContact }, res);
  assert.equal(res.statusCode, 429);
});

test('contact: validates required fields, types, email format and length', async () => {
  const cases = [
    [{ name: 'Ana' }, 'Missing required fields'],
    [{ ...validContact, email: 'not-an-email' }, 'Invalid email format'],
    [{ ...validContact, message: 'x'.repeat(5001) }, 'Input exceeds maximum length'],
    [{ ...validContact, name: { evil: true } }, 'Invalid field type'],
  ];
  for (const [body, error] of cases) {
    const res = makeRes();
    await contact({ method: 'POST', headers: {}, body }, res);
    assert.equal(res.statusCode, 400, error);
    assert.equal(res.body.error, error);
  }
  const res = makeRes();
  await contact({ method: 'POST', headers: {}, body: undefined }, res);
  assert.equal(res.statusCode, 400);
});

test('contact: sends escaped email on valid input', async () => {
  const res = makeRes();
  await contact({ method: 'POST', headers: {}, body: { ...validContact, name: '<b>Ana</b>' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].replyTo, 'ana@example.com');
  assert.ok(sent[0].html.includes('&lt;b&gt;Ana&lt;/b&gt;'));
  assert.ok(!sent[0].html.includes('<b>Ana</b>'));
});

test('contact: honeypot answers success but sends nothing', async () => {
  const res = makeRes();
  await contact({ method: 'POST', headers: {}, body: { ...validContact, hp_contact: 'http://spam' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(sent.length, 0);
});

// ---------- health ----------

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

  redis.pingFails = true;
  res = makeRes();
  await health({ method: 'GET', headers }, res);
  assert.equal(res.statusCode, 503);

  const saved = process.env.CRON_SECRET;
  delete process.env.CRON_SECRET;
  res = makeRes();
  await health({ method: 'GET', headers: { authorization: 'Bearer undefined' } }, res);
  process.env.CRON_SECRET = saved;
  assert.equal(res.statusCode, 401);
});

// ---------- subscribe and confirm ----------

test('newsletter-subscribe: 405, 400 and confirmation email', async () => {
  let res = makeRes();
  await subscribe({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 405);

  res = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'bad' } }, res);
  assert.equal(res.statusCode, 400);

  res = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'Reader@Example.com' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'reader@example.com');
  assert.ok(sent[0].text.includes('/api/newsletter-confirm?email=reader%40example.com&token='));
});

test('newsletter-subscribe: same answer for new, already subscribed and repeat requests; no extra email', async () => {
  const fresh = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'new@example.com' } }, fresh);

  const repeat = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'new@example.com', resend: true } }, repeat);
  assert.equal(sent.length, 1, 'client resend flag must not bypass the cooldown');

  await addSubscribers('member@example.com');
  const existing = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'member@example.com' } }, existing);
  assert.equal(sent.length, 1);

  assert.deepEqual(repeat.body, fresh.body);
  assert.deepEqual(existing.body, fresh.body);
});

test('newsletter-subscribe: a failed send releases the cooldown so the visitor can retry', async () => {
  mail.failWith = () => new Error('smtp down');
  let res = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'retry@example.com' } }, res);
  assert.equal(res.statusCode, 500);
  mail.failWith = null;
  res = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'retry@example.com' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(sent.length, 1);
});

test('newsletter-subscribe: closed unless NEWSLETTER_SIGNUPS=open, and then it sends nothing and stores nothing', async () => {
  const saved = process.env.NEWSLETTER_SIGNUPS;
  try {
    delete process.env.NEWSLETTER_SIGNUPS;
    let res = makeRes();
    await subscribe({ method: 'POST', headers: {}, body: { email: 'closed@example.com' } }, res);
    assert.equal(res.statusCode, 503);
    assert.equal(sent.length, 0);
    assert.equal(await redis.get('pending:closed@example.com'), null);
    res = makeRes();
    await subscribe({ method: 'GET', headers: {} }, res);
    assert.equal(res.statusCode, 405, 'the method check still comes first');
  } finally {
    process.env.NEWSLETTER_SIGNUPS = saved;
  }
});

test('newsletter-subscribe: honeypot sends nothing, limiter outage fails closed', async () => {
  let res = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'bot@example.com', hp_contact: 'x' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(sent.length, 0);

  rateLimitThrows = true;
  res = makeRes();
  await subscribe({ method: 'POST', headers: {}, body: { email: 'a@example.com' } }, res);
  assert.equal(res.statusCode, 503);
});

test('newsletter-confirm: GET only shows a button, POST subscribes, bad token is rejected', async () => {
  const addr = 'reader@example.com';
  await redis.set(`pending:${addr}`, JSON.stringify({ token: 'x', source: 'footer' }));
  const query = { email: addr, token: email.makeConfirmToken(addr) };

  let res = makeRes();
  await confirm({ method: 'GET', headers: {}, query: { email: addr, token: 'f'.repeat(32) } }, res);
  assert.equal(res.statusCode, 400);

  res = makeRes();
  await confirm({ method: 'GET', headers: {}, query }, res);
  assert.equal(res.statusCode, 200);
  assert.ok(res.body.includes('method="post"'));
  assert.equal(await redis.sismember('subscribers', addr), 0, 'opening the link must not subscribe');

  res = makeRes();
  await confirm({ method: 'POST', headers: {}, query, body: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(await redis.sismember('subscribers', addr), 1);
  assert.equal(sent.length, 1, 'welcome email');
  assert.equal(res.headers['Cache-Control'], 'no-store');
});

// ---------- unsubscribe and preferences ----------

test('unsubscribe: GET only shows a confirm form and does not unsubscribe', async () => {
  const addr = 'a@example.com';
  await addSubscribers(addr);
  const res = makeRes();
  await unsubscribe({ method: 'GET', headers: {}, query: { email: addr, token: email.makeUnsubToken(addr) } }, res);
  assert.equal(res.statusCode, 200);
  assert.ok(res.body.includes('method="post"'));
  assert.ok(!res.body.includes('<script'));
  assert.equal(await redis.sismember('subscribers', addr), 1);
});

test('unsubscribe: RFC 8058 one-click POST (credentials in query, form body) unsubscribes', async () => {
  const addr = 'a@example.com';
  await addSubscribers(addr);
  const res = makeRes();
  await unsubscribe({
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    query: { email: addr, token: email.makeUnsubToken(addr) },
    body: { 'List-Unsubscribe': 'One-Click' }
  }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(await redis.sismember('subscribers', addr), 0);
});

test('unsubscribe: bad token is rejected and nobody is removed', async () => {
  const addr = 'a@example.com';
  await addSubscribers(addr);
  const res = makeRes();
  await unsubscribe({ method: 'POST', headers: {}, query: { email: addr, token: 'f'.repeat(32) }, body: {} }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(await redis.sismember('subscribers', addr), 1);
});

test('unsubscribe: feedback stores the reason without the email, unknown reasons are ignored', async () => {
  const addr = 'a@example.com';
  const query = { email: addr, token: email.makeUnsubToken(addr) };
  await unsubscribe({ method: 'POST', headers: {}, query, body: { reason: 'Too frequent' } }, makeRes());
  await unsubscribe({ method: 'POST', headers: {}, query, body: { reason: '<script>x</script>' } }, makeRes());
  const stored = await redis.lrange('unsub-reasons', 0, -1);
  assert.equal(stored.length, 1);
  const entry = JSON.parse(stored[0]);
  assert.equal(entry.reason, 'Too frequent');
  assert.equal(entry.email, undefined);
});

test('unsubscribe: Spanish page when Accept-Language is es', async () => {
  const addr = 'a@example.com';
  const res = makeRes();
  await unsubscribe({ method: 'GET', headers: { 'accept-language': 'es-MX,es;q=0.9' }, query: { email: addr, token: email.makeUnsubToken(addr) } }, res);
  assert.ok(res.body.includes('lang="es"'));
});

test('preferences: POST saves frequency, rejects invalid value, requires subscription', async () => {
  const addr = 'a@example.com';
  const query = { email: addr, token: email.makeUnsubToken(addr) };

  let res = makeRes();
  await prefs({ method: 'POST', headers: {}, query, body: { frequency: 'monthly' } }, res);
  assert.equal(res.statusCode, 400, 'not subscribed');

  await addSubscribers(addr);
  res = makeRes();
  await prefs({ method: 'POST', headers: {}, query, body: { frequency: 'hourly' } }, res);
  assert.equal(res.statusCode, 400);

  res = makeRes();
  await prefs({ method: 'POST', headers: {}, query, body: { frequency: 'monthly' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(await redis.hget(`subscriber:${addr}`, 'frequency'), 'monthly');
});

// ---------- tracking ----------

test('track: only a signed request is counted, and no address is stored', async () => {
  const u = email.recipientId('a@example.com');
  await track({ method: 'GET', headers: {}, query: { id: 'n1', u, t: 'f'.repeat(32) } }, makeRes());
  assert.equal(await redis.hget('newsletter-opens:n1', 'total'), null);

  const res = makeRes();
  await track({ method: 'GET', headers: {}, query: { id: 'n1', u, t: email.makeTrackToken('n1', u) } }, res);
  assert.equal(res.headers['Content-Type'], 'image/gif');
  assert.equal(await redis.hget('newsletter-opens:n1', 'total'), 1);
  assert.deepEqual(await redis.smembers('newsletter-opens:n1:unique'), [u]);

  await track({ method: 'GET', headers: {}, query: { id: 'test', u, t: email.makeTrackToken('test', u) } }, makeRes());
  assert.equal(await redis.hget('newsletter-opens:test', 'total'), null, 'test sends are never counted');
});

// ---------- email helpers ----------

test('email helpers: escapeHtml and markdown link sanitizing', () => {
  assert.equal(email.escapeHtml(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#039;&amp;');
  assert.ok(email.markdownToHtml('[click](javascript:alert(1))').includes('href="#"'));
  assert.ok(email.markdownToHtml('[ok](https://chikielau.com)').includes('href="https://chikielau.com"'));
});

test('email helpers: tokens are 32 hex chars and distinct per purpose', () => {
  const a = email.makeUnsubToken('a@b.com');
  const b = email.makeConfirmToken('a@b.com');
  const c = email.makeTrackToken('n1', 'a@b.com');
  for (const t of [a, b, c]) assert.match(t, /^[0-9a-f]{32}$/);
  assert.equal(new Set([a, b, c]).size, 3);
});

test('email helpers: TOKEN_SECRET overrides ADMIN_SECRET for signing', () => {
  const before = email.makeUnsubToken('a@b.com');
  process.env.TOKEN_SECRET = 'separate-signing-key';
  const after = email.makeUnsubToken('a@b.com');
  delete process.env.TOKEN_SECRET;
  assert.notEqual(before, after);
  assert.equal(email.makeUnsubToken('a@b.com'), before);
});

test('email helpers: buildEmail has unsubscribe, signed tracking and optional postal address; test sends have no pixel', () => {
  process.env.MAIL_POSTAL_ADDRESS = '1 Example St, Town';
  const { html, text, unsubUrl } = email.buildEmail('Subject', 'Body **bold**', 'a@b.com', 'n1');
  delete process.env.MAIL_POSTAL_ADDRESS;
  assert.ok(unsubUrl.includes('/api/newsletter-unsubscribe?email=a%40b.com&token='));
  const pixel = html.match(/newsletter-track\?[^"]+/)[0];
  assert.ok(pixel.includes('id=n1') && pixel.includes('&u=') && pixel.includes('&t='));
  assert.ok(!pixel.includes('a%40b.com') && !pixel.includes('a@b.com'), 'tracking URL must not contain the address');
  assert.ok(html.includes('1 Example St, Town') && text.includes('1 Example St, Town'));
  assert.ok(text.includes('Unsubscribe:'));
  assert.ok(!email.buildEmail('S', 'B', 'a@b.com', 'test').html.includes('newsletter-track'));
});

test('email helpers: isHardBounce only flags rejected recipients', () => {
  assert.equal(email.isHardBounce({ code: 'EENVELOPE', rejected: ['a@b.com'], message: 'No recipients' }), true);
  assert.equal(email.isHardBounce({ responseCode: 550, rejected: ['a@b.com'], response: '550 5.1.1 user unknown' }), true);
  assert.equal(email.isHardBounce({ responseCode: 550, rejected: ['a@b.com'], response: '550 5.4.5 Daily user sending quota exceeded' }), false);
  assert.equal(email.isHardBounce({ responseCode: 452, rejected: ['a@b.com'], response: '452 4.2.2 mailbox full' }), false);
  assert.equal(email.isHardBounce({ code: 'ETIMEDOUT', message: 'timeout' }), false);
  assert.equal(email.isHardBounce({ code: 'EAUTH', responseCode: 535, message: 'bad login' }), false);
});

// ---------- sendNewsletter ----------

test('sendNewsletter: sends to everyone once and is idempotent when run again', async () => {
  await addSubscribers('a@x.com', 'b@x.com', 'c@x.com');
  const first = await email.sendNewsletter(redis, 'n1', 'Hi', 'Body');
  assert.deepEqual([first.sent, first.total, first.remaining, first.status], [3, 3, 0, 'sent']);
  const second = await email.sendNewsletter(redis, 'n1', 'Hi', 'Body');
  assert.equal(second.sent, 0);
  assert.equal(sent.length, 3);
  assert.equal((await redis.hgetall('newsletter:n1')).status, 'sent');
});

test('sendNewsletter: quota errors stop the run, keep every subscriber, and resume later', async () => {
  await addSubscribers('a@x.com', 'b@x.com', 'c@x.com', 'd@x.com', 'e@x.com', 'f@x.com', 'g@x.com');
  mail.failWith = () => Object.assign(new Error('Daily user sending quota exceeded'), { responseCode: 550, response: '550 5.4.5 Daily user sending quota exceeded', rejected: ['x'] });
  const first = await email.sendNewsletter(redis, 'n2', 'Hi', 'Body');
  assert.equal(first.status, 'partial');
  assert.equal((await redis.smembers('subscribers')).length, 7, 'nobody removed');
  assert.equal(await redis.lrange('removed-bounces', 0, -1).then(l => l.length), 0);
  assert.equal((await redis.hgetall('newsletter:n2')).status, 'partial');

  mail.failWith = null;
  const second = await email.sendNewsletter(redis, 'n2', 'Hi', 'Body');
  assert.equal(second.status, 'sent');
  assert.equal(second.total, 7);
  assert.equal(new Set(sent.map(m => m.to)).size, 7, 'no duplicate deliveries');
});

test('sendNewsletter: removes an address only after repeated hard rejections', async () => {
  await addSubscribers('bad@x.com', 'ok@x.com');
  mail.failWith = (m) => m.to === 'bad@x.com' ? Object.assign(new Error('User unknown'), { code: 'EENVELOPE', rejected: ['bad@x.com'], responseCode: 550, response: '550 5.1.1 unknown' }) : null;
  for (const id of ['h1', 'h2']) {
    await email.sendNewsletter(redis, id, 'Hi', 'Body');
    assert.equal(await redis.sismember('subscribers', 'bad@x.com'), 1);
  }
  await email.sendNewsletter(redis, 'h3', 'Hi', 'Body');
  assert.equal(await redis.sismember('subscribers', 'bad@x.com'), 0);
  assert.equal(await redis.sismember('subscribers', 'ok@x.com'), 1);
});

test('sendNewsletter: a resume does not count the same rejection twice', async () => {
  await addSubscribers('bad@x.com', 'a@x.com', 'b@x.com');
  mail.failWith = (m) => m.to === 'bad@x.com' ? Object.assign(new Error('User unknown'), { code: 'EENVELOPE', rejected: ['bad@x.com'], responseCode: 550, response: '550 5.1.1 unknown' }) : null;
  await email.sendNewsletter(redis, 'r1', 'Hi', 'Body', { budgetMs: -1 });
  for (let i = 0; i < 4; i++) await email.sendNewsletter(redis, 'r1', 'Hi', 'Body');
  assert.equal(await redis.sismember('subscribers', 'bad@x.com'), 1, 'only one rejection happened for this newsletter');
  assert.equal(await redis.hget('subscriber:bad@x.com', 'bounces'), 1);
  assert.equal(JSON.parse((await redis.hgetall('newsletter:r1')).failedTo)[0], 'bad@x.com');
});

test('sendNewsletter: monthly subscribers only get digest newsletters', async () => {
  await addSubscribers('every@x.com', 'monthly@x.com');
  await redis.hset('subscriber:monthly@x.com', { frequency: 'monthly' });
  await email.sendNewsletter(redis, 'd1', 'Regular', 'Body');
  assert.deepEqual(sent.map(m => m.to), ['every@x.com']);
  sent.length = 0;
  await email.sendNewsletter(redis, 'd2', 'Digest', 'Body', { digest: true });
  assert.deepEqual(sent.map(m => m.to).sort(), ['every@x.com', 'monthly@x.com']);
});

test('sendNewsletter: time budget ends the run as partial; a held lock blocks a second run', async () => {
  await addSubscribers('a@x.com', 'b@x.com');
  const out = await email.sendNewsletter(redis, 'b1', 'Hi', 'Body', { budgetMs: -1 });
  assert.equal(out.status, 'partial');
  assert.equal(out.remaining, 2);

  await redis.set('lock:send:b2', '1');
  const locked = await email.sendNewsletter(redis, 'b2', 'Hi', 'Body');
  assert.equal(locked.status, 'locked');
  assert.equal(sent.length, 0);
});

// ---------- cron and admin ----------

test('cron-newsletter: requires the secret, sends due scheduled and resumes partial newsletters', async () => {
  let res = makeRes();
  await cron({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 401);

  await addSubscribers('a@x.com');
  await redis.lpush('newsletters', 'due'); await redis.lpush('newsletters', 'future'); await redis.lpush('newsletters', 'half');
  await redis.hset('newsletter:due', { subject: 'Due', body: 'b', status: 'scheduled', scheduledAt: new Date(Date.now() - 1000).toISOString() });
  await redis.hset('newsletter:future', { subject: 'Future', body: 'b', status: 'scheduled', scheduledAt: new Date(Date.now() + 3600e3).toISOString() });
  await redis.hset('newsletter:half', { subject: 'Half', body: 'b', status: 'partial' });

  res = makeRes();
  await cron({ method: 'GET', headers: { authorization: 'Bearer test-cron-secret' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.processed, 2);
  assert.equal((await redis.hgetall('newsletter:due')).status, 'sent');
  assert.equal((await redis.hgetall('newsletter:half')).status, 'sent');
  assert.equal((await redis.hgetall('newsletter:future')).status, 'scheduled');
});

test('admin: wrong secret gets 401, repeated failures get throttled with 429', async () => {
  const req = { method: 'GET', headers: { 'x-admin-secret': 'nope', 'x-real-ip': '9.9.9.9' } };
  for (let i = 0; i < 10; i++) {
    const res = makeRes();
    assert.equal(await adminGuard.requireAdmin(req, res), false);
    assert.equal(res.statusCode, 401);
  }
  const res = makeRes();
  await adminGuard.requireAdmin(req, res);
  assert.equal(res.statusCode, 429);
  const ok = makeRes();
  assert.equal(await adminGuard.requireAdmin({ method: 'GET', headers: { 'x-admin-secret': 'test-admin-secret', 'x-real-ip': '1.1.1.1' } }, ok), true);
});

test('admin newsletters: create, normalise schedule, send once, reject re-send and edit after send, clean up on delete', async () => {
  await addSubscribers('a@x.com');
  const call = async (method, body) => { const res = makeRes(); await adminNewsletters({ method, headers: adminHeaders, body, query: {} }, res); return res; };

  let res = await call('POST', { subject: 'S', body: 'B', scheduledAt: '2999-01-01T10:00:00-05:00' });
  assert.equal(res.statusCode, 200);
  assert.equal((await redis.hgetall(`newsletter:${res.body.id}`)).scheduledAt, '2999-01-01T15:00:00.000Z');

  res = await call('POST', { subject: 'Now', body: 'B', send: true });
  assert.equal(res.body.status, 'sent');
  const id = res.body.id;

  assert.equal((await call('PUT', { id, send: true })).statusCode, 400);
  assert.equal((await call('PUT', { id, subject: 'Changed' })).statusCode, 400);
  assert.equal((await call('POST', { subject: { x: 1 }, body: 'B' })).statusCode, 400);

  res = await call('DELETE', { id });
  assert.equal(res.statusCode, 200);
  assert.equal(await redis.exists(`newsletter-sent:${id}`), 0);
  assert.equal(await redis.exists(`newsletter:${id}`), 0);
});

// ---------- archive, instagram, token refresh, admin subscribers ----------

test('archive: lists only sent newsletters, escapes subjects, uses no inline handlers, redirects past the last page', async () => {
  await redis.lpush('newsletters', 'a'); await redis.lpush('newsletters', 'b');
  await redis.hset('newsletter:a', { subject: '<b>Hi</b>', body: '**bold**', status: 'sent', sentAt: '2026-01-02T00:00:00.000Z' });
  await redis.hset('newsletter:b', { subject: 'Secret draft', body: 'x', status: 'draft' });

  let res = makeRes();
  await archive({ method: 'GET', headers: {}, query: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.ok(res.body.includes('&lt;b&gt;Hi&lt;/b&gt;') && !res.body.includes('<b>Hi</b>'));
  assert.ok(res.body.includes('<strong>bold</strong>') && res.body.includes('<details'));
  assert.ok(!res.body.includes('Secret draft') && !/ on(click|load)=/.test(res.body));

  res = makeRes();
  await archive({ method: 'GET', headers: {}, query: { page: '9' } }, res);
  assert.equal(res.statusCode, 302);
  assert.equal(res.headers.Location, '?page=1');
});

test('instagram: maps posts, sanitises links, caps the limit, reports expired tokens', async (t) => {
  process.env.INSTAGRAM_ACCESS_TOKEN = 'tok';
  const calls = [];
  let reply = { ok: true, status: 200, json: async () => ({ data: [
    { id: '1', media_type: 'VIDEO', media_url: 'v.mp4', thumbnail_url: 'thumb.jpg', permalink: 'http://evil.example', timestamp: 't' },
    { id: '2', media_type: 'IMAGE', media_url: 'img.jpg', permalink: 'https://instagram.com/p/2', caption: 'Hi', timestamp: 't' }
  ] }) };
  t.mock.method(globalThis, 'fetch', async (url) => { calls.push(String(url)); return reply; });

  let res = makeRes();
  await instagram({ method: 'GET', headers: {}, query: { limit: '999' } }, res);
  assert.equal(res.statusCode, 200);
  assert.ok(calls[0].includes('limit=25'));
  assert.deepEqual(res.body.posts.map(p => [p.url, p.permalink]), [['thumb.jpg', '#'], ['img.jpg', 'https://instagram.com/p/2']]);

  res = makeRes();
  await instagram({ method: 'GET', headers: {}, query: {} }, res);
  assert.ok(calls[1].includes('limit=6'));

  reply = { ok: false, status: 400, json: async () => ({ error: { code: 190 } }) };
  res = makeRes();
  await instagram({ method: 'GET', headers: {}, query: {} }, res);
  assert.equal(res.statusCode, 401);

  delete process.env.INSTAGRAM_ACCESS_TOKEN;
  res = makeRes();
  await instagram({ method: 'GET', headers: {}, query: {} }, res);
  assert.equal(res.statusCode, 500);

  res = makeRes();
  await instagram({ method: 'POST', headers: {} }, res);
  assert.equal(res.statusCode, 405);
});

test('cron-refresh: checks method and secret, refreshes the token, updates the env var, calls only a Vercel deploy hook', async (t) => {
  Object.assign(process.env, { INSTAGRAM_ACCESS_TOKEN: 'old', VERCEL_API_TOKEN: 'vt', VERCEL_PROJECT_ID: 'p1' });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts = {}) => {
    const u = String(url);
    calls.push(`${opts.method || 'GET'} ${u}`);
    const ok = (body) => ({ ok: true, status: 200, json: async () => body, text: async () => '' });
    if (u.includes('refresh_access_token')) return ok({ access_token: 'new', expires_in: 5184000 });
    if (u.endsWith('/v9/projects/p1/env')) return ok({ envs: [{ id: 'e1', key: 'INSTAGRAM_ACCESS_TOKEN', target: ['production'] }] });
    return ok({});
  });
  const auth = { authorization: 'Bearer test-cron-secret' };

  let res = makeRes();
  await cronRefresh({ method: 'PUT', headers: auth }, res);
  assert.equal(res.statusCode, 405);
  res = makeRes();
  await cronRefresh({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 401);

  process.env.VERCEL_DEPLOY_HOOK_URL = 'https://evil.example/hook';
  res = makeRes();
  await cronRefresh({ method: 'GET', headers: auth }, res);
  assert.equal(res.statusCode, 200);
  assert.ok(calls.some(c => c.startsWith('PATCH') && c.includes('/env/e1')));
  assert.ok(!calls.some(c => c.includes('evil.example')), 'hook must be a Vercel URL');

  process.env.VERCEL_DEPLOY_HOOK_URL = 'https://api.vercel.com/v1/integrations/deploy/abc';
  res = makeRes();
  await cronRefresh({ method: 'POST', headers: auth }, res);
  assert.ok(calls.some(c => c.startsWith('POST') && c.includes('/integrations/deploy/abc')));
  delete process.env.VERCEL_DEPLOY_HOOK_URL;
});

test('admin subscribers: needs consent to import, validates addresses, exports safely, deletes', async () => {
  const call = async (method, body, query = {}) => { const res = makeRes(); await adminSubscribers({ method, headers: adminHeaders, body, query }, res); return res; };

  const anon = makeRes();
  await adminSubscribers({ method: 'GET', headers: {}, query: {} }, anon);
  assert.equal(anon.statusCode, 401);

  assert.equal((await call('POST', { emails: ['a@x.com'] })).statusCode, 400, 'consent flag required');
  const res = await call('POST', { emails: ['new@x.com', 'bad', '<svg/onload=x>@a.b', 42], consentConfirmed: true });
  assert.deepEqual([res.body.sent, res.body.skipped, res.body.remaining], [1, 3, 0]);
  assert.equal(sent.length, 1);
  assert.equal(await redis.exists('pending:new@x.com'), 1);

  await addSubscribers('csv@x.com');
  await redis.hset('subscriber:csv@x.com', { subscribedAt: 'd', source: '=cmd|calc' });
  const csv = await call('GET', undefined, { format: 'csv' });
  assert.ok(csv.body.includes('"\'=cmd|calc"'), 'formula prefix is neutralised');

  assert.equal((await call('DELETE', { email: { x: 1 } })).statusCode, 400);
  assert.equal((await call('DELETE', { email: 'CSV@x.com' })).statusCode, 200);
  assert.equal(await redis.sismember('subscribers', 'csv@x.com'), 0);
});

test('admin unsub-reasons: never returns an email, even from older entries', async () => {
  await redis.lpush('unsub-reasons', JSON.stringify({ email: 'old@x.com', reason: 'Other', date: 'd1' }));
  await redis.lpush('unsub-reasons', JSON.stringify({ reason: 'Too frequent', date: 'd2' }));
  const res = makeRes();
  await adminReasons({ method: 'GET', headers: adminHeaders, query: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.ok(!JSON.stringify(res.body).includes('old@x.com'));
  assert.equal(res.body.reasons.length, 2);
});

// ---------- config ----------

test('isValidEmail: accepts normal and international addresses, rejects markup and malformed input', () => {
  for (const ok of ['a@b.co', 'first.last+tag@example.com', 'ni\u00F1o@ejemplo.es']) assert.equal(config.isValidEmail(ok), true, ok);
  for (const bad of ['<svg/onload=alert(1)>@a.b', 'a b@c.com', 'a@b', '"quoted"@x.com', "o'x@a.com", 'a@b..', '', null, 42, 'x'.repeat(250) + '@a.com']) {
    assert.equal(config.isValidEmail(bad), false, String(bad));
  }
});


test('config: safeCompare, clientIp and adminAuth', () => {
  assert.equal(config.safeCompare('abc', 'abc'), true);
  assert.equal(config.safeCompare('abc', 'abd'), false);
  assert.equal(config.safeCompare('abc', 'abcd'), false);
  assert.equal(config.clientIp({ headers: { 'x-real-ip': '1.2.3.4' } }), '1.2.3.4');
  assert.equal(config.clientIp({ headers: { 'x-forwarded-for': '5.6.7.8, 9.9.9.9' } }), '5.6.7.8');
  assert.equal(config.clientIp({ headers: {} }), 'unknown');

  const base = { 'x-admin-secret': 'test-admin-secret' };
  assert.equal(config.adminAuth({ method: 'GET', headers: base }), true);
  assert.equal(config.adminAuth({ method: 'GET', headers: { 'x-admin-secret': 'nope' } }), false);
  assert.equal(config.adminAuth({ method: 'POST', headers: base }), false);
  assert.equal(config.adminAuth({ method: 'POST', headers: { ...base, 'x-csrf-token': 'x'.repeat(16) } }), true);
  assert.equal(config.adminAuth({ method: 'POST', headers: { ...base, 'x-csrf-token': 'x'.repeat(16), origin: 'https://evil.example' } }), false);
  assert.equal(config.adminAuth({ method: 'POST', headers: { ...base, 'x-csrf-token': 'x'.repeat(16), origin: 'https://chikielau.com' } }), true);
});
