# Audit Fix Plan

Source: audit of negative items. Numbers match the audit report (1 to 18 are high and medium items, L = low items).
Results are listed in the Result section at the end.

## Decisions taken

- No new runtime dependencies. `nodemailer` gets a patch bump (10.6.0 to 10.6.1).
- Server-rendered pages (unsubscribe, preferences, archive) stop using inline scripts and `onclick`. They use plain HTML forms and `<details>`. This removes the need for a custom CSP on those pages (item 7).
- Unsubscribe links stay non-expiring (CAN-SPAM needs them to work for 30 days or more). GET shows a confirmation form. Only POST unsubscribes (items 1 and 12).
- Tokens use `TOKEN_SECRET` when set and fall back to `ADMIN_SECRET`. Existing links keep working.
- The mail provider is not changed (needs your choice and a new dependency). Sending is made resumable and quota-safe instead (items 2 and 3).

## Backend

| # | Change | Files | Status |
|---|---|---|---|
| 1, 12 | POST `newsletter-unsubscribe` accepts `email` and `token` from the query string or body, handles RFC 8058 one-click (form body `List-Unsubscribe=One-Click`) and unsubscribes. GET renders a confirm form only. Reasons are posted by a plain form. Language comes from `Accept-Language`. | `api/newsletter-unsubscribe.js`, `api/_lib/pages.js` (new), `scripts/dev-server.js` (parse urlencoded) | DONE |
| 2 | Classify send errors. Only hard recipient rejections (`EENVELOPE`, SMTP 550 to 554 with rejected recipients) count towards removal. Quota, auth, timeout and 4xx errors are transient. Five consecutive failures abort the run. | `api/_lib/email.js` | DONE |
| 3 | Resumable send. Per-newsletter set `newsletter-sent:{id}` records recipients already sent. A time budget (50 s) stops the run with status `partial`. The cron and admin can resume. Status of `sent` only when nobody is left. | `api/_lib/email.js`, `api/cron-newsletter.js`, `api/admin/newsletters.js` | DONE |
| 4 | Per-newsletter lock `lock:send:{id}` so admin and cron cannot send the same newsletter at once. Admin send is rejected for `sent` or locked newsletters. | same | DONE |
| 5 | Privacy policy, cookie and storage notice, terms page (EN and ES), footer links, postal address env var in the email footer. Legal wording is a draft for you to review. | `privacy.html` (new), `js/translations.js`, `partials/footer.html`, `sitemap.xml`, `api/_lib/email.js`, `.env.example` | DONE |
| 6 | Add warning to Instagram docs. Remove the 1st-of-month double refresh by moving the GitHub backup to the 3rd. Optional deploy hook after token update. Account type check is yours. | `documentation/INSTAGRAM_SETUP.md`, `documentation/README.md`, `.github/workflows/refresh-instagram-token.yml`, `api/cron-refresh.js` | DONE |
| 7 | Remove per-function CSP overrides (no inline scripts remain). Tighten the global CSP (`base-uri`, `form-action`, `object-src`, drop unused `connect-src`). | `vercel.json`, API pages | DONE |
| 8 | Digest preference works. Newsletters get a `digest` flag (admin checkbox). Subscribers with `frequency=monthly` only get digest newsletters. | `api/_lib/email.js`, `api/admin/newsletters.js`, `admin.html`, `js/admin.js` | DONE |
| 9 | Subscribe: server-side resend cooldown (ignore client `resend`), identical response for new, pending and existing subscribers, rate limiter fails closed, honeypot. | `api/newsletter-subscribe.js`, `api/_lib/config.js` | DONE |
| 10 | CSV import: `maxDuration` 60, type checks, time budget with `remaining`, explicit consent flag from the admin UI. | `api/admin/subscribers.js`, `vercel.json`, `js/admin.js` | DONE |
| 11 | Admin auth: failed-attempt throttling per IP, `Origin` check on state-changing methods, method checked before auth on single-method routes. | `api/_lib/admin.js` (new), `api/_lib/config.js`, `api/admin/*` | DONE |
| 13 | Tracking pixel needs a signed token, stores a hash instead of the email, ignores test sends. | `api/_lib/email.js`, `api/newsletter-track.js` | DONE |
| 14 | Unsubscribe reasons stored without email, whitelisted, list trimmed to 500. Removed-bounces list trimmed. Deleting a newsletter also deletes its opens and sent set. | `api/newsletter-unsubscribe.js`, `api/_lib/email.js`, `api/admin/newsletters.js` | DONE |
| 15 | Scheduled time normalised to ISO on the server and sent as ISO by the admin UI. Cron compares dates, not strings. Cron frequency (every 6 h) is a plan decision for you. | `api/admin/newsletters.js`, `api/cron-newsletter.js`, `js/admin.js` | DONE |
| 16 | Method checks on `cron-refresh`, accurate comment in `refresh-token`. | `api/cron-refresh.js`, `api/refresh-token.js` | DONE |
| 17 | Contact: type validation (400 not 500), shared client IP helper, honeypot. | `api/contact.js`, `api/_lib/config.js` | DONE |

## Frontend and content

| # | Change | Files | Status |
|---|---|---|---|
| 18 | Delete dead `blog-post.html`, remove the archive URL from the sitemap. Reading status data and the commented cover path are yours to confirm. | `blog-post.html`, `sitemap.xml` | DONE |
| L1 | Modal: focus trap, focus restore, event-based success (no polling). | `js/script.js` | DONE |
| L2 | Translate hard-coded strings and server messages (new EN and ES keys). Map 400, 429 and 5xx to specific messages. Remove the resend link. | `js/script.js`, `js/pages.js`, `js/translations.js` | DONE |
| L3 | `hreflang`: not changed. The language switch is client-side with one URL per page, so there are no alternate URLs to declare. | none | DONE |
| L4 | JSON-LD on blog, shop, newsletter. Open Graph and noindex on 404. | `blog.html`, `shop.html`, `newsletter.html`, `404.html` | DONE |
| L5 | Brand palette in emails, server pages and admin toast. Archive font stack fixed. | `api/*`, `js/admin.js` | DONE |
| L6 | Shared page helper (DRY), method-first order. | `api/_lib/pages.js`, `api/admin/*` | DONE |
| L7 | Honeypot field in all newsletter and contact forms. | `partials/footer.html`, `index.html`, `contact.html`, `css/modules/extras.css`, bump `styles.min.css?v=` | DONE |
| L8 | Cache: images 1 day plus stale-while-revalidate. Fonts, CSS and JS stay immutable (versioned). | `vercel.json` | DONE |

## Repo, tests, docs

| # | Change | Files | Status |
|---|---|---|---|
| L9 | `"type": "module"`; rename CommonJS scripts to `.cjs`. Remove conflicting `minify:css` script. `nodemailer` 10.6.1. Untrack `.vscode`. | `package.json`, `scripts/*`, `tests/test-contrast.js` | DONE |
| L10 | New tests for unsubscribe, confirm, preferences, bounce classification, resumable send, tracking, admin guard, cron. CI workflow running `npm test`. | `tests/*`, `.github/workflows/test.yml` | DONE |
| L11 | Update steering and docs to match reality (fonts, colors, Redis, newsletter APIs, build step, versions). | `.kiro/steering/*`, `documentation/*` | DONE |

## Not changed (owner action)

- Instagram account type and token (item 6). Basic Display is retired, so you need a business or creator account on the Instagram API with Instagram Login.
- Mail provider. Gmail SMTP is capped at roughly 500 recipients a day. A transactional provider (Resend, Postmark, SES) is the real fix.
- Vercel plan and cron schedule (every 6 h needs Pro).
- Legal review of the privacy, cookie and terms text. Postal address value.
- Real data in `data/reading-status.json`. Unused images `BLACK LAU.jpg` and `logo-200.webp`. `about.jpeg` to WebP.
- Global steering rule that names `en.ts` and `es.ts` (outside this repo).

## Result

Verified: 
pm test 31 of 31 pass (was 11), 
pm audit 0 vulnerabilities, 
pm run test:contrast passes, 
pm run build is idempotent, link and i18n checks clean, dev server smoke test OK. Nothing was deployed.

Code done, with owner action still needed (marked PARTIAL):

- Item 5: privacy.html is a draft. Review the wording, and set MAIL_POSTAL_ADDRESS in Vercel. Until you do, emails show no address.
- Item 6: the code and docs are updated, but only you can confirm the Instagram account is a business or creator account.
- Item 15: cron stays every 6 hours. Hourly needs a Vercel plan decision.
- Item 18: dead page removed. Check data/reading-status.json is real, and decide what to do with the unused images.
- Items 1, 7 and 12 need one real request each on the deployed site (one-click unsubscribe from Gmail, /api/newsletter-unsubscribe page loads with working forms).
- First deploy after this change: TOKEN_SECRET must stay unset (or equal to ADMIN_SECRET), otherwise links already in subscribers' inboxes stop working.
- Cache versions were bumped (styles.min.css v31, script.js v7, 	ranslations.js v5, pages.js v6, instagram.js v2, dmin.js v3).

Not changed: mail provider, hreflang, 404 JSON-LD (the page is noindex), global steering rule that names en.ts and es.ts.
## Second review (self-check of the changes above)

Found and fixed:

- `/api/health` accepted `Bearer undefined` when `CRON_SECRET` was unset. It now requires the secret.
- The confirm link also changed state on GET, so mail scanners could confirm signups. It now shows a button and confirms on POST.
- The old email regex accepted markup such as `<svg/onload=x>@a.b`, which then reached the admin panel. All entry points now use `isValidEmail`.
- The honeypot field was named `website`, which browsers and password managers autofill. A real visitor could be dropped silently. Renamed to `hp_contact`.
- A failed confirmation email left the 5-minute cooldown in place. It is now released so the visitor can retry.
- On a resumed send, an address that was rejected was retried and counted again, so three resumes could remove it. Rejections are now recorded per newsletter.
- Token pages now send `Cache-Control: no-store` and `X-Robots-Tag: noindex`.
- `BASE_URL` parsing can no longer crash every function on a bad value. `partial` and `failed` statuses have admin badge styles. Admin reasons output never includes an email.

Checked: ESLint (`no-undef`, `no-unused-vars`) has 0 errors, `npm ci` is in sync, build is idempotent, and a jsdom run of the real front-end scripts shows correct success and error messages in English and Spanish and no runtime errors.

Known and not changed:

- `showError` in `script.js` looks for `.error-message` inside the input's parent, but the newsletter forms keep it outside, so the client-side "required" message never shows (browser validation covers it). This predates the audit.
- The tracking pixel URL still contains the recipient's address, so it appears in hosting logs.
- Older `unsub-reasons` entries in Redis still hold emails. They are no longer shown or written. Delete the key once if you want them gone.
- The admin secret still lives in `sessionStorage`.
- Contact email subjects HTML-escape the topic (predates the audit). The Instagram post aria-label is English only.
- Not verifiable here: CSP behaviour in real browsers, how Vercel parses form bodies, and Gmail's one-click handling. Check these after the first deploy.
