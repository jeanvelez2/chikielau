import { Redis } from '@upstash/redis';
import { makeTrackToken } from './_lib/email.js';
import { safeCompare } from './_lib/config.js';

const redis = Redis.fromEnv();

const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  // id: newsletter, u: opaque recipient id (never the address), t: signature over both
  const { id, u, t } = req.query;
  const valid = typeof id === 'string' && typeof u === 'string' && typeof t === 'string'
    && id && id !== 'test' && id.length <= 64 && /^[0-9a-f]{24}$/.test(u)
    && safeCompare(t, makeTrackToken(id, u));

  if (valid) {
    try {
      const p = redis.pipeline();
      p.hincrby(`newsletter-opens:${id}`, 'total', 1);
      p.sadd(`newsletter-opens:${id}:unique`, u);
      await p.exec();
    } catch (err) {
      console.error('Track error:', err.message);
    }
  }

  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.status(200).send(pixel);
}
