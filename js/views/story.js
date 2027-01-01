import * as dots from '../dots/engine.js';
import { opened, tabs } from '../session.js';

const $ = id => document.getElementById(id), fmt = n => n.toLocaleString('en-IN');
const root = $('view-story'), contact = $('contact');
const sections = [...root.querySelectorAll('section')];
const CAREER = new Date(2019, 3, 1), GARTNER = new Date(2021, 7, 1), DAY = 864e5;
let current = null, year = null;

const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));
function spec(s) {
  if (s.startsWith('text:')) return { type: 'text', text: s.slice(5) };
  return { type: s };
}
function shapeFor(el) {
  if (el.id === 'journey' && year) return 'text:' + year;
  if (el.id === 'live') return 'text:' + fmt(Math.floor((Date.now() - CAREER) / DAY));
  return (el.querySelector('.stat[aria-pressed="true"]') || el).dataset.shape;
}
function follow() {
  if (!root.classList.contains('on')) return;
  let best = sections[0];
  for (const s of [...sections, contact]) if (s.getBoundingClientRect().top < innerHeight * .5) best = s;
  if (best !== current) { current = best; dots.show(spec(shapeFor(best))); }
}
addEventListener('scroll', follow, { passive: true });

// timeline scrubber
const items = [...root.querySelectorAll('ol.path li')];
$('year').addEventListener('input', e => {
  year = +e.target.value;
  $('yearOut').textContent = year;
  for (const li of items) li.classList.toggle('dim', year < +li.dataset.from || year > +(li.dataset.to || 2027));
  dots.show(spec('text:' + year));
});

const stats = [...root.querySelectorAll('.stat')];
stats.forEach(b => b.addEventListener('click', () => { press(stats, b); dots.show(spec(b.dataset.shape)); }));

const answers = {
  why: 'I connect the technical and the commercial. An engineering degree, an MBA and analytics work in e-commerce and research advisory let me build the model and explain the decision.',
  best: 'Engaging the Unengaged. It got sales, service and automation teams working from one early-warning view, lifted retention by 9 points and was named Program of the Year in 2025.',
  next: 'AI product and technology strategy: helping organisations adopt AI with data protection, reliability and accountability built in from the start.'
};
const qs = [...root.querySelectorAll('[data-q]')];
qs.forEach(b => b.addEventListener('click', () => { press(qs, b); $('answer').textContent = answers[b.dataset.q]; }));

const pad = n => String(n).padStart(2, '0');
function weekdays(from, to) { let n = 0; for (const d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) if (d.getDay() % 6) n++; return n; }
function tick() {
  const now = new Date(), ms = now - CAREER, left = Math.floor(ms % DAY / 1000);
  $('careerDays').textContent = fmt(Math.floor(ms / DAY));
  $('careerClock').textContent = `+ ${pad(Math.floor(left / 3600))}h ${pad(Math.floor(left / 60) % 60)}m ${pad(left % 60)}s and counting`;
  $('gartnerDays').textContent = fmt(Math.floor((now - GARTNER) / DAY));
  $('seconds').textContent = Math.round((Date.now() - opened) / 1000) + 's';
  $('explored').textContent = `${tabs.size} of 5 tabs explored`;
  $('stirred').textContent = `${fmt(dots.moved.size)} dots moved by you`;
}
$('weekdays').textContent = `about ${fmt(weekdays(CAREER, new Date()))} weekdays, holidays included`;
tick(); setInterval(tick, 1000);

export default {
  enter() { current = null; follow(); },
  leave() { current = null; }
};
