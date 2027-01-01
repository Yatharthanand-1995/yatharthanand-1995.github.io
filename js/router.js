// hash → view. Hash routes work on GitHub Pages, which cannot rewrite paths.
const NAMES = ['story', 'retention', 'product', 'data', 'resume'];
// links from the first version of the site
const OLD = { journey: 'story', impact: 'story', work: 'story', live: 'story', toolkit: 'story', ask: 'story', top: 'story', guess: 'retention' };

export function startRouter(views, onChange) {
  let current = null;
  function go() {
    const hash = location.hash.slice(1);
    if (hash === 'contact') { if (!current) swap('story'); document.getElementById('contact').scrollIntoView(); return; }
    const path = hash.replace(/^\//, '');
    const name = NAMES.includes(path) ? path : OLD[path] || 'story';
    swap(name);
    if (OLD[path] && path !== 'guess') document.getElementById(path)?.scrollIntoView();
  }
  function swap(name) {
    if (name === current) { scrollTo({ top: 0 }); return; }
    views[current]?.leave?.();
    current = name;
    for (const n of NAMES) document.getElementById('view-' + n).classList.toggle('on', n === name);
    document.querySelectorAll('nav a').forEach(a => a.toggleAttribute('aria-current', false));
    document.querySelector(`nav a[href="#/${name}"]`)?.setAttribute('aria-current', 'page');
    scrollTo({ top: 0, behavior: 'instant' });
    views[name]?.enter?.();
    onChange(name);
  }
  addEventListener('hashchange', go);
  go();
}
