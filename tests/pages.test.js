// Static checks for the HTML pages, the translations and the sitemap. No browser needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const withoutComments = (html) => html.replace(/<!--[\s\S]*?-->/g, '');

const rootPages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
const reviewPages = fs.readdirSync(path.join(ROOT, 'reviews')).filter((f) => f.endsWith('.html')).map((f) => `reviews/${f}`);
const pages = [...rootPages, ...reviewPages].map((file) => ({ file, html: withoutComments(read(file)) }));

const translationsSource = read('js/translations.js').match(/const translations = (\{[\s\S]*?\n\});\s*\n\s*\/\/ Language Manager/);
const translations = vm.runInNewContext(`(${translationsSource[1]})`);

const isExternal = (url) => /^(https?:|mailto:|tel:|data:|javascript:|#)/i.test(url);

function localTargets(page) {
  const urls = [];
  for (const match of page.html.matchAll(/\s(?:href|src)="([^"]+)"/g)) urls.push(match[1]);
  for (const match of page.html.matchAll(/\ssrcset="([^"]+)"/g)) {
    match[1].split(',').forEach((candidate) => urls.push(candidate.trim().split(/\s+/)[0]));
  }
  return urls
    .filter((url) => !isExternal(url))
    .map((url) => url.split(/[?#]/)[0])
    .filter((url) => path.extname(url) && !url.startsWith('/api/'));
}

function resolveTarget(page, url) {
  const base = url.startsWith('/') ? ROOT : path.join(ROOT, path.dirname(page.file));
  return path.join(base, url);
}

test('translations: English and Spanish have the same keys', () => {
  const en = Object.keys(translations.en);
  const es = Object.keys(translations.es);
  assert.deepEqual(en.filter((k) => !es.includes(k)), [], 'keys missing in es');
  assert.deepEqual(es.filter((k) => !en.includes(k)), [], 'keys missing in en');
});

test('every data-i18n key used by a page exists in both languages', () => {
  const missing = [];
  for (const page of pages) {
    for (const match of page.html.matchAll(/\sdata-i18n(?:-aria|-placeholder)?="([^"]+)"/g)) {
      const key = match[1];
      if (!translations.en[key] || !translations.es[key]) missing.push(`${page.file}: ${key}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('local links, scripts, styles and images point at files that exist', () => {
  const missing = [];
  for (const page of pages) {
    for (const url of localTargets(page)) {
      if (!fs.existsSync(resolveTarget(page, url))) missing.push(`${page.file}: ${url}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('in-page anchors have a matching id', () => {
  const broken = [];
  for (const page of pages) {
    for (const match of page.html.matchAll(/\shref="#([^"]+)"/g)) {
      if (!page.html.includes(`id="${match[1]}"`)) broken.push(`${page.file}: #${match[1]}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('no tag has an odd number of double quotes (unescaped quote inside an attribute)', () => {
  const broken = [];
  for (const page of pages) {
    const markup = page.html.replace(/<script[\s\S]*?<\/script>/g, '');
    for (const match of markup.matchAll(/<[a-zA-Z][^>]*>/g)) {
      if ((match[0].match(/"/g) || []).length % 2) broken.push(`${page.file}: ${match[0].slice(0, 80)}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('ids are unique on each page', () => {
  const duplicates = [];
  for (const page of pages) {
    const ids = [...page.html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => duplicates.push(`${page.file}: ${id}`));
  }
  assert.deepEqual(duplicates, []);
});

test('JSON-LD blocks are valid JSON', () => {
  const invalid = [];
  for (const page of pages) {
    for (const match of page.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        JSON.parse(match[1]);
      } catch (error) {
        invalid.push(`${page.file}: ${error.message}`);
      }
    }
  }
  assert.deepEqual(invalid, []);
});

test('CSP: no inline scripts or inline event handlers', () => {
  const found = [];
  for (const page of pages) {
    for (const match of page.html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>/g)) found.push(`${page.file}: ${match[0]}`);
    const markup = page.html.replace(/<script[\s\S]*?<\/script>/g, '');
    if (/<[^>]*\son[a-z]+="/i.test(markup)) found.push(`${page.file}: inline event handler`);
  }
  assert.deepEqual(found, []);
});

test('every image has an alt attribute', () => {
  const missing = [];
  for (const page of pages) {
    for (const match of page.html.matchAll(/<img[^>]*>/g)) {
      if (!/\salt="/.test(match[0])) missing.push(`${page.file}: ${match[0].slice(0, 80)}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('cache-busting: a shared CSS or JS file has the same ?v= on every page', () => {
  const versions = new Map();
  for (const page of pages) {
    for (const match of page.html.matchAll(/(?:href|src)="((?:\.\.\/)?(?:css|js)\/[^"?]+)\?v=(\d+)"/g)) {
      const asset = match[1].replace(/^\.\.\//, '');
      if (!versions.has(asset)) versions.set(asset, new Map());
      versions.get(asset).set(match[2], [...(versions.get(asset).get(match[2]) || []), page.file]);
    }
  }
  const mixed = [...versions].filter(([, byVersion]) => byVersion.size > 1).map(([asset, byVersion]) => `${asset}: ${[...byVersion.keys()].join(' vs ')}`);
  assert.deepEqual(mixed, []);
});

const sitemapSource = () => read('sitemap.xml');
const activeSitemap = () => sitemapSource().replace(/<!--[\s\S]*?-->/g, '');

test('sitemap is well-formed: comments are balanced and every <url> is closed', () => {
  const raw = sitemapSource();
  assert.equal((raw.match(/<!--/g) || []).length, (raw.match(/-->/g) || []).length, 'unbalanced XML comment markers');
  const active = activeSitemap();
  assert.ok(!/<!--|-->/.test(active), 'stray comment marker');
  assert.equal((active.match(/<url>/g) || []).length, (active.match(/<\/url>/g) || []).length, 'unbalanced <url> tags');
  const locs = [...active.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(new Set(locs).size, locs.length, 'duplicate URLs');
  assert.ok(raw.trim().endsWith('</urlset>'), 'file ends with </urlset>');
});

test('sitemap: every active URL points at an existing page and noindex pages are not listed', () => {
  const urls = [...activeSitemap().matchAll(/<loc>https:\/\/chikielau\.com\/([^<]*)<\/loc>/g)].map((m) => m[1] || 'index.html');
  const problems = [];
  for (const url of urls) {
    if (!fs.existsSync(path.join(ROOT, url))) problems.push(`missing file: ${url}`);
    else if (/<meta name="robots" content="[^"]*noindex/i.test(read(url))) problems.push(`noindex page in sitemap: ${url}`);
  }
  assert.deepEqual(problems, []);
});

test('sitemap does not list URLs that vercel.json redirects away', () => {
  const redirected = (JSON.parse(read('vercel.json')).redirects || [])
    .map((r) => r.source)
    .filter((source) => /^\/[\w./-]*$/.test(source) && source !== '/')
    .map((source) => source.replace(/^\//, '').replace(/\.html$/, ''));
  const listed = [...activeSitemap().matchAll(/<loc>https:\/\/chikielau\.com\/([^<]*)<\/loc>/g)].map((m) => m[1].replace(/\.html$/, ''));
  assert.deepEqual(listed.filter((url) => redirected.includes(url)), [], 'sitemap lists redirected URLs');
});

test('no HEIC or other non-web image formats ship inside assets/', () => {
  const found = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(heic|heif|tiff?|bmp|raw|dng)$/i.test(entry.name)) found.push(path.relative(ROOT, full));
    }
  };
  walk(path.join(ROOT, 'assets'));
  assert.deepEqual(found, []);
});

test('event page: published, photos have alt text and size, viewer links work', () => {
  const html = read('book-club-extravaganza.html');
  assert.ok(!/noindex/i.test(html), 'event page must not be noindex');
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'exactly one h1');
  assert.match(activeSitemap(), /book-club-extravaganza\.html/);

  const photos = [...html.matchAll(/<img[^>]*events\/[^>]*>/g)].map((m) => m[0]);
  assert.ok(photos.length >= 15, 'gallery photos are present');
  for (const tag of photos) {
    assert.match(tag, /\salt="[^"]{10,}"/, `alt text missing or too short: ${tag.slice(0, 80)}`);
    assert.match(tag, /\swidth="\d+"\s+height="\d+"/, `width and height missing: ${tag.slice(0, 80)}`);
  }

  const links = [...html.matchAll(/class="event-gallery__link" href="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(links.length, 17);
  links.forEach((href) => assert.ok(fs.existsSync(path.join(ROOT, href)), `viewer image missing: ${href}`));
  assert.ok(html.includes('id="eventLightbox"'), 'viewer dialog is present');
  assert.ok(html.includes('js/event-gallery.js'), 'viewer script is loaded');

  // The removal note belongs below the buttons, not inside the flex row of buttons
  const actions = html.match(/<div class="event-cta__actions">([\s\S]*?)<\/div>/);
  assert.ok(actions, 'closing block has an actions row');
  assert.ok(!actions[1].includes('event-cta__note'), 'removal note is outside the actions row');

  // Instagram post links open safely in a new tab
  const posts = [...html.matchAll(/<a [^>]*href="(https:\/\/www\.instagram\.com\/p\/[^"?]+\/)"[^>]*>/g)];
  assert.equal(posts.length, 3, 'three Instagram post links');
  posts.forEach((m) => assert.match(m[0], /target="_blank" rel="noopener noreferrer"/));

  // Event structured data carries the fields search engines ask for
  const event = JSON.parse(html.match(/<script type="application\/ld\+json">\s*(\{[\s\S]*?"@type": "Event"[\s\S]*?)<\/script>/)[1]);
  assert.equal(event.name, 'Book Club Extravaganza');
  assert.match(event.startDate, /^2026-04-19T13:00:00-04:00$/);
  assert.match(event.endDate, /^2026-04-19T17:00:00-04:00$/);
  assert.ok(event.location.address.streetAddress && event.location.address.postalCode, 'full street address');
  assert.ok(event.organizer && event.organizer.name, 'organizer');
  assert.ok(event.image, 'image');
});

// ---- Events index, Events tab, club Instagram link, heading order ----

test('nav: every page with a header has the Events tab, highlighted on the event pages', () => {
  const problems = [];
  for (const page of pages) {
    if (!page.html.includes('<header class="site-header">')) continue;
    if (!/<a href="(?:\.\.\/)?events\.html" class="nav-link(?: active)?" data-i18n="nav\.events"/.test(page.html)) {
      problems.push(`${page.file}: Events tab missing`);
    }
  }
  for (const file of ['events.html', 'book-club-extravaganza.html']) {
    const page = pages.find((p) => p.file === file);
    if (!page.html.includes('class="nav-link active" data-i18n="nav.events"')) problems.push(`${file}: Events tab not highlighted`);
  }
  assert.deepEqual(problems, []);
});

test('events page: one h1, entries link to existing pages, JSON-LD and sitemap list the same events', () => {
  const html = pages.find((p) => p.file === 'events.html').html;
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'exactly one h1');
  const hrefs = [...html.matchAll(/class="events-index__link" href="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length >= 1, 'at least one event is listed');
  const sitemap = activeSitemap();
  assert.match(sitemap, /<loc>https:\/\/chikielau\.com\/events\.html<\/loc>/, 'events.html is in the sitemap');
  for (const href of hrefs) {
    assert.ok(fs.existsSync(path.join(ROOT, href)), `event page missing: ${href}`);
    assert.ok(sitemap.includes(`/${href}</loc>`), `event page not in the sitemap: ${href}`);
  }
  const collection = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1]))
    .find((json) => json['@type'] === 'CollectionPage');
  assert.ok(collection, 'CollectionPage JSON-LD is present');
  const listed = collection.mainEntity.itemListElement.map((item) => item.url.replace('https://chikielau.com/', ''));
  assert.deepEqual(listed, hrefs, 'JSON-LD lists the same events, in the same order, as the page');
});

test('club Instagram link: in every footer, About and Contact, and opens safely', () => {
  const CLUB = 'https://www.instagram.com/bookclub.extravaganza3/';
  const problems = [];
  for (const page of pages) {
    const anchors = [...page.html.matchAll(/<a [^>]*>/g)].map((m) => m[0]).filter((tag) => tag.includes(`href="${CLUB}"`));
    const needed = page.html.includes('class="site-footer"') ? 1 : 0;
    const expected = ['about.html', 'contact.html', 'book-clubs.html'].includes(page.file) ? needed + 1 : needed;
    if (anchors.length !== expected) problems.push(`${page.file}: expected ${expected} club links, found ${anchors.length}`);
    const full = [...page.html.matchAll(/<a [^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]).filter((a) => a.includes(`href="${CLUB}"`));
    anchors.forEach((tag, i) => {
      if (!/target="_blank"/.test(tag) || !/rel="noopener noreferrer"/.test(tag)) problems.push(`${page.file}: club link opens unsafely`);
      // The name comes from aria-label, or from the visible text when there is no aria-label
      const visibleText = (full[i] || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      if (!/aria-label="[^"]{10,}"/.test(tag) && visibleText.length < 10) problems.push(`${page.file}: club link has no accessible name`);
    });
  }
  assert.deepEqual(problems, []);
});

test('event pages: heading levels never skip a level', () => {
  const problems = [];
  for (const file of ['events.html', 'book-club-extravaganza.html', 'book-clubs.html']) {
    const html = pages.find((p) => p.file === file).html;
    const main = html.match(/<main[\s\S]*?<\/main>/)[0];
    const levels = [...main.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    if (levels[0] !== 1) problems.push(`${file}: main does not start with an h1`);
    levels.forEach((level, i) => {
      if (i > 0 && level > levels[i - 1] + 1) problems.push(`${file}: h${levels[i - 1]} is followed by h${level}`);
    });
  }
  assert.deepEqual(problems, []);
});
test('club Instagram link: the visible label is part of the accessible name in both languages', () => {
  for (const lang of ['en', 'es']) {
    const label = translations[lang]['social.club.label'].toLowerCase();
    const name = translations[lang]['aria.follow.instagram.club'].toLowerCase();
    assert.ok(name.includes(label), `${lang}: accessible name "${name}" must contain the visible label "${label}"`);
  }
  for (const file of ['partials/footer.html', 'about.html']) {
    const html = withoutComments(read(file));
    assert.ok(/<span data-i18n="social\.club\.label">Book Club Extravaganza on Instagram<\/span>/.test(html), `${file}: visible club label is missing`);
  }
});
test('home page: simple and self-updating, with one clear next step', () => {
  const html = pages.find((p) => p.file === 'index.html').html;
  const main = html.match(/<main[\s\S]*?<\/main>/)[0];
  assert.ok(!/latest-reviews|featured-review|review-row/.test(main), 'no hand-maintained review lists on the home page');
  assert.ok(/<a href="book-clubs\.html" class="btn-gold"/.test(main), 'hero has the join-the-book-club button');
  assert.ok(/<a href="events\.html" class="text-link"[^>]*data-i18n="hero\.btn\.events"/.test(main), 'hero still links to the events');
  const portraits = [...main.matchAll(/<img[^>]*assets\/images\/home\/web\/[^>]*>/g)].map((m) => m[0]);
  assert.equal(portraits.length, 2, 'two portraits: hero and meet section');
  for (const tag of portraits) {
    assert.match(tag, /\salt="[^"]{15,}"/, 'portrait has a description');
    assert.match(tag, /\swidth="\d+"\s+height="\d+"/, 'portrait has width and height');
    for (const file of [...tag.matchAll(/assets\/images\/home\/web\/[^\s,"]+/g)].map((m) => m[0])) assert.ok(fs.existsSync(path.join(ROOT, file)), `portrait file missing: ${file}`);
  }
  assert.ok(/<section class="home-meet"/.test(main) && (main.match(/class="home-meet__point"/g) || []).length === 3, 'meet section with the three purpose points');
  assert.ok(main.includes('id="instagram-feed"'), 'Instagram feed container is present');
  assert.ok(/href="events\.html" data-i18n="event\.teaser\.all"/.test(main), 'event highlight links to the full events list');
  assert.ok(/href="contact\.html"/.test(main) && /href="about\.html"/.test(main), 'connect strip links to Contact and About');
  assert.equal((main.match(/<h1[\s>]/g) || []).length, 1, 'exactly one h1');
  assert.equal((main.match(/class="btn-gold"/g) || []).length, 2, 'only two gold buttons: the hero event button and the Instagram follow');
});
// ---- Terms, privacy photos section, security.txt, disclosure ----

test('terms page: English and Spanish blocks, Puerto Rico law, linked from every footer, in the sitemap', () => {
  const html = read('terms.html');
  assert.equal((html.match(/data-lang-block="(en|es)"/g) || []).length, 2, 'one English and one Spanish block');
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 2, 'one h1 per language block');
  assert.match(html, /laws of Puerto Rico/);
  assert.match(html, /leyes de Puerto Rico/);
  assert.match(activeSitemap(), /<loc>https:\/\/chikielau\.com\/terms\.html<\/loc>/);
  const missing = pages.filter((p) => p.html.includes('class="site-footer"') && !/href="(?:\.\.\/)?terms\.html"/.test(p.html)).map((p) => p.file);
  assert.deepEqual(missing, [], 'pages with a footer but no Terms link');
});

test('privacy page: covers event photos in both languages', () => {
  const html = read('privacy.html');
  assert.match(html, /<h2>Photos from events<\/h2>/);
  assert.match(html, /<h2>Fotos de eventos<\/h2>/);
});

test('security.txt: has a contact and an expiry date that is still in the future', () => {
  const text = read('.well-known/security.txt');
  assert.match(text, /^Contact: https:\/\/chikielau\.com\/[^\s]+$/m, 'Contact field');
  const expires = text.match(/^Expires: (\S+)$/m);
  assert.ok(expires, 'Expires field');
  assert.ok(new Date(expires[1]).getTime() > Date.now(), `security.txt expired on ${expires[1]}. Renew it.`);
});

test('review pages: every review carries the free-books disclosure', () => {
  const missing = pages.filter((p) => p.file.startsWith('reviews/') && !/class="post-disclosure"/.test(p.html)).map((p) => p.file);
  assert.deepEqual(missing, []);
});
test('accessibility page: English and Spanish blocks, in the sitemap, linked from every footer', () => {
  const html = read('accessibility.html');
  assert.equal((html.match(/data-lang-block="(en|es)"/g) || []).length, 2, 'one English and one Spanish block');
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 2, 'one h1 per language block');
  assert.match(html, /<h2>Report a barrier<\/h2>/);
  assert.match(html, /<h2>Reportar una barrera<\/h2>/);
  assert.match(activeSitemap(), /<loc>https:\/\/chikielau\.com\/accessibility\.html<\/loc>/);
  const missing = pages.filter((p) => p.html.includes('class="site-footer"') && !/href="(?:\.\.\/)?accessibility\.html"/.test(p.html)).map((p) => p.file);
  assert.deepEqual(missing, [], 'pages with a footer but no Accessibility link');
});
test('skip link: translated on every page that has one', () => {
  // admin.html is not a public page: its skip link has its own target and it loads no translations
  const problems = pages.filter((p) => p.file !== 'admin.html' && /class="skip-link"/.test(p.html) && !/class="skip-link" data-i18n="skip\.link"/.test(p.html)).map((p) => p.file);
  assert.deepEqual(problems, []);
  assert.ok(translations.es['skip.link'] && translations.es['skip.link'] !== translations.en['skip.link'], 'Spanish text differs from English');
});
test('forms: the contact form and the newsletter page tell people what happens to their data', () => {
  const contact = pages.find((p) => p.file === 'contact.html').html;
  assert.match(contact, /<form[\s\S]*class="form-note"[\s\S]*href="privacy\.html"[\s\S]*<\/form>|class="form-note"[\s\S]*href="privacy\.html"[\s\S]*Send Message/, 'contact form has a privacy note before the submit button');
  assert.ok(translations.es['contact.form.privacy'], 'Spanish note exists');
  const newsletter = pages.find((p) => p.file === 'newsletter.html').html;
  assert.match(newsletter, /newsletter-page__note[\s\S]*href="privacy\.html"/, 'newsletter page note links to privacy');
  // The hidden footer form carries the note too, so it is there when it is restored
  assert.match(read('partials/footer.html'), /class="form-note"/, 'footer newsletter form has the note');
});

test('privacy page: has a children section in both languages', () => {
  const html = read('privacy.html');
  assert.match(html, /<h2>Children<\/h2>/);
  assert.match(html, /<h2>Menores<\/h2>/);
});
test('terms page: says which language version controls', () => {
  const html = read('terms.html');
  assert.match(html, /If the two versions differ, the English version controls\./);
  assert.match(html, /Si las dos versiones difieren, prevalece la versión en inglés\./);
});
test('reviews are offline: redirected, and not listed in the sitemap or the feed', () => {
  const redirects = JSON.parse(read('vercel.json')).redirects || [];
  assert.ok(redirects.some((r) => r.source === '/reviews/:path*'), 'vercel.json redirects /reviews/*');
  assert.ok(!/\/reviews\//.test(read('sitemap.xml')), 'sitemap lists no review pages');
  assert.ok(!/\/reviews\//.test(read('feed.xml')), 'feed lists no review pages');
});
test('contact page: social link names match the text people see', () => {
  const html = pages.find((p) => p.file === 'contact.html').html;
  const links = [...html.matchAll(/<a [^>]*class="social-link"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
  assert.ok(links.length >= 4, 'contact page lists its social links');
  const problems = [];
  for (const link of links) {
    const visible = link.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    const label = (link.match(/aria-label="([^"]*)"/) || [])[1];
    if (label && !label.toLowerCase().includes(visible)) problems.push(`"${label}" does not contain the visible text "${visible}"`);
  }
  assert.deepEqual(problems, []);
});
test('privacy page: contact-form emails have a fixed retention period in both languages', () => {
  const html = read('privacy.html');
  assert.match(html, /12 months after the last message/);
  assert.match(html, /12 meses después del último mensaje/);
});
test('home and About do not claim reviews while the reviews are offline', () => {
  const home = pages.find((p) => p.file === 'index.html').html;
  const about = pages.find((p) => p.file === 'about.html').html;
  assert.ok(!/book reviews?/i.test(home), 'home page does not advertise book reviews');
  assert.ok(!/SearchAction/.test(home), 'no search action pointing at a redirected page');
  assert.ok(!/rel="alternate" type="application\/rss\+xml"/.test(home), 'no link to an empty feed');
  assert.ok(!/Book Reviewer/i.test(about), 'About does not call the owner a book reviewer');
  assert.ok(!/personal book review site|sitio personal de reseñas/.test(read('privacy.html') + read('terms.html')), 'legal pages describe the site as it is');
});
test('security.txt: expiry is under a year away, so the build keeps renewing it', () => {
  const expires = read('.well-known/security.txt').match(/^Expires: (\S+)$/m)[1];
  assert.ok(new Date(expires).getTime() < Date.now() + 366 * 24 * 60 * 60 * 1000, 'Expires is more than a year ahead (RFC 9116 recommends under one year)');
});

test('public pages: no inline style attributes (admin.html is the one exception)', () => {
  const offenders = pages.filter((p) => p.file !== 'admin.html' && /\sstyle="/.test(p.html)).map((p) => p.file);
  assert.deepEqual(offenders, []);
});

test('pages: og:url matches the canonical URL', () => {
  const problems = [];
  for (const p of pages) {
    const canonical = (p.html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    const og = (p.html.match(/property="og:url" content="([^"]+)"/) || [])[1];
    if (canonical && og && canonical !== og) problems.push(`${p.file}: canonical ${canonical} but og:url ${og}`);
  }
  assert.deepEqual(problems, []);
});
test('vercel.json: every cron runs at most once a day, so the free Hobby plan can deploy', () => {
  const crons = JSON.parse(read('vercel.json')).crons || [];
  const problems = [];
  for (const { path: cronPath, schedule } of crons) {
    const [minute, hour] = schedule.split(/\s+/);
    // A single number in both fields means one run per day (or less). Lists, ranges and steps mean several runs a day.
    if (!/^\d+$/.test(minute) || !/^\d+$/.test(hour)) problems.push(`${cronPath}: "${schedule}" runs more than once a day`);
  }
  assert.deepEqual(problems, []);
  assert.ok(!crons.some((c) => c.path === '/api/cron-newsletter'), 'no newsletter cron while the newsletter is closed (see tech.md)');
});
test('.gitignore keeps secrets, local legal notes and original photos out of the public repo', () => {
  const ignore = read('.gitignore');
  for (const entry of ['.env', '!.env.example', 'documentation/private/', '*.private.md', 'documentation/EVENT_PHOTO_AUDIT.md', 'documentation/LEGAL_REVIEW_BRIEF.md', 'documentation/PHOTO_CONSENT_TEMPLATES.md', 'documentation/REVIEW_DISCLOSURE_CHECKLIST.md', 'assets/images/events/*/*', '!assets/images/events/*/web/', '*.csv', '*.pem']) {
    assert.ok(ignore.split(/\r?\n/).includes(entry), `.gitignore is missing: ${entry}`);
  }
  // No tracked file may be one of the local-only documents (skipped when git is not available)
  const tracked = spawnSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' });
  if (tracked.status === 0) {
    const leaked = tracked.stdout.split('\n').filter((f) => /EVENT_PHOTO_AUDIT|LEGAL_REVIEW_BRIEF|PHOTO_CONSENT_TEMPLATES|REVIEW_DISCLOSURE_CHECKLIST|^documentation\/private\//.test(f));
    assert.deepEqual(leaked, [], 'local-only documents must not be tracked');
  }
});
test('book clubs page: five sections, described photos that open in the viewer, a safe join link, a nav tab', () => {
  const html = pages.find((p) => p.file === 'book-clubs.html').html;
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'exactly one h1');
  const names = [...html.matchAll(/class="club-sections__name">([^<]+)</g)].map((m) => m[1]);
  assert.deepEqual(names, ['Extravaganza', 'Pasaporte Literario', 'Extravaganza Society', 'Dark Chapter Extravaganza', 'Unhinged Extravaganza']);
  assert.equal((html.match(/class="club-sections__tag"/g) || []).length, 5, 'every section has a tagline');
  assert.equal((html.match(/class="club-sections__text"/g) || []).length, 5, 'every section has a description');
  assert.ok(/Extravaganza Society[\s\S]*?authors from the US, Canada and the UK/.test(html), 'Extravaganza Society says which countries its authors come from');
  assert.ok(/Estados Unidos, Canadá y el Reino Unido/.test(read('js/translations.js')), 'the Spanish text says it too');
  const photos = [...html.matchAll(/<img[^>]*assets\/images\/book-clubs\/[^>]*>/g)].map((m) => m[0]);
  assert.ok(photos.length >= 10, 'the photo wall has photos');
  for (const tag of photos) {
    assert.match(tag, /\salt="[^"]{15,}"/, `alt text missing or too short: ${tag.slice(0, 90)}`);
    assert.match(tag, /\swidth="\d+"\s+height="\d+"/, `width and height missing: ${tag.slice(0, 90)}`);
    assert.match(tag, /loading="lazy"/, 'photos load lazily');
  }
  const links = [...html.matchAll(/class="event-gallery__link" href="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(links.length, photos.length, 'every photo opens in the viewer');
  links.forEach((href) => assert.ok(fs.existsSync(path.join(ROOT, href)), `viewer image missing: ${href}`));
  assert.ok(html.includes('id="eventLightbox"') && html.includes('js/event-gallery.js'), 'viewer dialog and script are present');
  assert.ok(/id="join"/.test(html) && /href="#join"/.test(html), 'the join button points at the join section');
  assert.ok(/href="https:\/\/www\.instagram\.com\/bookclub\.extravaganza3\/"[^>]*rel="noopener noreferrer"/.test(html), 'join link goes to the club Instagram and opens safely');
  assert.match(activeSitemap(), /<loc>https:\/\/chikielau\.com\/book-clubs\.html<\/loc>/, 'in the sitemap');
  assert.ok(html.includes('class="nav-link active" data-i18n="nav.bookclubs"'), 'tab is highlighted');
  const headered = pages.filter((p) => p.html.includes('<header class="site-header">'));
  const missing = headered.filter((p) => !/<a href="(?:\.\.\/)?book-clubs\.html" class="nav-link(?: active)?" data-i18n="nav\.bookclubs"/.test(p.html)).map((p) => p.file);
  assert.deepEqual(missing, [], 'Book clubs tab on every page with a header');
});

test('book club photos: only converted copies are tracked, with no camera data in the file names or folders', () => {
  const dir = path.join(ROOT, 'assets/images/book-clubs');
  const entries = fs.readdirSync(dir);
  assert.deepEqual(entries, ['web'], 'only the web folder lives in assets/images/book-clubs');
  const files = fs.readdirSync(path.join(dir, 'web'));
  assert.ok(files.every((f) => /^club-\d{2}-(480|960)\.webp$/.test(f)), 'web files are converted WebP copies named club-NN-WIDTH.webp');
});
test('About page: the portrait is a rounded rectangle (not an oval) and has a translated description', () => {
  const html = pages.find((p) => p.file === 'about.html').html;
  const tag = html.match(/<img[^>]*assets\/images\/home\/web\/owner-about[^>]*>/);
  assert.ok(tag, 'About uses the new portrait');
  assert.match(tag[0], /\salt="[^"]{15,}"/);
  assert.match(tag[0], /data-i18n-aria="about\.alt\.hero"/);
  for (const file of [...tag[0].matchAll(/assets\/images\/home\/web\/[^\s,"]+/g)].map((m) => m[0])) assert.ok(fs.existsSync(path.join(ROOT, file)), `portrait file missing: ${file}`);
  const css = read('css/modules/about.css');
  const rule = css.match(/\.about-hero-image img \{[^}]*\}/)[0];
  assert.ok(!/border-radius:\s*50%/.test(rule), 'no circular crop on the About portrait');
});
test('About page: Collaborations replace Favorite Genres, with six safe links to Instagram posts', () => {
  const html = pages.find((p) => p.file === 'about.html').html;
  assert.ok(!/favorite-genres|genre-card|about\.genre/.test(html), 'no Favorite Genres leftovers in About');
  assert.ok(!/favorite-genres|genre-card|genres-grid/.test(read('css/modules/about.css') + read('css/modules/base.css')), 'no Favorite Genres CSS left');
  assert.ok(!/'about\.genres?\./.test(read('js/translations.js')), 'no Favorite Genres translations left');
  const links = [...html.matchAll(/<a class="collab-card"[^>]*>/g)].map((m) => m[0]);
  assert.equal(links.length, 6, 'six collaboration links');
  const hrefs = links.map((tag) => tag.match(/href="([^"]+)"/)[1]);
  assert.deepEqual(hrefs, [
    'https://www.instagram.com/p/DV6bJFKDsJk/', 'https://www.instagram.com/p/DVMGYR5Dglr/', 'https://www.instagram.com/p/DWjVGywDg3r/',
    'https://www.instagram.com/p/DbgmFYRoR00/', 'https://www.instagram.com/p/DdMIJ8WIqPn/', 'https://www.instagram.com/p/DgXaYlHoaHR/',
  ]);
  links.forEach((tag) => assert.ok(/target="_blank"/.test(tag) && /rel="noopener noreferrer"/.test(tag), 'opens safely'));
  assert.ok(/href="terms\.html"/.test(html.match(/<section class="about-collabs"[\s\S]*?<\/section>/)[0]), 'the section points to the Terms for the disclosure policy');
});
test('collaborations viewer: nothing loads from Instagram until asked, and the policy allows only Instagram frames', () => {
  const html = pages.find((p) => p.file === 'about.html').html;
  assert.ok(!/<iframe/i.test(html), 'no iframe in the static page: the player is created only after the button is pressed');
  assert.ok(html.includes('id="collabDialog"') && html.includes('js/collab-embeds.js'), 'dialog and script are present');
  assert.equal((html.match(/class="collab-card__title sr-only" id="collab-title-\d"/g) || []).length, 6, 'each card title has an id the Watch button can point to');
  const script = read('js/collab-embeds.js');
  assert.ok(script.includes("^https:\\/\\/www\\.instagram\\.com\\/(p|reel)\\/"), 'only Instagram post and reel links can be embedded');
  assert.ok(/sandbox/.test(script) && /referrerpolicy/.test(script), 'the player is sandboxed');
  const csp = JSON.parse(read('vercel.json')).headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy').value;
  assert.match(csp, /(^|; )frame-src https:\/\/www\.instagram\.com(;|$)/, 'frame-src allows Instagram and nothing else');
  assert.match(csp, /(^|; )script-src 'self'(;|$)/, 'scripts are still only from this site');
  assert.ok(!/unsafe-eval|script-src[^;]*https?:/.test(csp), 'no outside scripts');
  const privacy = read('privacy.html');
  assert.ok(privacy.includes('press its picture') && privacy.includes('pulsas su imagen'), 'the privacy page explains the embed in both languages');
});
test('cursor trail: decorative, mouse only, respects reduced motion, absent from admin', () => {
  const js = read('js/cursor-trail.js');
  assert.ok(/pointerType !== 'mouse'/.test(js), 'touch and pen input never spawn stars');
  assert.ok(/prefers-reduced-motion: reduce/.test(js) && /MAX_STARS/.test(js), 'reduced motion is honored and star count is capped');
  assert.ok(!/localStorage|fetch\(|cookie/.test(js), 'the trail stores and sends nothing');
  const css = read('css/modules/cursor-trail.css');
  assert.ok(/pointer-events:\s*none/.test(css) && /prefers-reduced-motion: reduce/.test(css), 'layer ignores clicks and hides for reduced motion');
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/images/trail-star.svg')), 'trail star image exists');
  assert.ok(!/--cursor-star/.test(read('css/variables.css') + read('css/modules/base.css')), 'old star cursor tokens are gone');
  for (const page of pages.filter((p) => p.file !== 'admin.html')) {
    assert.ok(/js\/cursor-trail\.js\?v=\d+/.test(page.html), `${page.file} loads the trail`);
  }
  assert.ok(!/cursor-trail/.test(pages.find((p) => p.file === 'admin.html').html), 'admin has no trail');
});
test('collaboration cards show a self-hosted preview image with alt text and no request to Instagram', () => {
  const html = read('about.html');
  const section = html.match(/<section class="about-collabs"[\s\S]*?<\/section>/)[0];
  const imgs = [...section.matchAll(/<img class="collab-card__image"[^>]*>/g)].map((m) => m[0]);
  assert.equal(imgs.length, 6, 'one preview image per collaboration');
  for (const tag of imgs) {
    assert.ok(/ alt="[^"]{10,}"/.test(tag) && /data-i18n-aria="about\.collabs\.alt\d"/.test(tag), 'descriptive, translatable alt text');
    assert.ok(/width="\d+" height="\d+" loading="lazy"/.test(tag), 'size attributes and lazy loading');
    for (const file of tag.match(/assets\/images\/collabs\/web\/[\w.-]+\.webp/g)) {
      assert.ok(fs.existsSync(path.join(ROOT, file)), `${file} exists`);
    }
    assert.ok(!/instagram|cdninstagram/.test(tag), 'previews are not hotlinked');
  }
  const translations = read('js/translations.js');
  for (let n = 1; n <= 6; n++) {
    assert.equal((translations.match(new RegExp(`'about\\.collabs\\.alt${n}'`, 'g')) || []).length, 2, `alt${n} exists in EN and ES`);
  }
});
