import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { makeConfirmToken, createTransporter, escapeHtml } from './_lib/email.js';
import { BASE_URL, clientIp, isValidEmail } from './_lib/config.js';

const redis = Redis.fromEnv();
const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, '1 h'),
  prefix: 'newsletter',
});

const RESEND_COOLDOWN_SECONDS = 300;
const GENERIC_MESSAGE = 'Check your email to confirm your subscription!';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // New sign-ups stay closed until the owner sets NEWSLETTER_SIGNUPS=open. Confirming and unsubscribing are not affected.
  if (process.env.NEWSLETTER_SIGNUPS !== 'open') {
    return res.status(503).json({ error: 'Newsletter sign-up is closed' });
  }

  // This endpoint sends email, so a rate limiter outage must not leave it open.
  try {
    const { success } = await ratelimit.limit(clientIp(req));
    if (!success) return res.status(429).json({ error: 'Too many requests' });
  } catch (err) {
    console.error('Rate limiter unavailable:', err.message);
    return res.status(503).json({ error: 'Service temporarily unavailable' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { email, source, hp_contact: honeypot } = body;
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Valid email required' });
  }

  // Honeypot: real visitors never see or fill this field. Answer like a success so bots learn nothing.
  if (typeof honeypot === 'string' && honeypot.trim()) {
    return res.status(200).json({ success: true, message: GENERIC_MESSAGE });
  }

  const lower = email.toLowerCase();
  const safeSource = typeof source === 'string' ? source.slice(0, 30) : 'unknown';

  try {
    // Same answer for new, pending and already-subscribed addresses, so the form cannot be used to probe the list.
    const exists = await redis.sismember('subscribers', lower);
    if (exists) return res.status(200).json({ success: true, message: GENERIC_MESSAGE });

    // At most one confirmation email per address every few minutes, whatever the client asks for.
    const first = await redis.set(`confirm-cooldown:${lower}`, '1', { nx: true, ex: RESEND_COOLDOWN_SECONDS });
    if (!first) return res.status(200).json({ success: true, message: GENERIC_MESSAGE });

    const token = makeConfirmToken(lower);
    await redis.set(`pending:${lower}`, JSON.stringify({ token, source: safeSource }), { ex: 86400 });

    const confirmUrl = `${BASE_URL}/api/newsletter-confirm?email=${encodeURIComponent(lower)}&token=${token}`;
    const transporter = await createTransporter();

    await transporter.sendMail({
      from: `"Chikielau" <${process.env.GMAIL_USER}>`,
      replyTo: process.env.GMAIL_USER,
      to: lower,
      subject: 'Confirm your subscription to Chikielau',
      text: `Welcome to Chikielau!\n\nClick the link below to confirm your newsletter subscription:\n${confirmUrl}\n\nThis link expires in 24 hours. If you didn't request this, ignore this email.\n\n---\nchikielau.com`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #12101C; color: #EFE6D3; padding: 30px; border-radius: 8px;">
          <h1 style="color: #C9A24A; font-family: Georgia, serif; text-align: center;">Welcome to Chikielau!</h1>
          <p style="line-height: 1.6; text-align: center;">Click the button below to confirm your newsletter subscription.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${escapeHtml(confirmUrl)}" style="background-color: #C9A24A; color: #12101C; padding: 12px 32px; border-radius: 4px; text-decoration: none; font-weight: bold; display: inline-block;">Confirm Subscription</a>
          </div>
          <p style="color: #B9B6C9; font-size: 12px; text-align: center;">This link expires in 24 hours. If you didn't request this, ignore this email.</p>
          <hr style="border: 1px solid #322B47; margin: 30px 0;">
          <p style="color: #B9B6C9; font-size: 12px; text-align: center;">
            <a href="${BASE_URL}" style="color: #C9A24A;">chikielau.com</a> &middot;
            <a href="https://instagram.com/chikielau" style="color: #B9B6C9;">Instagram</a> &middot;
            <a href="https://tiktok.com/@chikielau" style="color: #B9B6C9;">TikTok</a> &middot;
            <a href="https://goodreads.com/chikielau" style="color: #B9B6C9;">Goodreads</a>
          </p>
        </div>
      `
    });

    return res.status(200).json({ success: true, message: GENERIC_MESSAGE });
  } catch (error) {
    console.error('Newsletter subscribe error:', error);
    // Let the visitor retry right away if the email could not be sent
    await redis.del(`confirm-cooldown:${lower}`).catch(() => {});
    return res.status(500).json({ error: 'Failed to subscribe' });
  }
}
