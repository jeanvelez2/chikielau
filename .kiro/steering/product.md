# Product Overview

Chikielau is a bilingual (EN/ES) dark-themed book review website with a celestial aesthetic, hosted at chikielau.com. The site features book reviews with star ratings, a live Instagram feed integration, newsletter signup, and a contact form.

## Core Features

- Book reviews with 5-star rating system across fiction, fantasy, historical fiction, and sci-fi
- Live Instagram feed (6 posts default, configurable up to 25) with client-side caching (1 hour)
- Automatic Instagram token refresh via Vercel Cron (monthly) + GitHub Actions backup
- Newsletter signup (footer form + timed/scroll-triggered modal)
- Contact form with Gmail SMTP email delivery via nodemailer
- Bilingual support (English/Spanish) with `data-i18n` attributes and localStorage persistence
- Animated starfield background
- SEO: Open Graph meta tags, Schema.org JSON-LD structured data

## Brand Identity

- Dark celestial theme with gold accents
- Night sky and parchment. Typography: Fraunces (headings), Source Sans 3 (body), both self-hosted in `assets/fonts/`
- Colors are defined in `css/variables.css` and listed in `design.md`

## Pages

- `index.html` — Homepage: hero, featured reviews, Instagram feed, newsletter modal
- `blog.html` - Review listing with genre filter and search (`?genre=`, `?q=`)
- `reviews/*.html` — One page per book review
- `privacy.html` — Privacy and cookie notice (EN and ES blocks)
- `shop.html` / `shop-full.html` - Hidden and `noindex` until there are real products. Not in the nav or sitemap
- `about.html` — Bio, reading stats, favorite genres
- `contact.html` — Contact form
- `newsletter.html` — Newsletter page
- `book-club-extravaganza.html` — Event page for the April 19, 2026 Book Club Extravaganza (Studio 1756, Santurce). Teaser on the homepage. Photos live in `assets/images/events/book-club-extravaganza/web/`

## Social Presence

- Instagram: @chikielau
- TikTok: @chikielau
- Goodreads: chikielau
