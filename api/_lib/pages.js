import { BASE_URL } from './config.js';
import { escapeHtml } from './email.js';

/** Palette matches css/variables.css (night sky and parchment). */
export const COLORS = {
  bg: '#12101C',
  surface: '#231E33',
  border: '#322B47',
  gold: '#C9A24A',
  goldLight: '#E6CB86',
  text: '#EFE6D3',
  textSecondary: '#B9B6C9',
  textMuted: '#9C98B0',
  success: '#C9A24A'
};

export const PAGE_CSS = `*{box-sizing:border-box}
body{background:${COLORS.bg};color:${COLORS.text};font-family:'Source Sans 3','Helvetica Neue',Arial,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}
.box{text-align:center;max-width:500px;padding:40px}
.box h1{color:${COLORS.gold};font-family:Fraunces,Georgia,serif}
.box a{color:${COLORS.gold}}
.muted{color:${COLORS.textSecondary};font-size:14px}
.opts{display:flex;flex-direction:column;gap:8px;margin:20px 0;text-align:left}
.opts label{cursor:pointer;padding:8px 12px;border:1px solid ${COLORS.border};border-radius:4px}
.opts label:hover{border-color:${COLORS.gold}}
.opts input{margin-right:8px}
button.btn{background:${COLORS.gold};color:${COLORS.bg};border:none;padding:12px 28px;border-radius:4px;cursor:pointer;font-weight:bold;font-size:1rem}
button.btn:focus-visible,.box a:focus-visible,.opts input:focus-visible{outline:2px solid ${COLORS.goldLight};outline-offset:2px}`;

/**
 * Pick 'es' or 'en' from the Accept-Language header.
 * @param {import('http').IncomingMessage} req
 * @returns {'en'|'es'}
 */
export function pickLang(req) {
  const h = String(req.headers?.['accept-language'] || '').toLowerCase();
  return /^\s*es/.test(h) ? 'es' : 'en';
}

/**
 * Wrap a body fragment in the standard standalone page used by confirm, unsubscribe and preferences.
 * @param {string} title Plain text (escaped here)
 * @param {string} bodyHtml Trusted HTML fragment
 * @param {{lang?: 'en'|'es', back?: string}} [opts]
 */
export function shell(title, bodyHtml, opts = {}) {
  const lang = opts.lang || 'en';
  const back = opts.back || (lang === 'es' ? 'Volver a Chikielau' : 'Back to Chikielau');
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<meta name="robots" content="noindex">
<title>${escapeHtml(title)} - Chikielau</title>
<style>${PAGE_CSS}</style></head>
<body><main class="box">
<h1>${escapeHtml(title)}</h1>
${bodyHtml}
<p><a href="${BASE_URL}">&larr; ${escapeHtml(back)}</a></p>
</main></body></html>`;
}

/**
 * Simple message page.
 * @param {string} title @param {string} message @param {'en'|'es'} [lang]
 */
export function page(title, message, lang = 'en') {
  return shell(title, `<p>${escapeHtml(message)}</p>`, { lang });
}

/**
 * Headers for pages whose URL carries a token. Keep them out of caches and search results.
 * @param {import('http').ServerResponse} res
 */
export function privatePage(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
}
