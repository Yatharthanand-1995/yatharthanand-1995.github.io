// A shape is a list of n points [x, y, colour] inside a w × h box.
// Colours: 0 quiet, 1 signal, 2 cool, 3 faded out.
const rnd = (a, b) => a + Math.random() * (b - a);
const blob = (x, y, r, c) => { const t = rnd(0, 7), d = Math.sqrt(Math.random()) * r; return [x + Math.cos(t) * d, y + Math.sin(t) * d, c]; };
const box = (x, y, w, h, c) => [x + Math.random() * w, y + Math.random() * h, c];

// spread n dots over parts by weight
function share(n, parts) {
  const total = parts.reduce((s, p) => s + p.weight, 0), out = [];
  let acc = 0, done = 0;
  for (const p of parts) {
    acc += p.weight;
    const end = Math.round(n * acc / total);
    for (let i = 0; done < end; done++, i++) out.push(p.point(i, Math.max(1, end - done + i)));
  }
  return out;
}

const shapes = {
  noise(n, w, h, s, view) {
    return Array.from({ length: n }, () => [rnd(-view.x, view.W - view.x), rnd(-view.y, view.H - view.y), Math.random() < .06 ? 1 : 0]);
  },
  signal(n, w, h) {
    return Array.from({ length: n }, (_, i) => {
      const node = i % 3 === 0, k = node ? Math.floor(Math.random() * 5) / 4 : Math.random();
      return blob(k * w, h * (.88 - .72 * k) + Math.sin(k * 11) * h * .05, node ? 18 : 4, 1);
    });
  },
  clusters(n, w, h) {
    const c = [[.28, .25], [.74, .33], [.3, .73], [.72, .77]], r = Math.min(w, h) * .17;
    return Array.from({ length: n }, (_, i) => { const k = i % 4; return blob(c[k][0] * w, c[k][1] * h, r, k < 3 ? 1 : 2); });
  },
  grid(n, w, h) {
    const cols = Math.ceil(Math.sqrt(n)), sz = Math.min(w, h);
    return Array.from({ length: n }, (_, i) => {
      const x = i % cols, y = Math.floor(i / cols);
      return [(w - sz) / 2 + x / cols * sz, (h - sz) / 2 + y / cols * sz, (x + y) % 9 === 0 ? 1 : 0];
    });
  },
  text(n, w, h, { text }) {
    const o = document.createElement('canvas');
    o.width = Math.max(1, Math.round(w)); o.height = Math.max(1, Math.round(h));
    const c = o.getContext('2d', { willReadFrequently: true }), font = f => `700 ${f}px Arial, sans-serif`;
    let f = Math.min(o.height * .7, 260); c.font = font(f);
    f = Math.min(f, f * o.width * .94 / c.measureText(text).width); c.font = font(f);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, o.width / 2, o.height / 2);
    const d = c.getImageData(0, 0, o.width, o.height).data, pts = [];
    for (let y = 0; y < o.height; y += 4) for (let x = 0; x < o.width; x += 4) if (d[(y * o.width + x) * 4 + 3] > 128) pts.push([x, y]);
    return Array.from({ length: n }, (_, i) => { const p = pts[Math.floor(i * pts.length / n)] || [o.width / 2, o.height / 2]; return [p[0], p[1], 1]; });
  },

  // one column per month; each dot is a client, faded once they have left
  cohort(n, w, h, { kept, base, month }) {
    const cols = kept.length, per = Math.floor(n / cols), cw = w / cols;
    const across = Math.max(3, Math.floor(cw * .75 / 6)), rows = Math.ceil(per / across);
    return Array.from({ length: n }, (_, i) => {
      const m = Math.min(cols - 1, Math.floor(i / per)), j = i - m * per;
      if (j >= per) return [cw * .12, h - .5 / rows * h, 3]; // spare dots hide behind the first one
      const f = j / per, c = f >= kept[m] ? 3 : f >= base[m] ? 2 : m === month ? 1 : 0;
      return [m * cw + cw * .12 + (j % across) / across * cw * .76, h - (Math.floor(j / across) + .5) / rows * h, c];
    });
  },

  // five solid bars, narrowing; amber once the visitor reaches that step
  funnel(n, w, h, { reached }) {
    const bh = h / reached.length, tall = bh * .74;
    const widths = reached.map((_, i) => w * (1 - i * .15)), all = widths.reduce((a, b) => a + b, 0);
    return share(n, reached.map((on, i) => {
      const bw = widths[i], count = Math.round(n * bw / all);
      const rows = Math.max(2, Math.round(Math.sqrt(count * tall / bw))), cols = Math.ceil(count / rows);
      return { weight: bw, point: k => [(w - bw) / 2 + (Math.floor(k / rows) % cols + .5) / cols * bw, i * bh + (bh - tall) / 2 + (k % rows + .5) / rows * tall, on ? 1 : 0] };
    }));
  },

  // nodes and links, positions given as fractions of the box
  tree(n, w, h, { nodes, links }) {
    const parts = nodes.map(([x, y], i) => ({ weight: i === 0 ? 3 : i < 4 ? 2 : 1, point: () => blob(x * w, y * h, i === 0 ? 30 : i < 4 ? 22 : 15, i === 0 ? 1 : i < 4 ? 2 : 0) }));
    for (const [a, b] of links) parts.push({ weight: .7, point: () => { const t = Math.random(); return [(nodes[a][0] + (nodes[b][0] - nodes[a][0]) * t) * w, (nodes[a][1] + (nodes[b][1] - nodes[a][1]) * t) * h, 0]; } });
    return share(n, parts);
  },

  // messy scatter: some rows are duplicates or errors
  messy(n, w, h) {
    return Array.from({ length: n }, (_, i) => box(0, 0, w, h, i % 7 === 0 ? 1 : 0));
  },
  // the same rows in a tidy table, bad rows set aside underneath
  tidy(n, w, h) {
    const good = n - Math.ceil(n / 7), cols = Math.ceil(Math.sqrt(good * w / (h * .82))), rows = Math.ceil(good / cols);
    let k = 0;
    return Array.from({ length: n }, (_, i) => {
      if (i % 7 === 0) return box(0, h * .92, w, h * .08, 3);
      const j = k++;
      return [(j % cols + .5) / cols * w, (Math.floor(j / cols) + .5) / rows * h * .84, 2];
    });
  },
  star(n, w, h) {
    const nodes = [[.5, .5], [.18, .18], [.82, .18], [.18, .82], [.82, .82]];
    const r = Math.min(w, h);
    const parts = nodes.map(([x, y], i) => ({ weight: i ? 2 : 4, point: () => blob(x * w, y * h, r * (i ? .11 : .17), i ? 2 : 1) }));
    for (let i = 1; i < 5; i++) parts.push({ weight: .8, point: () => { const t = Math.random(); return [(.5 + (nodes[i][0] - .5) * t) * w, (.5 + (nodes[i][1] - .5) * t) * h, 0]; } });
    return share(n, parts);
  },
  bars(n, w, h, { values }) {
    const bw = w / values.length;
    return share(n, values.map((v, i) => ({ weight: v, point: () => box(i * bw + bw * .15, h * (1 - v), bw * .7, h * v, i === values.length - 1 ? 1 : 2) })));
  },
  // 100 units of stock; sold ones lit, wasted ones faded
  stock(n, w, h, { sold }) {
    return Array.from({ length: n }, (_, i) => {
      const u = i % 100;
      return blob((u % 10 + .5) / 10 * w, (Math.floor(u / 10) + .5) / 10 * h, Math.min(w, h) / 28, u < sold ? 1 : 3);
    });
  }
};

export function targets(spec, n, w, h, view) {
  return shapes[spec.type](n, w, h, spec, view);
}
