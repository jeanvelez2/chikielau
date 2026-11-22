import { createHmac, createHash } from 'crypto';
import { BASE_URL } from './config.js';

/** Escape HTML special characters including single quotes */
export function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

/**
 * HMAC key for confirm, unsubscribe and tracking tokens.
 * TOKEN_SECRET is preferred. ADMIN_SECRET is the fallback so links already sent keep working.
 */
function hmacSecret() {
  const s = process.env.TOKEN_SECRET || process.env.ADMIN_SECRET;
  if (!s) throw new Error('TOKEN_SECRET or ADMIN_SECRET not configured');
  return s;
}

function hmac(data) {
  return createHmac('sha256', hmacSecret()).update(data).digest('hex').slice(0, 32);
}

/** Generate 128-bit HMAC unsubscribe token for an email @param {string} email */
export function makeUnsubToken(email) { return hmac(`unsub:${email}`); }

/** Generate 128-bit HMAC confirmation token for an email @param {string} email */
export function makeConfirmToken(email) { return hmac(email); }

/** Opaque recipient id for the tracking pixel, so the address itself never appears in a URL. */
export function recipientId(email) { return createHash('sha256').update(email).digest('hex').slice(0, 24); }

/** Signed token for the open-tracking pixel. Binds the newsletter id and recipient id. */
export function makeTrackToken(newsletterId, recipient) { return hmac(`track:${newsletterId}:${recipient}`); }

/** Sanitize a URL: only allow http(s) and relative paths */
function safeUrl(url) {
  return /^(https?:\/\/|\/)/i.test(url) ? url : '#';
}

/** Convert markdown subset to inline-styled HTML for emails @param {string} text */
export function markdownToHtml(text) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/!\[(.+?)\]\((.+?)\)/g, (_, alt, src) => `<img src="${safeUrl(src)}" alt="${alt}" style="max-width:100%;border-radius:4px;">`)
    .replace(/\[(.+?)\]\((.+?)\)/g, (_, text, href) => `<a href="${safeUrl(href)}" style="color: #C9A24A;">${text}</a>`)
    .replace(/^### (.+)$/gm, '<h3 style="color: #C9A24A; font-family: Georgia, serif;">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="color: #C9A24A; font-family: Georgia, serif;">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 style="color: #C9A24A; font-family: Georgia, serif;">$1</h1>')
    .replace(/^---$/gm, '<hr style="border: 1px solid #322B47; margin: 20px 0;">')
    .replace(/\n\n/g, '</p><p style="line-height: 1.6;">')
    .replace(/\n/g, '<br>');
}

/** Strip markdown to plain text for email text/plain fallback @param {string} text */
export function markdownToPlainText(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/!\[(.+?)\]\((.+?)\)/g, '$1: $2')
    .replace(/\[(.+?)\]\((.+?)\)/g, '$1 ($2)')
    .replace(/^#{1,3} /gm, '')
    .replace(/^---$/gm, '---');
}

/**
 * Build newsletter email HTML + plain text with tracking and unsubscribe links.
 * @param {string} subject @param {string} body @param {string} email
 * @param {string} newsletterId @param {{preheader?: string, footerMessage?: string}} opts
 * @returns {{html: string, text: string, unsubUrl: string}}
 */
export function buildEmail(subject, body, email, newsletterId, opts = {}) {
  const unsubToken = makeUnsubToken(email);
  const unsubUrl = `${BASE_URL}/api/newsletter-unsubscribe?email=${encodeURIComponent(email)}&token=${unsubToken}`;
  const prefsUrl = `${BASE_URL}/api/newsletter-preferences?email=${encodeURIComponent(email)}&token=${unsubToken}`;
  const trackUrl = `${BASE_URL}/api/newsletter-track?id=${encodeURIComponent(newsletterId)}&u=${recipientId(email)}&t=${makeTrackToken(newsletterId, recipientId(email))}`;
  const htmlBody = markdownToHtml(body);
  const postal = process.env.MAIL_POSTAL_ADDRESS || '';
  const preheader = opts.preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(opts.preheader)}</div>` : '';
  const footerMsg = opts.footerMessage ? `<p style="color:#E6CB86;font-size:13px;text-align:center;margin-bottom:20px;">${escapeHtml(opts.footerMessage)}</p>` : '';
  const pixel = newsletterId === 'test' ? '' : `<img src="${trackUrl}" width="1" height="1" alt="" style="display:none;">`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #12101C; color: #EFE6D3; padding: 30px; border-radius: 8px;">
      ${preheader}
      <h1 style="color: #C9A24A; font-family: Georgia, serif; text-align: center;">${escapeHtml(subject)}</h1>
      <div style="line-height: 1.6;"><p style="line-height: 1.6;">${htmlBody}</p></div>
      <hr style="border: 1px solid #322B47; margin: 30px 0;">
      ${footerMsg}
      <p style="color: #B9B6C9; font-size: 12px; text-align: center;">
        You received this because you subscribed to Chikielau's newsletter.<br>
        <a href="${BASE_URL}" style="color: #C9A24A;">chikielau.com</a> |
        <a href="${prefsUrl}" style="color: #B9B6C9;">Preferences</a> |
        <a href="${unsubUrl}" style="color: #B9B6C9;">Unsubscribe</a>
      </p>
      ${postal ? `<p style="color: #9C98B0; font-size: 11px; text-align: center;">${escapeHtml(postal)}</p>` : ''}
      ${pixel}
    </div>
  `;
  const text = `${subject}\n\n${markdownToPlainText(body)}${opts.footerMessage ? '\n\n' + opts.footerMessage : ''}\n\n---\nUnsubscribe: ${unsubUrl}\nPreferences: ${prefsUrl}${postal ? `\n${postal}` : ''}\nchikielau.com`;
  return { html, text, unsubUrl };
}

const DELAY_MS = Number(process.env.SEND_DELAY_MS ?? 250);
const MAX_BOUNCES = 3;
const MAX_CONSECUTIVE_FAILURES = 5;
const SENT_SET_TTL_SECONDS = 60 * 60 * 24 * 90;
export const SEND_BUDGET_MS = 50_000;
export const SEND_LOCK_SECONDS = 120;

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/** Create a Gmail SMTP transporter via nodemailer @returns {Promise<import('nodemailer').Transporter>} */
export async function createTransporter() {
  const nodemailer = await import('nodemailer');
  return nodemailer.default.createTransport({
    service: 'gmail',
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD }
  });
}

/**
 * True only when the recipient address itself was rejected (a real bounce).
 * Quota, rate-limit, auth, timeout and 4xx errors are transient and must never count against a subscriber.
 * @param {any} err nodemailer error
 */
export function isHardBounce(err) {
  if (!err) return false;
  const msg = String(err.response || err.message || '');
  if (/quota|limit exceeded|rate limit|too many|try again|temporar|daily user sending|\b4\.\d\.\d\b/i.test(msg)) return false;
  const rejected = Array.isArray(err.rejected) && err.rejected.length > 0;
  if (err.code === 'EENVELOPE' && rejected) return true;
  const rc = Number(err.responseCode);
  return rc >= 550 && rc <= 554 && rejected;
}

/**
 * Send a newsletter to subscribers. Safe to call again for the same id: recipients already sent are skipped,
 * a per-newsletter lock prevents concurrent runs, and a time budget stops the run before the function times out.
 * Monthly-digest subscribers only receive newsletters flagged `digest`.
 * @param {import('@upstash/redis').Redis} redis @param {string} id
 * @param {string} subject @param {string} body
 * @param {{preheader?: string, footerMessage?: string, digest?: boolean, budgetMs?: number}} opts
 * @returns {Promise<{sent: number, total: number, remaining: number, status: 'sent'|'partial'|'locked'}>}
 *   sent: delivered in this run. total: delivered overall. remaining: still to send.
 */
export async function sendNewsletter(redis, id, subject, body, opts = {}) {
  const lockKey = `lock:send:${id}`;
  const locked = await redis.set(lockKey, Date.now(), { nx: true, ex: SEND_LOCK_SECONDS });
  if (!locked) return { sent: 0, total: 0, remaining: 0, status: 'locked' };

  const sentKey = `newsletter-sent:${id}`;
  const failedKey = `newsletter-failed:${id}`;
  const started = Date.now();
  const budget = opts.budgetMs ?? SEND_BUDGET_MS;

  try {
    const subscribers = await redis.smembers('subscribers');
    let eligible = subscribers;
    if (!opts.digest && subscribers.length) {
      const p = redis.pipeline();
      for (const e of subscribers) p.hget(`subscriber:${e}`, 'frequency');
      const freqs = await p.exec();
      eligible = subscribers.filter((_, i) => freqs[i] !== 'monthly');
    }

    // Skip recipients already delivered, and ones already rejected for this newsletter (so a resume never counts the same rejection twice)
    const skip = new Set([...(await redis.smembers(sentKey)), ...(await redis.smembers(failedKey))]);
    const todo = eligible.filter(e => !skip.has(e));

    let sentNow = 0;
    const hardFailed = [];
    let consecutive = 0;
    let stoppedEarly = false;

    if (todo.length) {
      const transporter = await createTransporter();
      for (let i = 0; i < todo.length; i++) {
        if (Date.now() - started > budget) { stoppedEarly = true; break; }
        const email = todo[i];
        try {
          const { html, text, unsubUrl } = buildEmail(subject, body, email, id, opts);
          await transporter.sendMail({
            from: `"Chikielau" <${process.env.GMAIL_USER}>`,
            replyTo: process.env.GMAIL_USER,
            to: email,
            subject,
            html,
            text,
            headers: {
              'List-Unsubscribe': `<${unsubUrl}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
            }
          });
          sentNow++;
          consecutive = 0;
          await redis.sadd(sentKey, email);
          await redis.hdel(`subscriber:${email}`, 'bounces');
        } catch (err) {
          console.error(`Failed to send to ${email}:`, err.message);
          if (isHardBounce(err)) {
            consecutive = 0;
            hardFailed.push(email);
            await redis.sadd(failedKey, email);
            const bounces = await redis.hincrby(`subscriber:${email}`, 'bounces', 1);
            if (bounces >= MAX_BOUNCES) {
              console.warn(`Removing ${email} after ${MAX_BOUNCES} rejected deliveries`);
              await redis.srem('subscribers', email);
              await redis.del(`subscriber:${email}`);
              await redis.lpush('removed-bounces', JSON.stringify({ email, reason: `${MAX_BOUNCES} rejected deliveries`, date: new Date().toISOString() }));
              await redis.ltrim('removed-bounces', 0, 499);
            }
          } else {
            consecutive++;
            if (consecutive >= MAX_CONSECUTIVE_FAILURES) {
              console.error('Aborting send: repeated transient failures (quota or connection problem)');
              stoppedEarly = true;
              break;
            }
          }
        }
        if (i < todo.length - 1) await sleep(DELAY_MS);
      }
    }

    const total = await redis.scard(sentKey);
    const remaining = Math.max(0, todo.length - sentNow - hardFailed.length);
    const status = remaining > 0 || stoppedEarly ? 'partial' : 'sent';
    const fields = { status, sentTo: String(total) };
    if (status === 'sent') fields.sentAt = new Date().toISOString();
    const allFailed = await redis.smembers(failedKey);
    if (allFailed.length) fields.failedTo = JSON.stringify(allFailed);
    await redis.hset(`newsletter:${id}`, fields);
    if (total > 0) await redis.expire(sentKey, SENT_SET_TTL_SECONDS);
    if (allFailed.length) await redis.expire(failedKey, SENT_SET_TTL_SECONDS);

    return { sent: sentNow, total, remaining, status };
  } finally {
    await redis.del(lockKey).catch(() => {});
  }
}
