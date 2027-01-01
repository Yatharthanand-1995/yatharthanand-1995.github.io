// This visit, as data. Lives in the browser tab only; nothing is sent anywhere.
export const opened = Date.now();
export const events = [];
export const tabs = new Set();
const findings = new Map();
const listeners = [];

export const onChange = fn => listeners.push(fn);
export function track(type, label) {
  events.push({ type, label, at: Math.round((Date.now() - opened) / 1000) });
  listeners.forEach(fn => fn());
}
export function visit(name) { tabs.add(name); track('view', `opened ${name}`); }

// closed funnel: a step counts only once every step above it is done
export function funnel() {
  const has = t => events.some(e => e.type === t);
  let open = true;
  return [true, has('use'), has('done'), tabs.size > 1, has('contact')].map(done => (open = open && done));
}
export function found(id, line) {
  if (findings.has(id)) return;
  findings.set(id, line);
  const card = document.getElementById('found');
  card.hidden = false;
  card.querySelector('h3').textContent = `What you found (${findings.size} of 3)`;
  card.querySelector('ul').append(Object.assign(document.createElement('li'), { textContent: line }));
  track('done', `finished the ${id} lab`);
}
