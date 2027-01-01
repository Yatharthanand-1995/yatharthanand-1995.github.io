// free counter service; only the live site adds to the count
export async function countVisit() {
  const $ = id => document.getElementById(id), fmt = n => n.toLocaleString('en-IN');
  const api = 'https://abacus.jasoncameron.dev', key = 'signal-from-noise-portfolio/visitors';
  let mine = null; try { mine = localStorage.getItem('visitorNo'); } catch (e) {}
  const add = !mine && location.hostname.endsWith('github.io');
  try {
    const r = await fetch(`${api}/${add ? 'hit' : 'get'}/${key}`);
    if (!r.ok) throw 0;
    const { value } = await r.json();
    if (add) { mine = value; try { localStorage.setItem('visitorNo', value); } catch (e) {} }
    $('visitors').textContent = fmt(value);
    if (mine) $('visitorText').textContent = `visitors so far. You were number ${fmt(Number(mine))}.`;
  } catch (e) { $('visitors').textContent = '–'; $('visitorNote').textContent = 'The counter is unavailable right now.'; }
}
