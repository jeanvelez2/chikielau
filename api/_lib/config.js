import { timingSafeEqual } from 'crypto';

/** @type {string} Base URL: uses VERCEL_URL for previews, falls back to production */
export const BASE_URL = process.env.BASE_URL
  || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://chikielau.com');

/** Origins allowed to call state-changing admin routes from a browser. */
const ALLOWED_ORIGINS = new Set(['https://chikielau.com', 'https://www.chikielau.com']);
try { ALLOWED_ORIGINS.add(new URL(BASE_URL).origin); } catch { /* a malformed BASE_URL must not crash every function */ }

// Letters, digits and the usual local-part symbols. No angle brackets, quotes, spaces or backslashes.
const EMAIL_RE = /^[\p{L}\p{N}.!#$%&*+\/=?^_`{|}~-]+@[\p{L}\p{N}-]+(\.[\p{L}\p{N}-]+)+$/u;

/**
 * Validate an email address. Stricter than the old /\S+@\S+\.\S+/ check, which accepted markup such as <svg/onload=x>@a.b.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL_RE.test(value);
}

/** Timing-safe string comparison. Returns false if lengths differ. */
export function safeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/**
 * Best-effort client IP. Vercel sets x-forwarded-for and x-real-ip itself,
 * so these cannot be spoofed by the caller on the platform.
 * @param {import('http').IncomingMessage} req
 * @returns {string}
 */
export function clientIp(req) {
  const real = req.headers?.['x-real-ip'];
  if (typeof real === 'string' && real) return real.trim();
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim();
  return 'unknown';
}

/**
 * Verify admin secret, plus Origin and CSRF header for state-changing methods.
 * A missing Origin header is allowed (non-browser clients such as curl), a present
 * Origin must be one of ours.
 * @param {import('http').IncomingMessage} req
 * @returns {boolean}
 */
export function adminAuth(req) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret || !safeCompare(req.headers['x-admin-secret'] || '', secret)) return false;
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin;
    if (origin && !ALLOWED_ORIGINS.has(origin)) return false;
    const csrf = req.headers['x-csrf-token'];
    if (!csrf || csrf.length < 16) return false;
  }
  return true;
}
