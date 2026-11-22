import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { escapeHtml } from './_lib/email.js';
import { clientIp, isValidEmail } from './_lib/config.js';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, '1 h'),
  prefix: 'contact',
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { success } = await ratelimit.limit(clientIp(req));
    if (!success) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { name, email, message, topic, hp_contact: honeypot } = body;

    // Honeypot: real visitors never fill this hidden field.
    if (typeof honeypot === 'string' && honeypot.trim()) {
      return res.status(200).json({ success: true, message: 'Message sent successfully' });
    }

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if ([name, email, message].some(v => typeof v !== 'string') || (topic !== undefined && typeof topic !== 'string')) {
      return res.status(400).json({ error: 'Invalid field type' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    if (name.length > 200 || email.length > 254 || message.length > 5000 || (topic && topic.length > 100)) {
      return res.status(400).json({ error: 'Input exceeds maximum length' });
    }

    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.default.createTransport({
      service: 'gmail',
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD }
    });

    // Subject is plain text: drop line breaks, do not HTML-escape
    const subjectTopic = topic ? topic.replace(/[\r\n]+/g, ' ').trim() : '';
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message);

    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: process.env.GMAIL_USER,
      replyTo: email,
      subject: `${subjectTopic ? `[${subjectTopic}] ` : ''}New Contact Form Message from ${name.replace(/[\r\n]+/g, ' ').trim()}`,
      text: `New Contact Form Submission\n\nName: ${name}\nEmail: ${email}${topic ? `\nTopic: ${topic}` : ''}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #C9A24A;">New Contact Form Submission</h2>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Name:</strong> ${safeName}</p>
            <p><strong>Email:</strong> ${safeEmail}</p>
            ${topic ? `<p><strong>Topic:</strong> ${escapeHtml(topic)}</p>` : ''}
            <p><strong>Message:</strong></p>
            <p style="white-space: pre-wrap;">${safeMessage}</p>
          </div>
          <p style="color: #666; font-size: 12px;">This message was sent from the contact form on chikielau.com</p>
        </div>
      `
    });

    return res.status(200).json({ success: true, message: 'Message sent successfully' });
  } catch (error) {
    console.error('Error sending email:', error);
    return res.status(500).json({ error: 'Failed to send message' });
  }
}
