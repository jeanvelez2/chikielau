import { Redis } from '@upstash/redis';
import { sendNewsletter, SEND_BUDGET_MS } from './_lib/email.js';
import { safeCompare } from './_lib/config.js';

const redis = Redis.fromEnv();
const MIN_BUDGET_MS = 5000;
const isTrue = v => v === true || v === 'true' || v === 1 || v === '1';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const secret = process.env.CRON_SECRET;
  if (!secret || !safeCompare(req.headers.authorization || '', `Bearer ${secret}`)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Prevent duplicate work from concurrent cron invocations. Each newsletter also has its own send lock.
  const lockKey = 'lock:cron-newsletter';
  const locked = await redis.set(lockKey, Date.now(), { nx: true, ex: 300 });
  if (!locked) return res.status(200).json({ success: true, processed: 0, skipped: 'locked' });

  const started = Date.now();
  try {
    const ids = await redis.lrange('newsletters', 0, -1);
    const now = new Date();
    let processed = 0;

    for (const id of ids) {
      const budget = SEND_BUDGET_MS - (Date.now() - started);
      if (budget < MIN_BUDGET_MS) break;

      const nl = await redis.hgetall(`newsletter:${id}`);
      if (!nl || !nl.status) continue;

      // Due scheduled newsletters, plus ones left half-sent by a timeout or quota stop.
      // 'sending' with no live lock means a run died. sendNewsletter takes the lock, so a live run is never doubled.
      const due = nl.status === 'scheduled' && nl.scheduledAt && new Date(nl.scheduledAt) <= now;
      const resumable = nl.status === 'partial' || nl.status === 'sending';
      if (!due && !resumable) continue;

      try {
        await redis.hset(`newsletter:${id}`, { status: 'sending' });
        const result = await sendNewsletter(redis, id, String(nl.subject), String(nl.body), {
          preheader: nl.preheader ? String(nl.preheader) : undefined,
          footerMessage: nl.footerMessage ? String(nl.footerMessage) : undefined,
          digest: isTrue(nl.digest),
          budgetMs: budget
        });
        if (result.status !== 'locked') processed++;
        else if (nl.status !== 'sending') await redis.hset(`newsletter:${id}`, { status: nl.status });
      } catch (err) {
        console.error(`Failed to send newsletter ${id}:`, err);
        await redis.hset(`newsletter:${id}`, { status: 'partial' }).catch(() => {});
      }
    }

    return res.status(200).json({ success: true, processed });
  } catch (error) {
    console.error('Cron newsletter error:', error);
    return res.status(500).json({ error: 'Failed to process scheduled newsletters' });
  } finally {
    await redis.del(lockKey).catch(() => {});
  }
}
