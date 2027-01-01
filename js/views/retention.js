import * as dots from '../dots/engine.js';
import { found } from '../session.js';

const $ = id => document.getElementById(id);
const plot = $('retentionPlot');
const BASE = 72; // made-up month-12 retention with no action
const levers = { warn: false, outreach: false, auto: false };
let month = 12;

// illustrative only: flags without action do little, the three together do most
function lift({ warn, outreach, auto }) {
  return (warn ? 1 : 0) + (outreach ? 3 : 0) + (auto ? 1 : 0) + (warn && outreach ? 3 : 0) + (warn && outreach && auto ? 1 : 0);
}
const curve = r12 => Array.from({ length: 13 }, (_, m) => 1 - (1 - r12 / 100) * Math.pow(m / 12, .8));

function render() {
  const kept = curve(BASE + lift(levers)), base = curve(BASE);
  dots.show({ type: 'cohort', kept, base, month }, plot);
  const now = Math.round(kept[month] * 100), gain = Math.round((kept[month] - base[month]) * 100);
  $('retNow').textContent = now + '%';
  $('retText').textContent = `of clients still active at month ${month}` + (gain ? `, ${gain} points better than doing nothing` : '');
  const { warn, outreach, auto } = levers;
  $('retInsight').textContent =
    warn && outreach && auto ? 'All three together: see the risk, act on it, and let automation handle the routine.' :
    warn && outreach ? 'Now the warning reaches someone who can act. That is where the lift comes from.' :
    warn ? 'A warning nobody acts on barely moves the line. Add the people.' :
    outreach ? 'Outreach helps, but without early warning it often arrives too late.' :
    auto ? 'Automation alone saves effort more than it saves clients.' :
    'Nothing switched on yet. Watch the columns shrink month by month.';
  if (warn && outreach && auto) found('retention', 'Retention: warning, outreach and automation work best together. The real programme added about 9 points.');
}

for (const b of document.querySelectorAll('[data-lever]')) b.addEventListener('click', () => {
  const k = b.dataset.lever;
  levers[k] = !levers[k];
  b.setAttribute('aria-pressed', levers[k]);
  render();
});
$('month').addEventListener('input', e => { month = +e.target.value; render(); });

const guess = $('guessIn');
guess.addEventListener('input', () => $('guessOut').textContent = guess.value + (guess.value === '1' ? ' point' : ' points'));
$('guessGo').addEventListener('click', () => {
  const off = Math.abs(guess.value - 9);
  $('guessResult').textContent = 'The real answer is about 9 points. ' + (off === 0 ? 'Spot on.' : off <= 2 ? 'Very close.' : guess.value < 9 ? 'It did better than you expected.' : 'A bit optimistic, but I like the ambition.');
});

new ResizeObserver(() => { if (plot.clientWidth) render(); }).observe(plot);
export default { enter: render };
