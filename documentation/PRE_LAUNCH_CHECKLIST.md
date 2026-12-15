# Pre-launch Checklist

Written after the audit fixes (commit `1f1059b`). Nothing here has been implemented yet.
Part A needs code changes. Parts B to F are settings, content and checks you do yourself.

Legend: **Blocker** = fix before public traffic. **Should** = fix before or soon after launch. **Later** = optional.
Effort: S under 1 hour, M a few hours, L a day or more.

---

## Part A. Code changes

### Blockers

**A1. Placeholder "Buy" links (S to M, Blocker) [DONE: review and shop buttons now open an Amazon or Bookshop.org search for the ISBN or title. Replace with your own affiliate links when you have them]**
- Found: every review page has two buy buttons with `href="#"` (Amazon and Bookshop.org), 24 in total. `shop-full.html` has 12 more `Buy Now` buttons with `href="#"`. Clicking them does nothing.
- Change: replace each `#` with the real URL, or remove the buttons you have no link for. Affiliate links use `rel="sponsored noopener noreferrer"`.
- Files: `reviews/*.html` (12), `shop-full.html`, `css/modules/*` only if buttons are removed.
- Decision for you: the real URLs (or which reviews get no buy button).

**A2. Navigation points to "coming soon" pages while the real pages are hidden (M, Blocker) [DONE: /blog-full now redirects to /blog, Shop is hidden and noindex, the newsletter page is a real sign-up page]**
- Found: the header links to `blog.html` and `shop.html`, which only say "Coming Soon". The real listings (`blog-full.html`, `shop-full.html`) are reachable only from review pages. `newsletter.html` also says "coming soon" although the newsletter is live.
- Options for the blog (pick one):
  1. Make `blog-full.html` the blog. Add a 301 `/blog.html` to `/blog-full` in `vercel.json`, point nav, sitemap and links at it, delete `blog.html`.
  2. Keep the coming-soon page and add a link to the reviews list on it.
- Shop: either hide it (remove from `partials/header.html`, `sitemap.xml`, 404 page, home links) until the buy links are real, or launch `shop-full.html` after A1.
- Newsletter: rewrite `newsletter.html` as a real sign-up page that explains what subscribers get and links the archive.
- Files: `partials/header.html`, `blog.html`, `shop.html`, `newsletter.html`, `sitemap.xml`, `vercel.json`, `index.html`, `about.html`, `404.html`, `js/translations.js` (new copy, EN and ES), then `npm run build` and bump `?v=`.

**A3. Affiliate and sponsorship disclosure (S, Blocker if you use affiliate links) [DONE: not needed while the links are plain search links. Add a disclosure when you add affiliate tags]**
- Change: add a short disclosure above the buy buttons on reviews and on the shop page, with EN and ES text (`data-i18n`). Also tell readers in `privacy.html` or on the About page if a book was gifted.
- Files: `reviews/*.html`, `shop-full.html`, `js/translations.js`.

### Should

**A4. Fix the missing "required" message on newsletter forms (S) [DONE]**
- Found: `showError` and `clearError` in `js/script.js` look for `.error-message` inside the input's parent. In the newsletter forms the span is outside `.form-group`, so the message never appears. Browser validation hides this today.
- Change: fall back to `input.form.querySelector('.error-message')`. Add a test in a DOM-based check or keep the jsdom smoke test used in the review.
- Files: `js/script.js`, bump `script.js?v=` on every page.

**A5. Remove the recipient's email from the tracking pixel URL (S to M) [DONE: pixel URL now carries an opaque id]**
- Found: `/api/newsletter-track?id=..&e=<email>&t=..` puts the address into hosting logs.
- Change: use an opaque id `u` (first 24 hex of HMAC of the email) in place of `e`, and sign `id` plus `u`. The unique-opens set already stores the hash.
- Files: `api/_lib/email.js`, `api/newsletter-track.js`, `tests/api.test.js`.
- Note: pixels in emails already sent keep the old format. Keep the old branch for about 90 days, then remove it.

**A6. Delete old unsubscribe reasons that still hold emails (S)**
- Found: entries written before the fix still contain `email` in the Redis list `unsub-reasons`.
- Change: either delete the key once in the Upstash console, or add a one-time admin action that rewrites the list without emails.
- Files: none for the console route.

**A7. Optimise images (M) [DONE: about image is responsive WebP. Unused images left for you to delete]**
- Found: `about.jpeg` is 262 KB. `BLACK LAU.jpg` (340 KB) and `logo-200.webp` are not referenced anywhere.
- Change: convert `about.jpeg` to WebP at 1x and 2x with a `srcset`, keep `width` and `height`. Delete the two unused files after you confirm you don't need `BLACK LAU.jpg` as a source.
- Files: `assets/images/*`, `about.html`.
- Tooling: `npx sharp-cli` (nothing added to `package.json`).

**A8. Per-page social preview images (M)**
- Found: all 21 pages share `og-image.jpg`.
- Change: give each review its cover as `og:image` and `twitter:image` (1200x630). Needs cover images from you.
- Files: `reviews/*.html`, `assets/images/covers/*`.

**A9. Domain and crawl settings in `vercel.json` (S) [DONE]**
- Change: add `X-Robots-Tag: noindex` for `/admin.html` and `/api/(.*)` token pages. Optionally add a host redirect `www.chikielau.com` to the apex (the Vercel domain settings can do this without code).
- Remove `Disallow: /admin.html` from `robots.txt` if you add the header, since it only advertises the path.
- Files: `vercel.json`, `robots.txt`.

**A10. Translate the remaining English strings (S) [DONE]**
- Found: Instagram post `aria-label` ("View Instagram post: ...") and the fallback alt "Instagram post" are English only.
- Files: `js/instagram.js`, `js/translations.js`.

**A11. Contact email subject (S) [DONE]**
- Found: `api/contact.js` HTML-escapes the topic inside a plain-text subject, so `&` shows as `&amp;`.
- Change: strip line breaks from the topic and use it unescaped in the subject. Keep the escape in the HTML body.
- Files: `api/contact.js`, `tests/api.test.js`.

**A12. Add lint to the repo and CI (S) [DONE]**
- Change: add an ESLint config and a CI step. This adds one **dev dependency** (`eslint`), so it needs your approval.
- Files: `eslint.config.js`, `package.json`, `.github/workflows/test.yml`.

**A13. Wider test coverage (M) [DONE: no DOM test for script.js, that needs jsdom as a new dev dependency]**
- Missing: `newsletter-archive`, `instagram`, `cron-refresh`, `admin/subscribers` (import and delete), `admin/unsub-reasons`, and a DOM test for `script.js`.
- Files: `tests/*`.

### Later

**A14. Switch the mail provider (M to L)**
- Why: Gmail SMTP is capped at about 500 recipients a day, sends as `@gmail.com`, and is not meant for bulk mail.
- Change: replace `createTransporter` with a transactional provider (Resend, Postmark or SES). Adds a dependency or SMTP credentials. Sending is already resumable, so the swap is contained in `api/_lib/email.js`, `api/contact.js` and the confirm and subscribe routes.
- Decision for you: which provider and sending domain.

**A15. Better email layout (M)**
- Change: table-based layout and `color-scheme` meta so Outlook and dark modes render well. Spanish footer text for Spanish subscribers (needs a stored language per subscriber).
- Files: `api/_lib/email.js`, `api/newsletter-subscribe.js`.

**A16. Admin sign-in (M to L)**
- Today: one shared secret kept in `sessionStorage`, with throttling per IP.
- Better: protect `/admin.html` and `/api/admin/*` with Vercel Authentication or Cloudflare Access (no code), or move to an HttpOnly cookie session.

**A17. Analytics (S)**
- Optional privacy-friendly script (Plausible or Cloudflare Web Analytics). Needs a CSP change (`script-src`) and an update to `privacy.html` and the cookie notice.

**A18. Spanish search visibility (L)**
- The language switch is client-side, so search engines see English only. Real `/es/` pages with `hreflang` would fix that. Large change, only worth it if Spanish search traffic matters.

**A19. Generate `sitemap.xml` in the build (S)**
- Today `lastmod` dates are typed by hand. The build could write them from file dates.
- Files: `scripts/build.cjs`.

---

## Part B. Vercel, GitHub and accounts (you)

- [ ] **Blocker:** set production env vars: `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_SECRET`, `CRON_SECRET`, `INSTAGRAM_TOKEN_SECRET`, `INSTAGRAM_ACCESS_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `MAIL_POSTAL_ADDRESS`.
- [ ] **Blocker:** secrets are random and at least 32 hex characters. `TOKEN_SECRET` stays unset (or equal to `ADMIN_SECRET`).
- [ ] **Blocker:** `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID` (and `VERCEL_TEAM_ID` if used) are set, and the token is limited to this project.
- [ ] GitHub secrets `CRON_SECRET` (same value as Vercel) and `VERCEL_DEPLOYMENT_URL` are set.
- [ ] Optional: `VERCEL_DEPLOY_HOOK_URL` created and set.
- [ ] To open newsletter sign-ups, set `NEWSLETTER_SIGNUPS=open` in Vercel. Unset means closed, which matches the privacy page today.
- [x] The newsletter cron is removed from `vercel.json` while the newsletter is closed, so the free Hobby plan can deploy. When you launch the newsletter, add `/api/cron-newsletter` back (`0 */6 * * *` needs Pro, `0 8 * * *` works on Hobby).
- [ ] Custom domain, HTTPS, and `www` to apex redirect work.
- [ ] First CI run on GitHub is green.
- [x] `git log --all -- .env` shows nothing (checked December 2026: no env file was ever committed, and a scan for common secret patterns found none). Still rotate any secret that was ever shared in chat, screenshots or commits.

## Part C. Instagram and email setup (you)

- [ ] **Blocker:** account is a business or creator account and the token comes from Instagram API with Instagram Login. `/api/instagram` returns posts on production. If not, hide the feed section until it does.
- [ ] Token refresh works: run the GitHub workflow manually once and read the result. Then turn the monthly schedule back on (uncomment the `schedule:` lines in `.github/workflows/refresh-instagram-token.yml`).
- [ ] SPF, DKIM and DMARC records exist for the sending domain.
- [ ] Test newsletter sent to your own Gmail, Outlook and Apple Mail addresses. Not in spam, renders in light and dark mode.
- [ ] Gmail's own Unsubscribe button works. The link in the email body shows a confirm button and unsubscribes.
- [ ] Preferences page saves "monthly", and a regular newsletter skips that address.
- [ ] Subscribe, confirm (button), welcome email: whole flow works from the footer form and the modal.

## Part D. Content and legal (you)

- [ ] **Blocker:** review `privacy.html` (my draft, not legal advice). Add terms if you collect more than newsletter emails.
- [ ] **Blocker:** `data/reading-status.json` is real (currently "42 of 52 books" and a placeholder cover).
- [ ] Review text, ratings, dates and ISBNs on all 12 reviews are final.
- [ ] Decide if the Shop launches (needs real products or links).
- [ ] Contact messages reach a mailbox you read, and you know how to answer a data request (see `privacy.html`).
- [ ] Spanish copy read by a native speaker, including the privacy page.

## Part E. Operations (you)

- [ ] Upstash daily backups on (see `documentation/REDIS_BACKUP.md`).
- [ ] Uptime check on `/api/health` with `Authorization: Bearer <CRON_SECRET>`.
- [ ] Vercel alerts for function errors.
- [ ] Submit `sitemap.xml` in Google Search Console. Confirm `/admin.html` is not indexed.
- [ ] Open Graph and Twitter previews checked in the platform debuggers.
- [ ] Do not submit the domain to the HSTS preload list unless every subdomain will stay on HTTPS (the header already says `preload`).

## Part F. Quality checks (you, or I can script some)

- [ ] Lighthouse mobile on home and one review (target 90 or more for performance, accessibility and best practices).
- [ ] Keyboard-only pass: menu, language toggle, newsletter modal (focus stays inside, Escape closes), forms.
- [ ] Screen reader pass on the modal and form messages.
- [ ] Contrast check in light mode (`npm run test:contrast` covers the tokens).
- [ ] iPhone Safari, Android Chrome and a throttled connection.
- [ ] Browser console shows no CSP errors on any page, including the unsubscribe, preferences and archive pages.
- [ ] Spanish end to end: forms, error messages, privacy page, unsubscribe page.

---

## Suggested order

1. A1, A2, A3 (content and links), together with D and the Instagram check in C.
2. Part B and C setup, then a full newsletter test.
3. A4 to A11 in one pass, then `npm run build`, bump `?v=` values, run `npm test`.
4. Part E and F, then launch.
5. A12 to A19 after launch, A14 first if the list grows.
