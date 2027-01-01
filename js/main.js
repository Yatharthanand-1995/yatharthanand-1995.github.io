import * as dots from './dots/engine.js';
import { startRouter } from './router.js';
import { visit, track } from './session.js';
import { countVisit } from './counter.js';
import story from './views/story.js';
import retention from './views/retention.js';
import product from './views/product.js';
import data from './views/data.js';

const header = document.querySelector('header');
const measure = () => document.documentElement.style.setProperty('--head', header.offsetHeight + 'px');
measure(); addEventListener('resize', measure);

const resume = { enter: () => dots.show({ type: 'noise' }) };
dots.start();
startRouter({ story, retention, product, data, resume }, name => {
  document.body.classList.toggle('lab', ['retention', 'product', 'data'].includes(name));
  document.body.classList.toggle('cv', name === 'resume');
  visit(name);
});

// any control counts as "used"; reaching the contact block counts once
document.addEventListener('click', e => { if (e.target.closest('main button')) track('use', `pressed ${e.target.closest('button').textContent.trim().slice(0, 28)}`); });
document.addEventListener('change', e => { if (e.target.matches('input[type=range]')) track('use', `moved ${e.target.getAttribute('aria-label')}`); });
new IntersectionObserver(([e], o) => { if (e.isIntersecting && !document.body.classList.contains('cv')) { track('contact', 'reached contact'); o.disconnect(); } }, { threshold: .6 }).observe(document.querySelector('.contact'));

document.getElementById('print').addEventListener('click', () => print());
countVisit();
