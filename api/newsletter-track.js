import { createHash } from 'crypto';
import { Redis } from '@upstash/redis';
import { makeTrackToken } from './_lib/email.js';
import { safeCompare } from './_lib/config.js';

const redis = Redis.fromEnv();

const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const { id, e, t } = req.query;
  const valid = typeof id === 'string' && typeof e === 'string' && typeof t === 'string'
    && id && id !== 'test' && id.length <= 64 && e.length <= 254
    && safeCompare(t, makeTrackToken(id, e));

  if (valid) {
    try {
      // Store a hash of the address, not the address itself
      const who = createHash('sha256').update(e).digest('hex').slice(0, 24);
      const p = redis.pipeline();
      p.hincrby(`newsletter-opens:${id}`, 'total', 1);
      p.sadd(`newsletter-opens:${id}:unique`, who);
      await p.exec();
    } catch (err) {
      console.error('Track error:', err.message);
    }
  }

  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.status(200).send(pixel);
}
