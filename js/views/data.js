import * as dots from '../dots/engine.js';
import { found } from '../session.js';

const $ = id => document.getElementById(id);
const plot = $('dataPlot');
const steps = [
  { shape: { type: 'messy' }, title: 'Raw extract', text: 'Rows arrive with duplicates, gaps and two definitions of the same metric. The amber dots are the bad ones.' },
  { shape: { type: 'tidy' }, title: 'Cleaned and validated', text: 'Bad rows are set aside and checked, not silently dropped.' },
  { shape: { type: 'star' }, title: 'Modelled', text: 'One fact table, shared dimensions, one definition per metric.' },
  { shape: { type: 'bars', values: [.35, .48, .44, .6, .72, .9] }, title: 'Dashboard', text: 'The answer is visible at a glance and refreshes without anyone rebuilding it.' }
];
let step = 0, pricing = false, discount = 0;

// made-up shop: 100 units, price 100, cost 60; a deeper discount sells more before expiry
const sold = d => Math.min(100, Math.round(35 + 1.3 * d));
const result = d => sold(d) * (100 - d) - 6000;
const best = Math.max(...Array.from({ length: 71 }, (_, d) => result(d)));
const money = v => (v < 0 ? '−₹' : '₹') + Math.abs(Math.round(v)).toLocaleString('en-IN');

function render() {
  document.querySelectorAll('[data-step]').forEach(b => b.setAttribute('aria-pressed', !pricing && +b.dataset.step === step));
  if (pricing) {
    dots.show({ type: 'stock', sold: sold(discount) }, plot);
    $('dataTitle').textContent = '100 units close to expiry';
    $('dataFoot').textContent = `${sold(discount)} sold · ${100 - sold(discount)} wasted`;
  } else {
    dots.show(steps[step].shape, plot);
    $('dataTitle').textContent = steps[step].title;
    $('dataFoot').textContent = step === 3 ? 'six months, illustrative' : `step ${step + 1} of 4`;
  }
  $('stepText').textContent = steps[step].text;
}
for (const b of document.querySelectorAll('[data-step]')) b.addEventListener('click', () => {
  step = +b.dataset.step; pricing = false; render();
  if (step === 3) found('data', 'Data: clean and model first, then the dashboard can be trusted.');
});
$('discount').addEventListener('input', e => {
  discount = +e.target.value; pricing = true;
  const r = result(discount);
  $('discountOut').textContent = discount + '% off';
  $('profit').textContent = money(r);
  $('profitText').textContent = best - r < 60 ? (r < 0 ? 'result. Still a small loss, but the smallest possible: that is the sweet spot.' : 'result. That is the sweet spot.') :
    100 - sold(discount) > 25 ? 'result. Too much stock still expires on the shelf.' : 'result. Everything moves, but you are giving away more than you need to.';
  render();
});
new ResizeObserver(() => { if (plot.clientWidth) render(); }).observe(plot);
export default { enter: render };
