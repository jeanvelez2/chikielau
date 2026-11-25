/**
 * Event gallery viewer
 * Opens the gallery photos in a native <dialog>. The photo links still work
 * as plain links to the large image when JavaScript or <dialog> is missing.
 * Stores nothing and loads nothing from third parties.
 */

document.addEventListener('DOMContentLoaded', () => {
  const dialog = document.getElementById('eventLightbox');
  const links = Array.from(document.querySelectorAll('.event-gallery__link'));
  if (!dialog || !links.length || typeof dialog.showModal !== 'function') return;

  const stage = dialog.querySelector('.event-lightbox__stage');
  const counter = dialog.querySelector('.event-lightbox__counter');
  if (!stage || !counter) return;

  const SWIPE_DISTANCE = 50;
  const OPEN_CLASS = 'event-lightbox-open';
  const image = document.createElement('img');
  image.className = 'event-lightbox__image';
  image.width = 960;
  image.height = 1280;
  image.alt = '';
  stage.appendChild(image);

  let index = 0;
  let touchStartX = null;

  const preload = (i) => {
    const link = links[(i + links.length) % links.length];
    const href = link.getAttribute('href');
    if (!href) return;
    const warm = document.createElement('img');
    warm.src = href;
  };

  const show = (i) => {
    index = (i + links.length) % links.length;
    const link = links[index];
    const thumb = link.querySelector('img');
    // Read the alt text at open time so it follows the selected language
    image.alt = thumb ? thumb.alt : '';
    image.src = link.getAttribute('href');
    counter.textContent = `${index + 1} / ${links.length}`;
    preload(index + 1);
    preload(index - 1);
  };

  const open = (i) => {
    show(i);
    document.documentElement.classList.add(OPEN_CLASS);
    dialog.showModal();
  };

  links.forEach((link, i) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      open(i);
    });
  });

  dialog.querySelectorAll('[data-lightbox]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.getAttribute('data-lightbox');
      if (action === 'prev') show(index - 1);
      else if (action === 'next') show(index + 1);
      else dialog.close();
    });
  });

  // Click on the empty area around the photo closes the viewer
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target === stage) dialog.close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    else if (event.key === 'ArrowRight') show(index + 1);
  });

  dialog.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  dialog.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(distance) < SWIPE_DISTANCE) return;
    show(distance < 0 ? index + 1 : index - 1);
  }, { passive: true });

  // Fires for the close button, Esc and backdrop clicks. Put focus back on the photo that was last shown.
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove(OPEN_CLASS);
    links[index].focus();
  });
});
