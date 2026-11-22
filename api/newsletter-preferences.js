import { Redis } from '@upstash/redis';
import { makeUnsubToken, escapeHtml } from './_lib/email.js';
import { safeCompare } from './_lib/config.js';
import { page, shell, pickLang, privatePage } from './_lib/pages.js';

const redis = Redis.fromEnv();

const T = {
  en: {
    invalid: ['Invalid link', 'This link is invalid.'],
    notSubscribed: ['Not subscribed', 'You are not currently subscribed.'],
    error: ['Error', 'Something went wrong. Please try again.'],
    title: 'Email preferences',
    intro: 'Choose how often you would like to hear from us:',
    every: 'Every newsletter',
    monthly: 'Monthly digest only',
    save: 'Save preferences',
    savedTitle: 'Preferences saved',
    savedText: 'Your email preferences were updated.'
  },
  es: {
    invalid: ['Enlace no válido', 'Este enlace no es válido.'],
    notSubscribed: ['No suscrito', 'Actualmente no estás suscrito.'],
    error: ['Error', 'Algo salió mal. Por favor intenta de nuevo.'],
    title: 'Preferencias de correo',
    intro: 'Elige con qué frecuencia quieres saber de nosotros:',
    every: 'Todos los boletines',
    monthly: 'Solo el resumen mensual',
    save: 'Guardar preferencias',
    savedTitle: 'Preferencias guardadas',
    savedText: 'Tus preferencias de correo se actualizaron.'
  }
};

function prefsPage(email, token, current, lang) {
  const t = T[lang];
  const action = `/api/newsletter-preferences?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`;
  return shell(t.title, `<p class="muted">${escapeHtml(t.intro)}</p>
<form method="post" action="${escapeHtml(action)}">
<div class="opts">
  <label><input type="radio" name="frequency" value="every" ${current === 'monthly' ? '' : 'checked'}> ${escapeHtml(t.every)}</label>
  <label><input type="radio" name="frequency" value="monthly" ${current === 'monthly' ? 'checked' : ''}> ${escapeHtml(t.monthly)}</label>
</div>
<button class="btn" type="submit">${escapeHtml(t.save)}</button>
</form>`, { lang });
}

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
  if (!safeCompare(token, makeUnsubToken(lower))) return res.status(400).send(page(...t.invalid, lang));

  try {
    const exists = await redis.sismember('subscribers', lower);
    if (!exists) return res.status(400).send(page(...t.notSubscribed, lang));

    if (req.method === 'GET') {
      const sub = await redis.hgetall(`subscriber:${lower}`) || {};
      return res.status(200).send(prefsPage(lower, token, sub.frequency || 'every', lang));
    }

    const frequency = req.body && typeof req.body === 'object' ? req.body.frequency : undefined;
    if (!['every', 'monthly'].includes(frequency)) {
      return res.status(400).send(page('Error', 'Invalid frequency', lang));
    }
    await redis.hset(`subscriber:${lower}`, { frequency });
    return res.status(200).send(page(t.savedTitle, t.savedText, lang));
  } catch (error) {
    console.error('Preferences error:', error);
    return res.status(500).send(page(...t.error, lang));
  }
}
