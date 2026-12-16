// Small gold stars shoot out behind the mouse pointer. Mouse only, skipped when the visitor prefers reduced motion.
document.addEventListener('DOMContentLoaded', () => {
  const MAX_STARS = 20;
  const MIN_DISTANCE = 18;
  const MIN_INTERVAL_MS = 40;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;

  const layer = document.createElement('div');
  layer.className = 'cursor-trail';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  let lastX = null;
  let lastY = null;
  let lastTime = 0;

  const spawn = (x, y) => {
    if (layer.childElementCount >= MAX_STARS) return;
    const star = document.createElement('span');
    star.className = 'cursor-trail__star';
    const angle = Math.random() * Math.PI * 2;
    const distance = 14 + Math.random() * 22;
    star.style.setProperty('--trail-x', `${x}px`);
    star.style.setProperty('--trail-y', `${y}px`);
    star.style.setProperty('--trail-dx', `${Math.cos(angle) * distance}px`);
    star.style.setProperty('--trail-dy', `${Math.sin(angle) * distance + 10}px`);
    star.style.setProperty('--trail-size', `${(0.5 + Math.random() * 0.5).toFixed(2)}rem`);
    star.addEventListener('animationend', () => star.remove(), { once: true });
    layer.appendChild(star);
  };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || motion.matches) return;
    const now = event.timeStamp;
    if (now - lastTime < MIN_INTERVAL_MS) return;
    if (lastX !== null && Math.hypot(event.clientX - lastX, event.clientY - lastY) < MIN_DISTANCE) return;
    lastX = event.clientX;
    lastY = event.clientY;
    lastTime = now;
    spawn(lastX, lastY);
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    lastX = null;
    lastY = null;
  });
});