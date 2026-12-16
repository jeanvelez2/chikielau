# Tech Stack

## Core Technologies

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (no frameworks)
- **Hosting**: Vercel (serverless platform)
- **Backend**: Vercel Serverless Functions (Node.js, ESM `export default`)
- **APIs**: Instagram API. Basic Display was retired by Meta in December 2024, so the account must be a business or creator account
- **Data**: Upstash Redis (subscribers, newsletters, rate limits, send progress)
- **Automation**: GitHub Actions token refresh backup (manual "Run workflow" only while the monthly schedule is off, see `.github/workflows/refresh-instagram-token.yml`)
- **Email**: Gmail SMTP via nodemailer

## Dependencies

- `nodemailer` (^10.6.1) - Email handling (contact form, newsletter)
- `@upstash/redis`, `@upstash/ratelimit` - Storage and rate limiting
- No frontend frameworks or build tools — plain HTML/CSS/JS served statically

## Vercel Configuration (`vercel.json`)

- Serverless functions in `/api` directory
- Instagram API function: 128MB memory, 10s max duration. Newsletter send, cron and CSV import: 60s
- CORS headers: `Access-Control-Allow-Origin: https://chikielau.com` on `/api/*`
- Global CSP: `script-src 'self'` (no inline scripts anywhere, including API-rendered pages). The only outside source allowed is `frame-src https://www.instagram.com`, for the About page collaboration viewer (`js/collab-embeds.js`), which loads a post only after the visitor presses a collaboration picture
- Cron jobs: `0 0 1 * *` runs `/api/cron-refresh`. Keep every schedule at once a day or less: on the free Hobby plan a more frequent cron fails the deployment (a test checks this). `/api/cron-newsletter` has **no cron while the newsletter is closed**. To launch the newsletter, add it back with a schedule your plan allows (`0 */6 * * *` needs Vercel Pro, `0 8 * * *` works on Hobby) The GitHub workflow refreshes the token on the 3rd so it never collides with the Vercel cron (Instagram only refreshes tokens older than 24 hours)

## Environment Variables

### Vercel
- `INSTAGRAM_ACCESS_TOKEN` - Instagram API long-lived token
- `CRON_SECRET` - Bearer token for cron endpoint auth
- `VERCEL_API_TOKEN` - For automated env var updates
- `VERCEL_PROJECT_ID` - Project identifier
- `VERCEL_TEAM_ID` - Team identifier (optional)
- `GMAIL_USER` - Gmail address for contact form
- `GMAIL_APP_PASSWORD` - Gmail app password (16-char)
- `INSTAGRAM_TOKEN_SECRET` - Secret for manual refresh endpoint
- `ADMIN_SECRET` - Admin panel secret
- `TOKEN_SECRET` - Optional signing key for email links (falls back to `ADMIN_SECRET`). Do not add or change it after emails were sent
- `MAIL_POSTAL_ADDRESS` - Postal address printed in newsletter emails
- `NEWSLETTER_SIGNUPS` - Set to `open` to accept new newsletter sign-ups. Unset means closed (`/api/newsletter-subscribe` returns 503). Confirm, preferences and unsubscribe keep working
- `VERCEL_DEPLOY_HOOK_URL` - Optional redeploy after the Instagram token env var changes
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` - Redis

### GitHub Secrets
- `CRON_SECRET` - Must match Vercel value
- `VERCEL_DEPLOYMENT_URL` - Production URL (e.g., `https://chikielau.com`)

## API Endpoints

| Endpoint | Method | Purpose | Auth |
|---|---|---|---|
| `/api/instagram` | GET | Fetch Instagram posts (default 6, max 25) | None |
| `/api/contact` | POST | Submit contact form → Gmail SMTP | None |
| `/api/cron-refresh` | GET/POST | Auto token refresh (Vercel Cron + GitHub Actions) | `Authorization: Bearer {CRON_SECRET}` |
| `/api/refresh-token` | POST | Manual token refresh | `x-refresh-secret` header |
| `/api/newsletter-subscribe` | POST | Start double opt-in (same reply for every address) | None, rate limited, honeypot |
| `/api/newsletter-confirm` | GET/POST | GET shows a confirm button. POST confirms the signup | Signed token |
| `/api/newsletter-unsubscribe` | GET/POST | GET shows a confirm form. POST unsubscribes (also RFC 8058 one-click) or stores a reason | Signed token |
| `/api/newsletter-preferences` | GET/POST | Frequency choice (every or monthly digest) | Signed token |
| `/api/newsletter-track` | GET | Open-tracking pixel | Signed token |
| `/api/newsletter-archive` | GET | Public archive of sent newsletters | None |
| `/api/cron-newsletter` | GET/POST | Send due scheduled newsletters and resume partial ones | `Authorization: Bearer {CRON_SECRET}` |
| `/api/admin/*` | GET/POST/PUT/DELETE | Subscribers, newsletters, stats | `x-admin-secret`, throttled |

## Common Commands

```bash
# Local development
npm i -g vercel
vercel dev          # http://localhost:3000

# Deploy
vercel --prod       # or push to main for auto-deploy
```

## Performance

- Client-side localStorage caching (1 hour for Instagram feed)
- CDN delivery via Vercel Edge Network
- `Cache-Control: s-maxage=3600, stale-while-revalidate` on Instagram API
- Lazy loading for images (`loading="lazy"`)
- No build step — zero bundle overhead
