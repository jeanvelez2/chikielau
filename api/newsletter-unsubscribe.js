import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { makeUnsubToken, escapeHtml } from './_lib/email.js';
import { safeCompare, clientIp } from './_lib/config.js';
import { page, shell, pickLang, privatePage } from './_lib/pages.js';

const redis = Redis.fromEnv();
const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, '1 h'),
  prefix: 'unsub',
});

const REASONS = ['Too frequent', 'Not relevant', 'Never signed up', 'Other'];

const T = {
  en: {
    invalid: ['Invalid link', 'This unsubscribe link is invalid.'],
    error: ['Error', 'Something went wrong. Please try again.'],
    limited: ['Too many requests', 'Please try again later.'],
    confirmTitle: 'Unsubscribe?',
    confirmText: 'Confirm that you want to stop receiving the Chikielau newsletter.',
    confirmBtn: 'Unsubscribe',
    doneTitle: 'Unsubscribed',
    doneText: 'You have been unsubscribed from the Chikielau newsletter. Sorry to see you go!',
    goneTitle: 'Already unsubscribed',
    goneText: 'You are already unsubscribed from the Chikielau newsletter.',
    why: 'Mind telling us why? (optional)',
    reasons: ['Too many emails', 'Content not relevant', 'I never signed up', 'Other'],
    send: 'Send feedback',
    thanksTitle: 'Thank you',
    thanksText: 'Thanks for the feedback!'
  },
  es: {
    invalid: ['Enlace no válido', 'Este enlace para cancelar la suscripción no es válido.'],
    error: ['Error', 'Algo salió mal. Por favor intenta de nuevo.'],
    limited: ['Demasiadas solicitudes', 'Por favor intenta más tarde.'],
    confirmTitle: '¿Cancelar suscripción?',
    confirmText: 'Confirma que ya no quieres recibir el boletín de Chikielau.',
    confirmBtn: 'Cancelar suscripción',
    doneTitle: 'Suscripción cancelada',
    doneText: 'Te has desuscrito del boletín de Chikielau. ¡Lamentamos verte partir!',
    goneTitle: 'Ya estabas desuscrito',
    goneText: 'Ya estás desuscrito del boletín de Chikielau.',
    why: '¿Nos cuentas por qué? (opcional)',
    reasons: ['Demasiados correos', 'Contenido no relevante', 'Nunca me suscribí', 'Otro'],
    send: 'Enviar',
    thanksTitle: 'Gracias',
    thanksText: '¡Gracias por tu opinión!'
  }
};

/** Read email and token from the query string first, then the body. Works for JSON, form and one-click posts. */
function readCredentials(req) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const email = req.query?.email || body.email;
  const token = req.query?.token || body.token;
  if (typeof email !== 'string' || typeof token !== 'string' || !email || !token) return null;
  return { email: email.toLowerCase().trim(), token };
}

function actionUrl(email, token) {
  return `/api/newsletter-unsubscribe?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`;
}

function confirmPage(email, token, lang) {
  const t = T[lang];
  return shell(t.confirmTitle, `<p>${escapeHtml(t.confirmText)}</p>
<form method="post" action="${escapeHtml(actionUrl(email, token))}"><button class="btn" type="submit">${escapeHtml(t.confirmBtn)}</button></form>`, { lang });
}

function donePage(email, token, lang, alreadyGone) {
  const t = T[lang];
  if (alreadyGone) return page(t.goneTitle, t.goneText, lang);
  const options = REASONS.map((value, i) =>
    `<label><input type="radio" name="reason" value="${escapeHtml(value)}" required> <span>${escapeHtml(t.reasons[i])}</span></label>`).join('\n');
  return shell(t.doneTitle, `<p>${escapeHtml(t.doneText)}</p>
<p class="muted">${escapeHtml(t.why)}</p>
<form method="post" action="${escapeHtml(actionUrl(email, token))}">
<div class="opts">${options}</div>
<button class="btn" type="submit">${escapeHtml(t.send)}</button>
</form>`, { lang });
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  privatePage(res);
  const lang = pickLang(req);
  const t = T[lang];
  const wantsJson = String(req.headers?.['content-type'] || '').includes('application/json');
  const fail = (code, [title, text]) => wantsJson
    ? res.status(code).json({ error: text })
    : res.status(code).send(page(title, text, lang));

  const creds = readCredentials(req);
  if (!creds || !safeCompare(creds.token, makeUnsubToken(creds.email))) return fail(400, t.invalid);
  const { email, token } = creds;

  // GET only shows a confirmation form. Link scanners that prefetch the URL must not unsubscribe anyone.
  if (req.method === 'GET') return res.status(200).send(confirmPage(email, token, lang));

  try {
    const { success } = await ratelimit.limit(clientIp(req));
    if (!success) return fail(429, t.limited);
  } catch { /* an unsubscribe must never be blocked by a rate limiter outage */ }

  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    // Feedback form: store the reason only (no email), then thank the user.
    if (typeof body.reason === 'string' && body.reason) {
      if (REASONS.includes(body.reason)) {
        await redis.lpush('unsub-reasons', JSON.stringify({ reason: body.reason, date: new Date().toISOString() }));
        await redis.ltrim('unsub-reasons', 0, 499);
      }
      return wantsJson
        ? res.status(200).json({ success: true })
        : res.status(200).send(page(t.thanksTitle, t.thanksText, lang));
    }

    // Unsubscribe action: confirm form submit, or RFC 8058 one-click POST from the mail client.
    const exists = await redis.sismember('subscribers', email);
    if (exists) {
      await redis.srem('subscribers', email);
      await redis.del(`subscriber:${email}`);
    }
    return wantsJson
      ? res.status(200).json({ success: true })
      : res.status(200).send(donePage(email, token, lang, !exists));
  } catch (error) {
    console.error('Unsubscribe error:', error);
    return fail(500, t.error);
  }
}
