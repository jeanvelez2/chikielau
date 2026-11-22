import { Redis } from '@upstash/redis';
import { adminAuth, clientIp } from './config.js';

const redis = Redis.fromEnv();
const MAX_FAILURES = 10;
const WINDOW_SECONDS = 900;

/**
 * Admin gate: throttles repeated failed attempts per IP, then checks credentials.
 * Sends the error response itself and returns false when the request must stop.
 * @param {import('http').IncomingMessage} req
 * @param {import('http').ServerResponse} res
 * @returns {Promise<boolean>}
 */
export async function requireAdmin(req, res) {
  const key = `admin-fail:${clientIp(req)}`;
  let failures = 0;
  try { failures = Number(await redis.get(key)) || 0; } catch { /* throttle is best effort */ }
  if (failures >= MAX_FAILURES) {
    res.status(429).json({ error: 'Too many failed attempts. Try again later.' });
    return false;
  }
  if (adminAuth(req)) return true;
  try {
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, WINDOW_SECONDS);
  } catch { /* ignore */ }
  res.status(401).json({ error: 'Unauthorized' });
  return false;
}
