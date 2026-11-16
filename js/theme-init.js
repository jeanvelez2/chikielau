// Applies the saved theme before the page paints, so light-mode visitors don't see a dark flash.
(function() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') document.documentElement.setAttribute('data-theme', saved);
  } catch {}
})();
