# Product Overview

Chikielau is a bilingual (EN/ES) dark-themed website about books and book club events, with a celestial aesthetic, hosted at chikielau.com. The site features book club events with photos, a live Instagram feed integration, a contact form and legal pages. Book reviews and the newsletter are built but currently hidden.

## Core Features

- Events: an events index (`events.html`) and a detail page per event, with a photo viewer. New events are added to the index list (see the comment in `events.html`)
- Live Instagram feed (6 posts default, configurable up to 25) with client-side caching (1 hour)
- Automatic Instagram token refresh via Vercel Cron (monthly) + GitHub Actions backup
- Book reviews (12 pages in `reviews/`) are **offline**: redirected to the home page in `vercel.json` and removed from the sitemap and feed. Steps to bring them back are in `documentation/REVIEW_DISCLOSURE_CHECKLIST.md` (kept local, see below)
- Newsletter signup (footer form + timed/scroll-triggered modal) is built but **hidden**; no launch planned yet
- Contact form with Gmail SMTP email delivery via nodemailer, with a privacy note above the submit button
- Legal pages in EN and ES: Privacy & Cookies, Terms of Use, Accessibility, plus `.well-known/security.txt` (`npm run build` renews its `Expires` date when fewer than 90 days remain; commit the change)
- Bilingual support (English/Spanish) with `data-i18n` attributes and localStorage persistence
- Animated starfield background
- SEO: Open Graph meta tags, Schema.org JSON-LD structured data

## Brand Identity

- Dark celestial theme with gold accents
- Night sky and parchment. Typography: Fraunces (headings), Source Sans 3 (body), both self-hosted in `assets/fonts/`
- Colors are defined in `css/variables.css` and listed in `design.md`

## Pages

- `index.html` — Homepage: hero with her portrait and a "Join the book club" button, a meet-the-owner section with the purpose points, event highlight, Instagram feed, connect strip. No hand-maintained review lists
- `book-clubs.html` - The monthly Book Club Extravaganza: five sections, a photo wall that opens in the photo viewer, and how to join (via the club Instagram). Linked from the header "Book clubs" tab. Photos live in `assets/images/book-clubs/web/`
- `events.html` - Events index, newest first. Linked from the header "Events" tab
- `blog.html` - Review listing with genre filter and search. Redirected to the home page while reviews are offline
- `reviews/*.html` — One page per book review. Offline (redirected)
- `privacy.html`, `terms.html`, `accessibility.html` — Legal pages, each with EN and ES blocks. Linked from the footer on every page
- `shop.html` / `shop-full.html` - Hidden and `noindex` until there are real products. Not in the nav or sitemap
- `about.html` — Bio, reading stats, collaborations (six Instagram posts)
- `contact.html` — Contact form
- `newsletter.html` — Newsletter page
- `book-club-extravaganza.html` — Event page for the Book Club Extravaganza: April 19, 2026 at Studio 1756 in Santurce, then June and July 2026 follow-up events. Teaser on the homepage. Photos live in `assets/images/events/book-club-extravaganza/web/`

## Social Presence

- Instagram: @chikielau
- TikTok: @chikielau
- Goodreads: chikielau

## Local-only documents

The repository is public. These files in `documentation/` hold internal legal notes and a photo audit that names people, so they are kept **untracked and listed in `.gitignore`**, and must not be committed. Put new private notes in `documentation/private/` or name them `*.private.md`: `LEGAL_REVIEW_BRIEF.md`, `EVENT_PHOTO_AUDIT.md`, `PHOTO_CONSENT_TEMPLATES.md`, `REVIEW_DISCLOSURE_CHECKLIST.md`.
