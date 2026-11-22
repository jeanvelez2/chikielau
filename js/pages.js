/** Translate with a fallback when the language manager is not ready */
function t(key, fallback, params = {}) {
  if (window.languageManager) return window.languageManager.translate(key, params);
  return Object.keys(params).reduce((text, p) => text.replace('{' + p + '}', params[p]), fallback);
}

document.addEventListener('DOMContentLoaded', () => {
  const bar = document.getElementById('readingProgress');
  if (bar) {
    window.addEventListener('scroll', () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = h > 0 ? (window.scrollY / h * 100) + '%' : '0%';
    });
  }

  // Review list: text search plus genre filter (?genre=Fantasy)
  const rows = document.querySelectorAll('.review-row');
  const searchBox = document.getElementById('blogSearch');
  const countEl = document.getElementById('reviewCount');
  const genreLinks = [...document.querySelectorAll('.genre-filter__link')];
  let activeGenre = '';
  try {
    const wanted = (new URLSearchParams(location.search).get('genre') || '').trim().toLowerCase();
    const known = genreLinks.find(l => l.dataset.genre && l.dataset.genre.toLowerCase() === wanted);
    activeGenre = known ? known.dataset.genre : '';
  } catch { activeGenre = ''; }

  function applyFilters() {
    const q = (searchBox ? searchBox.value : '').toLowerCase();
    let shown = 0;
    rows.forEach(row => {
      const genres = (row.dataset.genres || '').split('|');
      const match = (!activeGenre || genres.includes(activeGenre)) && (!q || row.textContent.toLowerCase().includes(q));
      row.hidden = !match;
      if (match) shown++;
    });
    genreLinks.forEach(link => {
      if ((link.dataset.genre || '') === activeGenre) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    if (countEl && rows.length) {
      const say = (key, fallback, params) => {
        const lm = window.languageManager;
        let text = lm ? lm.translate(key, params) : fallback;
        if (!lm) Object.keys(params || {}).forEach(p => { text = text.replace('{' + p + '}', params[p]); });
        return text;
      };
      if (shown === 0) countEl.textContent = say('blog.status.none', 'No reviews match. Try another genre or a different search.');
      else if (activeGenre || q) countEl.textContent = say('blog.status.some', 'Showing {shown} of {total} reviews', { shown, total: rows.length });
      else countEl.textContent = say('blog.status.all', 'Showing all {total} reviews', { total: rows.length });
    }
  }

  if (searchBox) searchBox.addEventListener('input', applyFilters);
  genreLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let the browser open a new tab or window
      e.preventDefault();
      activeGenre = link.dataset.genre || '';
      try { history.replaceState(null, '', activeGenre ? '?genre=' + encodeURIComponent(activeGenre) : location.pathname); } catch {}
      applyFilters();
    });
  });
  if (searchBox) {
    try {
      const initial = new URLSearchParams(location.search).get('q');
      if (initial) searchBox.value = initial.slice(0, 100);
    } catch { /* ignore a malformed query string */ }
  }
  applyFilters();
  if (countEl && !activeGenre && !(searchBox && searchBox.value)) countEl.textContent = '';
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setTimeout(applyFilters, 0)));

  // R10 #9: Reading time
  const rc = document.querySelector('.review-content');
  const pm = document.querySelector('.post-meta');
  if (rc && pm) {
    const mins = Math.max(1, Math.round(rc.textContent.trim().split(/\s+/).length / 200));
    const span = document.createElement('span');
    span.className = 'read-time';
    span.setAttribute('data-i18n', 'post.readtime');
    span.setAttribute('data-i18n-params', JSON.stringify({ mins }));
    span.textContent = t('post.readtime', '\u00B7 {mins} min read', { mins });
    pm.appendChild(span);
  }

  // R10 #8: Genre pills from JSON-LD
  const ld = document.querySelector('script[type="application/ld+json"]');
  const bookMeta = document.querySelector('.book-meta');
  if (ld && bookMeta) {
    try {
      const data = JSON.parse(ld.textContent);
      const genres = data.genre || data.itemReviewed?.genre;
      if (genres?.length) {
        const div = document.createElement('div');
        div.className = 'genre-pills';
        genres.forEach(g => {
          const a = document.createElement('a');
          a.className = 'genre-pill';
          a.href = '../blog.html?genre=' + encodeURIComponent(g);
          a.textContent = g;
          div.appendChild(a);
        });
        bookMeta.appendChild(div);
      }
    } catch {}
  }

  // R10 #7: Share buttons
  const buySection = document.querySelector('.buy-section');
  if (buySection) {
    const div = document.createElement('div');
    div.className = 'share-bar';
    const title = document.querySelector('.post-title')?.textContent || document.title;
    const url = location.href;

    const copyBtn = document.createElement('button');
    copyBtn.setAttribute('data-i18n', 'share.copy');
    copyBtn.textContent = t('share.copy', 'Copy link');
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(url).then(() => showToast(t('share.copied', 'Link copied!'))).catch(() => {});
    });
    div.appendChild(copyBtn);

    if (navigator.share) {
      const shareBtn = document.createElement('button');
      shareBtn.setAttribute('data-i18n', 'share.share');
      shareBtn.textContent = t('share.share', 'Share');
      shareBtn.addEventListener('click', () => { navigator.share({ title, url }).catch(() => {}); });
      div.appendChild(shareBtn);
    }

    buySection.after(div);
  }
});

function showToast(msg) {
  let t = document.querySelector('.share-toast');
  if (!t) { t = document.createElement('div'); t.className = 'share-toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('visible');
  setTimeout(() => t.classList.remove('visible'), 2000);
}
