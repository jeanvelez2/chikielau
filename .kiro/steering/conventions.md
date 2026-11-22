# Coding Conventions

## General Rules

- No bundlers or transpilers. Ship raw HTML/CSS/JS. `scripts/build.cjs` only concatenates CSS modules into `styles.css` and `styles.min.css` and injects the header/footer partials into pages. Run `npm run build` after editing `css/modules/*` or `partials/*`
- No frontend frameworks — vanilla JavaScript only
- Keep it simple: each file has a single clear responsibility
- All API functions use ESM (`export default async function handler(req, res)`). `package.json` sets `"type": "module"`, so Node scripts that use `require` must be named `.cjs`

## HTML

- All pages live in the project root (not in subdirectories)
- Every page includes `variables.css`, `styles.min.css` and `fonts.css` with cache-busting query strings (`?v=N`). `/css` and `/js` are served `immutable` for a year, so bump `?v=` on every page whenever the file changes (JS included)
- Scripts loaded at end of `<body>`: `translations.js` first, then `script.js`, then page-specific scripts
- Use `data-i18n` attributes for translatable text, `data-i18n-placeholder` for inputs, `data-i18n-aria` for accessibility labels
- Include Open Graph meta tags and Schema.org JSON-LD on every page
- Use semantic HTML5 elements (`<header>`, `<main>`, `<section>`, `<footer>`, `<nav>`)
- All images use `loading="lazy"` and descriptive `alt` text
- Forms include `.error-message` and `.success-message` elements for feedback
- Accessibility: `aria-expanded` on toggles, `aria-hidden` on modals, `aria-label` on icon links, `aria-invalid` on errored inputs

## CSS

- All design tokens defined in `variables.css` as CSS custom properties
- Never use hardcoded color/spacing values in `css/modules/*.css`. Always reference `var(--token-name)`
- Mobile-first: base styles for mobile, then `@media (min-width: 768px)`, `1024px`, `1440px`
- BEM-inspired naming: `.block`, `.block__element`, `.block--modifier`
- Use the defined z-index scale (`--z-index-dropdown` through `--z-index-tooltip`)
- Transitions use `--transition-speed` and `--transition-easing` variables
- When updating CSS, bump the `?v=` query string on all HTML pages that reference it

## JavaScript

- No `var` — use `const` by default, `let` when reassignment is needed
- Functions: camelCase. Classes: PascalCase. Constants: UPPER_SNAKE_CASE
- Wrap all initialization in `DOMContentLoaded` listener
- Guard DOM queries: check element existence before attaching listeners (`if (!el) return`)
- Use `localStorage` with try/catch wrappers (via `setStorage`/`getStorage` helpers)
- Translation-aware: use `window.languageManager.translate(key)` for dynamic text
- Async/await for all API calls, with try/catch error handling
- No console.log in production — use `console.error` or `console.warn` only for actual issues

## API Functions (Vercel Serverless)

- One function per file in `/api`
- Validate HTTP method first, return 405 for wrong methods
- Validate all input fields, return 400 with descriptive error messages
- Auth-protected endpoints check headers before any processing
- Return consistent JSON shape: `{ success: true, ... }` or `{ error: "message" }`
- Use `process.env` for all secrets — never hardcode credentials
- Dynamic imports for heavy modules (`await import('nodemailer')`)
- Admin routes call `requireAdmin` (`api/_lib/admin.js`), which throttles failed sign-ins per IP
- Pages rendered by the API use `api/_lib/pages.js`, plain HTML forms and no inline scripts or `onclick` (the global CSP is `script-src 'self'`)
- Anything that sends email must fail closed if the rate limiter is down. Unsubscribe must never be blocked
- Emails use the brand palette from `variables.css` (hex values live in `api/_lib/pages.js` and `api/_lib/email.js`)
- Log errors with `console.error` for Vercel function logs

## Translation Keys

- Dot-notation namespacing: `section.subsection.element` (e.g., `hero.title`, `form.error.required`)
- Run `npm run lint` and `npm test` before committing. CI runs both
- Both `en` and `es` keys must always be added together, in `js/translations.js`. Static legal pages use `data-lang-block="en"` and `"es"` blocks
- Never hardcode user-visible English in JS. Use `window.languageManager.translate(key, params)` and, for generated elements, `data-i18n` plus `data-i18n-params`
- HTML elements get `data-i18n="key"`, the default English text stays as innerHTML
