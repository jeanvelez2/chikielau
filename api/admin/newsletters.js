import { Redis } from '@upstash/redis';
import { requireAdmin } from '../_lib/admin.js';
import { isValidEmail } from '../_lib/config.js';
import { sendNewsletter, buildEmail, createTransporter } from '../_lib/email.js';

const redis = Redis.fromEnv();

const EDIT_LOCKED = ['sent', 'sending', 'partial'];
const isTrue = v => v === true || v === 'true' || v === 1 || v === '1';
const isText = (v, max) => typeof v === 'string' && v.length <= max;

/** Run a (possibly resumed) send and shape the JSON response. */
async function runSend(res, id, nl) {
  await redis.hset(`newsletter:${id}`, { status: 'sending' });
  const result = await sendNewsletter(redis, id, String(nl.subject), String(nl.body), {
    preheader: nl.preheader ? String(nl.preheader) : undefined,
    footerMessage: nl.footerMessage ? String(nl.footerMessage) : undefined,
    digest: isTrue(nl.digest)
  });
  if (result.status === 'locked') {
    return res.status(409).json({ error: 'A send for this newsletter is already running' });
  }
  return res.status(200).json({ success: true, id, sentTo: result.total, sentNow: result.sent, remaining: result.remaining, status: result.status });
}

export default async function handler(req, res) {
  if (!['GET', 'POST', 'PUT', 'DELETE'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed' });
  if (!(await requireAdmin(req, res))) return;
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    try {
      const ids = await redis.lrange('newsletters', 0, -1);
      const pipeline = redis.pipeline();
      for (const id of ids) pipeline.hgetall(`newsletter:${id}`);
      const results = ids.length ? await pipeline.exec() : [];
      const newsletters = [];
      for (let i = 0; i < ids.length; i++) {
        if (results[i]) newsletters.push({ id: ids[i], ...results[i] });
      }
      return res.status(200).json({ success: true, newsletters });
    } catch (error) {
      console.error('List newsletters error:', error);
      return res.status(500).json({ error: 'Failed to fetch newsletters' });
    }
  }

  const input = req.body && typeof req.body === 'object' ? req.body : {};

  if (req.method === 'POST') {
    const { subject, body, send, scheduledAt, testEmail, preheader, footerMessage, digest } = input;
    if (!subject || !body) return res.status(400).json({ error: 'Subject and body required' });
    if (!isText(subject, 200) || !isText(body, 50000)) return res.status(400).json({ error: 'Subject and body must be text within the length limits' });
    if (preheader !== undefined && !isText(preheader, 300)) return res.status(400).json({ error: 'Invalid preheader' });
    if (footerMessage !== undefined && !isText(footerMessage, 500)) return res.status(400).json({ error: 'Invalid footer message' });

    if (testEmail) {
      if (!isValidEmail(testEmail)) return res.status(400).json({ error: 'Invalid test email' });
      try {
        const transporter = await createTransporter();
        const { html, text } = buildEmail(subject, body, testEmail, 'test', { preheader, footerMessage });
        await transporter.sendMail({
          from: `"Chikielau" <${process.env.GMAIL_USER}>`,
          replyTo: process.env.GMAIL_USER,
          to: testEmail,
          subject: `[TEST] ${subject}`,
          html,
          text
        });
        return res.status(200).json({ success: true, message: 'Test email sent' });
      } catch (err) {
        console.error('Test email error:', err);
        return res.status(500).json({ error: 'Failed to send test email' });
      }
    }

    try {
      const id = Date.now().toString(36);
      let status = 'draft';
      let scheduledIso;
      if (scheduledAt) {
        const d = new Date(scheduledAt);
        if (isNaN(d.getTime()) || d <= new Date()) return res.status(400).json({ error: 'Scheduled time must be a valid future date' });
        scheduledIso = d.toISOString();
        status = 'scheduled';
      } else if (send) status = 'sending';

      const newsletter = { subject, body, createdAt: new Date().toISOString(), status };
      if (scheduledIso) newsletter.scheduledAt = scheduledIso;
      if (preheader) newsletter.preheader = preheader;
      if (footerMessage) newsletter.footerMessage = footerMessage;
      if (isTrue(digest)) newsletter.digest = 'true';

      await redis.hset(`newsletter:${id}`, newsletter);
      await redis.lpush('newsletters', id);

      if (send && !scheduledIso) return await runSend(res, id, newsletter);

      return res.status(200).json({ success: true, id });
    } catch (error) {
      console.error('Create newsletter error:', error);
      return res.status(500).json({ error: 'Failed to create newsletter' });
    }
  }

  if (req.method === 'PUT') {
    const { id, subject, body, send, retryFailed, preheader, footerMessage, digest } = input;
    if (!id || typeof id !== 'string' || id.length > 64) return res.status(400).json({ error: 'Newsletter ID required' });
    if ((subject !== undefined && !isText(subject, 200)) || (body !== undefined && !isText(body, 50000))
      || (preheader !== undefined && !isText(preheader, 300)) || (footerMessage !== undefined && !isText(footerMessage, 500))) {
      return res.status(400).json({ error: 'Invalid input' });
    }

    try {
      const existing = await redis.hgetall(`newsletter:${id}`);
      if (!existing || !Object.keys(existing).length) return res.status(404).json({ error: 'Newsletter not found' });

      if (retryFailed) {
        if (!existing.failedTo) return res.status(400).json({ error: 'No failed recipients' });
        const failedEmails = typeof existing.failedTo === 'string' ? JSON.parse(existing.failedTo) : existing.failedTo;
        const transporter = await createTransporter();
        let retrySent = 0;
        const stillFailed = [];
        for (const email of failedEmails) {
          try {
            const { html, text, unsubUrl } = buildEmail(String(existing.subject), String(existing.body), email, id, { preheader: existing.preheader, footerMessage: existing.footerMessage });
            await transporter.sendMail({ from: `"Chikielau" <${process.env.GMAIL_USER}>`, replyTo: process.env.GMAIL_USER, to: email, subject: String(existing.subject), html, text, headers: { 'List-Unsubscribe': `<${unsubUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } });
            await redis.sadd(`newsletter-sent:${id}`, email);
            await redis.srem(`newsletter-failed:${id}`, email);
            retrySent++;
          } catch { stillFailed.push(email); }
        }
        const updates = { sentTo: String(await redis.scard(`newsletter-sent:${id}`)) };
        if (stillFailed.length > 0) updates.failedTo = JSON.stringify(stillFailed);
        else await redis.hdel(`newsletter:${id}`, 'failedTo');
        await redis.hset(`newsletter:${id}`, updates);
        return res.status(200).json({ success: true, retrySent, stillFailed: stillFailed.length });
      }

      if (send && existing.status === 'sent') return res.status(400).json({ error: 'Newsletter already sent' });

      const wantsEdit = subject || body || preheader !== undefined || footerMessage !== undefined || digest !== undefined;
      if (wantsEdit && EDIT_LOCKED.includes(existing.status)) {
        return res.status(400).json({ error: 'Cannot edit a newsletter once sending has started' });
      }

      if (!send && existing.status === 'scheduled' && existing.scheduledAt) {
        const timeUntil = new Date(existing.scheduledAt) - new Date();
        if (timeUntil < 300000 && timeUntil > 0) return res.status(400).json({ error: 'Cannot edit: scheduled to send within 5 minutes' });
      }

      const updates = {};
      if (subject) updates.subject = subject;
      if (body) updates.body = body;
      if (preheader !== undefined) updates.preheader = preheader;
      if (footerMessage !== undefined) updates.footerMessage = footerMessage;
      if (digest !== undefined) updates.digest = isTrue(digest) ? 'true' : 'false';
      if (Object.keys(updates).length) await redis.hset(`newsletter:${id}`, updates);

      if (send) {
        const nl = await redis.hgetall(`newsletter:${id}`);
        return await runSend(res, id, nl);
      }

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Update newsletter error:', error);
      return res.status(500).json({ error: 'Failed to update' });
    }
  }

  // DELETE
  const { id } = input;
  if (!id || typeof id !== 'string' || id.length > 64) return res.status(400).json({ error: 'Newsletter ID required' });
  try {
    if (await redis.exists(`lock:send:${id}`)) return res.status(409).json({ error: 'Cannot delete while a send is running' });
    await redis.lrem('newsletters', 0, id);
    await redis.del(`newsletter:${id}`, `newsletter-sent:${id}`, `newsletter-failed:${id}`, `newsletter-opens:${id}`, `newsletter-opens:${id}:unique`);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Delete newsletter error:', error);
    return res.status(500).json({ error: 'Failed to delete' });
  }
}
