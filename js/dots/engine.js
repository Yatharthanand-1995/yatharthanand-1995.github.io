// One field of dots shared by every view. Views say what shape to show and in which box.
import { targets } from './shapes.js';

const cv = document.getElementById('dots'), g = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const colours = ['#55618f', '#ffb547', '#6fd6c9', 'rgba(85,97,143,.22)'];
let W = 0, H = 0, P = [], spec = { type: 'noise' }, stage = null, ox = 0, oy = 0, mx = -999, my = -999, holes = [];
export const moved = new Set();

function area() {
  if (stage) { const r = stage.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  return W > 900 ? { x: W * .54, y: H * .16, w: W * .42, h: H * .68 } : { x: W * .05, y: H * .2, w: W * .9, h: H * .6 };
}
function aim() {
  const a = area();
  // keep dots where they are on screen while the box changes under them
  for (const p of P) { p.x += ox - a.x; p.y += oy - a.y; }
  ox = a.x; oy = a.y;
  const t = targets(spec, P.length, a.w, a.h, { x: a.x, y: a.y, W, H });
  P.forEach((p, i) => { p.tx = t[i][0]; p.ty = t[i][1]; p.c = t[i][2]; });
}
// holes: labels the dots must not be drawn over
export function show(next, el = null, labels = []) {
  spec = next; stage = el; holes = labels; aim();
}
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  const n = W > 900 ? 1100 : 600;
  while (P.length < n) P.push({ x: Math.random() * W, y: Math.random() * H, ph: Math.random() * 7 });
  P.length = n; aim();
}
function draw(time) {
  g.clearRect(0, 0, W, H);
  if (stage) { const a = area(); ox = a.x; oy = a.y; } // follow the box as the page scrolls
  const amp = still ? 0 : stage ? .5 : spec.type === 'noise' ? 14 : 1.8;
  const cut = holes.map(h => h.getBoundingClientRect());
  for (const p of P) {
    if (still) { p.x = p.tx; p.y = p.ty; }
    else {
      p.x += (p.tx - p.x) * .08; p.y += (p.ty - p.y) * .08;
      const dx = p.x + ox - mx, dy = p.y + oy - my, q = dx * dx + dy * dy;
      if (!stage && q < 8100 && q > 0) { moved.add(p); const f = (1 - Math.sqrt(q) / 90) * 9 / Math.sqrt(q); p.x += dx * f; p.y += dy * f; }
    }
    g.fillStyle = colours[p.c];
    const s = stage && p.c !== 3 ? (W > 900 ? 3.4 : 2.6) : 2.4; // data reads bolder inside a lab
    const x = ox + p.x + Math.sin(time / 900 + p.ph) * amp, y = oy + p.y + Math.cos(time / 1100 + p.ph) * amp;
    if (!cut.some(r => x > r.left - s - 2 && x < r.right + 2 && y > r.top - s - 2 && y < r.bottom + 2)) g.fillRect(x, y, s, s);
  }
  requestAnimationFrame(draw);
}
export function start() {
  size();
  addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  addEventListener('pointerleave', () => { mx = my = -999; });
  requestAnimationFrame(draw);
  document.fonts && document.fonts.ready.then(aim);
}
