// Static checks for the HTML pages, the translations and the sitemap. No browser needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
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
  assert.equal(links.length, 15);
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
