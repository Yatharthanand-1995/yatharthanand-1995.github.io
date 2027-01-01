import * as dots from '../dots/engine.js';
import { events, funnel, found, onChange, track } from '../session.js';

const $ = id => document.getElementById(id);
const plot = $('productPlot'), overlay = $('productLabels');
const STEPS = ['Arrived', 'Used a control', 'Finished a lab', 'Opened a second tab', 'Reached contact'];

const trees = {
  teams: { name: 'Weekly active teams', drivers: ['Activation', 'Engagement', 'Retention'], leaves: ['Setup done', 'First report', 'Sessions', 'Features used', 'Returning', 'Churn risk'],
    why: 'A product KPI: it moves when people get value early and keep coming back.' },
  clients: { name: 'Retained clients', drivers: ['Usage', 'Support', 'Value seen'], leaves: ['Logins', 'Breadth', 'Open issues', 'Response time', 'Goals met', 'Renewal talks'],
    why: 'A lagging number. The drivers under it are what a team can act on this month.' },
  insight: { name: 'Time to insight', drivers: ['Data ready', 'Self-serve', 'Trust'], leaves: ['Refresh lag', 'Manual steps', 'Dashboard use', 'Ad hoc asks', 'One definition', 'Checks passed'],
    why: 'Shared metric definitions and automation are the quickest ways to shorten it.' }
};
const nodes = [[.5, .1], [.18, .45], [.5, .45], [.82, .45], [.09, .85], [.27, .7], [.41, .85], [.59, .7], [.73, .85], [.91, .7]];
const links = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [2, 7], [3, 8], [3, 9]];
let mode = 'funnel', picked = null;

function label(text, x, y, on) {
  const s = document.createElement('span');
  s.textContent = text; s.style.left = x * 100 + '%'; s.style.top = y * 100 + '%';
  if (on) s.className = 'on';
  return s;
}
function render() {
  const reached = funnel();
  if (mode === 'funnel') {
    const labels = STEPS.map((t, i) => label((reached[i] ? '✓ ' : '') + t, .5, (i + .5) / 5, reached[i]));
    overlay.replaceChildren(...labels);
    dots.show({ type: 'funnel', reached }, plot, labels);
    $('productTitle').textContent = 'Your visit as a funnel';
  } else {
    const t = trees[picked];
    const labels = [t.name, ...t.drivers, ...t.leaves].map((s, i) => label(s, nodes[i][0], nodes[i][1], i === 0));
    overlay.replaceChildren(...labels);
    dots.show({ type: 'tree', nodes, links }, plot, labels);
    $('productTitle').textContent = 'KPI tree';
  }
}
function list() {
  $('events').replaceChildren(...events.slice(-8).reverse().map(e => Object.assign(document.createElement('li'), { textContent: `${e.at}s  ${e.label}` })));
  const r = funnel(), n = r.filter(Boolean).length, next = r.indexOf(false);
  $('funnelText').textContent = next < 0 ? 'You completed all five steps.' : `You have reached ${n} of 5 steps. Next: ${STEPS[next].toLowerCase()}.`;
}

for (const b of document.querySelectorAll('[data-mode]')) b.addEventListener('click', () => { mode = b.dataset.mode; sync(); });
for (const b of document.querySelectorAll('[data-star]')) b.addEventListener('click', () => {
  picked = b.dataset.star; mode = 'tree';
  $('starWhy').textContent = trees[picked].why;
  found('product', 'Product: pick one North Star, then manage the drivers under it.');
  sync();
});
function sync() {
  document.querySelectorAll('[data-mode]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.mode === mode); if (b.dataset.mode === 'tree') b.disabled = !picked; });
  document.querySelectorAll('[data-star]').forEach(b => b.setAttribute('aria-pressed', b.dataset.star === picked));
  render();
}

// redraw the funnel only when a new step is reached, so the dots do not jitter
let last = '';
onChange(() => {
  if (!plot.clientWidth) return;
  list();
  const key = funnel().join();
  if (key !== last && mode === 'funnel') { last = key; render(); }
});
new ResizeObserver(() => { if (plot.clientWidth) render(); }).observe(plot);
export default { enter() { last = funnel().join(); list(); sync(); } };
