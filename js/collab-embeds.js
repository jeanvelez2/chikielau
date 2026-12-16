/**
 * Collaborations viewer
 * Pressing a collaboration picture opens its Instagram post in a dialog on the page. Nothing is requested from Instagram
 * until the visitor presses the picture. Without JavaScript every card is still a plain link to the post.
 * Only https://www.instagram.com/p/<id>/ and /reel/<id>/ links can be embedded.
 */
(function () {
  const POST_URL = /^https:\/\/www\.instagram\.com\/(p|reel)\/([A-Za-z0-9_-]+)\/?$/;
  const OPEN_CLASS = 'collab-dialog-open';

  document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.getElementById('collabDialog');
    const items = Array.from(document.querySelectorAll('.collab-item'));
    if (!dialog || !items.length || typeof dialog.showModal !== 'function') return;

    const title = dialog.querySelector('.collab-dialog__title');
    const frameBox = dialog.querySelector('.collab-dialog__frame');
    const igLink = dialog.querySelector('.collab-dialog__link');
    if (!title || !frameBox || !igLink) return;

    const translate = (key, fallback) => (window.languageManager ? window.languageManager.translate(key) : fallback);
    let lastButton = null;

    const embedUrl = (href) => {
      const match = POST_URL.exec(href);
      return match ? 'https://www.instagram.com/' + match[1] + '/' + match[2] + '/embed/' : null;
    };

    const open = (card, button, src) => {
      const heading = card.querySelector('.collab-card__title');
      const label = heading ? heading.textContent : '';
      const frame = document.createElement('iframe');
      frame.className = 'collab-dialog__iframe';
      frame.src = src;
      frame.title = label;
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation');
      frame.setAttribute('allowfullscreen', '');
      frameBox.replaceChildren(frame);
      title.textContent = label;
      igLink.href = card.getAttribute('href');
      lastButton = button;
      document.documentElement.classList.add(OPEN_CLASS);
      dialog.showModal();
    };

    items.forEach((item) => {
      const card = item.querySelector('.collab-card');
      if (!card) return;
      const src = embedUrl(card.getAttribute('href') || '');
      if (!src) return;

      const image = card.querySelector('.collab-card__image');
      if (!image) return;

      // The picture becomes the button. Without JavaScript it stays inside the link to the post.
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'collab-card__open';
      button.setAttribute('aria-haspopup', 'dialog');
      const hint = document.createElement('span');
      hint.className = 'sr-only';
      hint.setAttribute('data-i18n', 'about.collabs.watch');
      hint.textContent = translate('about.collabs.watch', 'Watch here');
      button.appendChild(image);
      button.appendChild(hint);
      button.addEventListener('click', () => open(card, button, src));
      item.insertBefore(button, card);
    });

    dialog.querySelectorAll('[data-collab-close]').forEach((control) => {
      control.addEventListener('click', () => dialog.close());
    });

    // Click on the empty area around the box closes it
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    // Fires for the close button, Esc and backdrop clicks. Remove the player so the post stops playing.
    dialog.addEventListener('close', () => {
      frameBox.replaceChildren();
      document.documentElement.classList.remove(OPEN_CLASS);
      if (lastButton) lastButton.focus();
    });
  });
})();
