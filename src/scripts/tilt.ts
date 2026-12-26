// About page photo: tilts toward the mouse like a card; on touch screens it sways slowly and follows a drag.
// With reduced motion (or no JavaScript) it is a still picture.
const MAX_Y = 14; // degrees, left/right
const MAX_X = 10; // degrees, up/down
const IDLE_MS = 2500;

export function initTilt() {
  const frame = document.querySelector<HTMLElement>('[data-tilt]');
  const img = frame?.querySelector<HTMLImageElement>('img');
  if (!frame || !img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const target = { x: 0, y: 0 };
  const cur = { x: 0, y: 0 };
  let lastInput = -Infinity;
  let visible = true;
  let raf = 0;

  const aim = (x: number, y: number) => {
    target.x = Math.max(-1, Math.min(1, x));
    target.y = Math.max(-1, Math.min(1, y));
    lastInput = performance.now();
  };
  // Mouse: anywhere on the page. Touch/pen: only while dragging on the photo, so scrolling still works elsewhere.
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') aim((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  }, { passive: true });
  frame.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') return;
    const r = frame.getBoundingClientRect();
    aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  }, { passive: true });

  const tick = (t: number) => {
    if (t - lastInput > IDLE_MS) { target.x = Math.sin(t / 2600) * 0.7; target.y = Math.sin(t / 3700) * 0.3; }
    cur.x += (target.x - cur.x) * 0.07;
    cur.y += (target.y - cur.y) * 0.07;
    img.style.transform = `rotateY(${(cur.x * MAX_Y).toFixed(2)}deg) rotateX(${(-cur.y * MAX_X).toFixed(2)}deg) translateZ(10px)`;
    raf = visible ? requestAnimationFrame(tick) : 0;
  };
  // Only animate while the photo is on screen.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(tick);
  }).observe(frame);
  frame.dataset.tilt = 'on';
}
