import { Redis } from '@upstash/redis';
import { makeConfirmToken, createTransporter, escapeHtml } from './_lib/email.js';
import { BASE_URL, safeCompare } from './_lib/config.js';
import { page, shell, pickLang, privatePage } from './_lib/pages.js';

const redis = Redis.fromEnv();

const T = {
  en: {
    invalid: ['Invalid link', 'This confirmation link is invalid or has expired.'],
    expired: ['Link expired', 'This confirmation link has expired. Please subscribe again.'],
    error: ['Error', 'Something went wrong. Please try again.'],
    already: ['Already confirmed!', 'You are already subscribed to the Chikielau newsletter.'],
    askTitle: 'Confirm your subscription',
    askText: 'One more step: confirm that you want to receive the Chikielau newsletter.',
    askBtn: 'Confirm subscription',
    doneTitle: 'Subscription confirmed!',
    doneText: 'You are now subscribed to the Chikielau newsletter. Welcome!'
  },
  es: {
    invalid: ['Enlace no válido', 'Este enlace de confirmación no es válido o ha caducado.'],
    expired: ['Enlace caducado', 'Este enlace de confirmación ha caducado. Por favor suscríbete de nuevo.'],
    error: ['Error', 'Algo salió mal. Por favor intenta de nuevo.'],
    already: ['¡Ya confirmado!', 'Ya estás suscrito al boletín de Chikielau.'],
    askTitle: 'Confirma tu suscripción',
    askText: 'Un paso más: confirma que quieres recibir el boletín de Chikielau.',
    askBtn: 'Confirmar suscripción',
    doneTitle: '¡Suscripción confirmada!',
    doneText: 'Ya estás suscrito al boletín de Chikielau. ¡Bienvenida!'
  }
};

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  privatePage(res);
  const lang = pickLang(req);
  const t = T[lang];

  const { email, token } = req.query;
  if (typeof email !== 'string' || typeof token !== 'string' || !email || !token) {
    return res.status(400).send(page(...t.invalid, lang));
  }

  const lower = email.toLowerCase().trim();
  if (!safeCompare(token, makeConfirmToken(lower))) {
    return res.status(400).send(page(...t.invalid, lang));
  }

  try {
    const pending = await redis.get(`pending:${lower}`);
    if (!pending) {
      const exists = await redis.sismember('subscribers', lower);
      if (exists) return res.status(200).send(page(...t.already, lang));
      return res.status(400).send(page(...t.expired, lang));
    }

    // GET only shows a button. Mail scanners that open links must not confirm a signup on the person's behalf.
    if (req.method === 'GET') {
      const action = `/api/newsletter-confirm?email=${encodeURIComponent(lower)}&token=${encodeURIComponent(token)}`;
      return res.status(200).send(shell(t.askTitle, `<p>${escapeHtml(t.askText)}</p>
<form method="post" action="${escapeHtml(action)}"><button class="btn" type="submit">${escapeHtml(t.askBtn)}</button></form>`, { lang }));
    }

    let source = 'unknown';
    if (typeof pending === 'object' && pending !== null) {
      source = pending.source || 'unknown';
    } else if (typeof pending === 'string') {
      try { source = JSON.parse(pending).source || 'unknown'; } catch { /* legacy */ }
    }
    await redis.del(`pending:${lower}`);
    await redis.sadd('subscribers', lower);
    await redis.hset(`subscriber:${lower}`, { email: lower, subscribedAt: new Date().toISOString(), source });

    try {
      const transporter = await createTransporter();
      await transporter.sendMail({
        from: `"Chikielau" <${process.env.GMAIL_USER}>`,
        replyTo: process.env.GMAIL_USER,
        to: lower,
        subject: 'Welcome to Chikielau! \u{1F4DA}',
        text: `Welcome to Chikielau!\n\nYou're now subscribed to our newsletter. Expect book reviews, reading recommendations, and literary discoveries delivered to your inbox.\n\nHappy reading!\n\n---\nchikielau.com`,
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#12101C;color:#EFE6D3;padding:30px;border-radius:8px;">
          <h1 style="color:#C9A24A;font-family:Georgia,serif;text-align:center;">Welcome to Chikielau! \u{1F4DA}</h1>
          <p style="line-height:1.6;text-align:center;">You're now subscribed to our newsletter. Expect book reviews, reading recommendations, and literary discoveries delivered to your inbox.</p>
          <p style="line-height:1.6;text-align:center;">Happy reading!</p>
          <hr style="border:1px solid #322B47;margin:30px 0;">
          <p style="color:#B9B6C9;font-size:12px;text-align:center;">
            <a href="${BASE_URL}" style="color:#C9A24A;">chikielau.com</a> &middot;
            <a href="https://instagram.com/chikielau" style="color:#B9B6C9;">Instagram</a> &middot;
            <a href="https://tiktok.com/@chikielau" style="color:#B9B6C9;">TikTok</a> &middot;
            <a href="https://goodreads.com/chikielau" style="color:#B9B6C9;">Goodreads</a>
          </p></div>`
      });
    } catch (e) { console.error('Welcome email failed:', e.message); }

    return res.status(200).send(page(t.doneTitle, t.doneText, lang));
  } catch (error) {
    console.error('Confirm error:', error);
    return res.status(500).send(page(...t.error, lang));
  }
}
