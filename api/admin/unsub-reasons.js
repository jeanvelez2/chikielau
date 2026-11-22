import { Redis } from '@upstash/redis';
import { requireAdmin } from '../_lib/admin.js';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!(await requireAdmin(req, res))) return;
  res.setHeader('Cache-Control', 'no-store');

  try {
    const raw = await redis.lrange('unsub-reasons', 0, 49);
    // Older entries may still carry an email. Never send it to the browser.
    const reasons = raw.map(r => {
      const e = typeof r === 'string' ? JSON.parse(r) : r;
      return { reason: e.reason, date: e.date };
    });
    return res.status(200).json({ success: true, reasons });
  } catch (error) {
    console.error('Unsub reasons error:', error);
    return res.status(500).json({ error: 'Failed to fetch reasons' });
  }
}
