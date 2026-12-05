/* ===================== core: math, formatting, parser, canvas engines ===================== */
const C = {
  bg: '#0d1117', bg2: '#121821', grid: '#2b5873', gridFaint: '#1a2430', axis: '#7f93a6',
  i: '#83C167', j: '#FC6255', k: '#58C4DD', v: '#FFD93D', w: '#C792EA', u: '#58C4DD',
  text: '#e6edf3', dim: '#8b98a5', area: 'rgba(255,217,61,0.22)', areaNeg: 'rgba(252,98,85,0.25)',
  good: '#83C167', bad: '#FC6255', teal: '#4fd1c5', orange: '#FF9F43'
};
const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- registry for cleanup on route change ---------- */
const Live = {
  stack: [[]], add(f) { this.stack[this.stack.length - 1].push(f); },
  clear() { this.stack.flat().forEach(f => { try { f(); } catch (e) {} }); this.stack = [[]]; },
  push() { this.stack.push([]); }, pop() { return this.stack.length > 1 ? this.stack.pop() : []; }
};

/* ---------- DOM helpers ---------- */
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid.nodeType ? kid : document.createTextNode(kid));
  return e;
}
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- number formatting ---------- */
function approxFrac(x, maxQ = 12) {
  if (!isFinite(x)) return null;
  for (let q = 1; q <= maxQ; q++) { const p = Math.round(x * q); if (Math.abs(p / q - x) < 1e-9) return [p, q]; }
  return null;
}
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
function fmt(x, d = 2) {
  if (x == null || isNaN(x)) return '?';
  if (Math.abs(x) < 1e-9) return '0';
  const r = Math.round(x);
  if (Math.abs(x - r) < 1e-9) return (r < 0 ? '−' : '') + Math.abs(r);
  const s = (+x.toFixed(d)).toString();
  return s.replace('-', '−');
}
function fmtF(x) { // prefer fraction
  if (x == null || isNaN(x)) return '?';
  const f = approxFrac(x, 12);
  if (f && f[1] !== 1) return (f[0] < 0 ? '−' : '') + Math.abs(f[0]) + '/' + f[1];
  return fmt(x);
}
function fmtS(x) { return (x < 0 ? '− ' : '+ ') + fmt(Math.abs(x)); } // signed for sums
function par(x) { const s = fmt(x); return x < 0 ? '(' + s + ')' : s; }

/* ---------- linear algebra (matrices as row arrays) ---------- */
const LA = {
  I2: () => [[1, 0], [0, 1]], I3: () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  mul(A, B) { return A.map(r => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0))); },
  mv(A, v) { return A.map(r => r.reduce((s, a, k) => s + a * v[k], 0)); },
  det2(A) { return A[0][0] * A[1][1] - A[0][1] * A[1][0]; },
  det3(A) { const [a, b, c] = A[0], [d, e, f] = A[1], [g, hh, i] = A[2]; return a * (e * i - f * hh) - b * (d * i - f * g) + c * (d * hh - e * g); },
  det(A) { return A.length === 2 ? LA.det2(A) : A.length === 3 ? LA.det3(A) : A[0][0]; },
  inv2(A) { const d = LA.det2(A); if (Math.abs(d) < 1e-12) return null; return [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]; },
  inv3(A) {
    const d = LA.det3(A); if (Math.abs(d) < 1e-12) return null;
    const m = A, c = (r1, c1, r2, c2) => m[r1][c1] * m[r2][c2] - m[r1][c2] * m[r2][c1];
    const adj = [[c(1, 1, 2, 2), -c(0, 1, 2, 2), c(0, 1, 1, 2)], [-c(1, 0, 2, 2), c(0, 0, 2, 2), -c(0, 0, 1, 2)], [c(1, 0, 2, 1), -c(0, 0, 2, 1), c(0, 0, 1, 1)]];
    return adj.map(r => r.map(x => x / d));
  },
  inv(A) { return A.length === 2 ? LA.inv2(A) : LA.inv3(A); },
  T(A) { return A[0].map((_, j) => A.map(r => r[j])); },
  col(A, j) { return A.map(r => r[j]); },
  fromCols(...cols) { return cols[0].map((_, i) => cols.map(c => c[i])); },
  add(a, b) { return a.map((x, i) => x + b[i]); }, sub(a, b) { return a.map((x, i) => x - b[i]); },
  scale(a, s) { return a.map(x => x * s); },
  dot(a, b) { return a.reduce((s, x, i) => s + x * b[i], 0); },
  norm(a) { return Math.hypot(...a); },
  cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
  lerpM(A, B, t) { return A.map((r, i) => r.map((x, j) => x + (B[i][j] - x) * t)); },
  eq(a, b, e = 1e-9) { return Math.abs(a - b) < e; },
  rank(A, eps = 1e-9) {
    const m = A.map(r => r.slice()); let rank = 0; const rows = m.length, cols = m[0].length;
    for (let c = 0; c < cols && rank < rows; c++) {
      let p = rank; for (let r = rank + 1; r < rows; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
      if (Math.abs(m[p][c]) < eps) continue;
      [m[rank], m[p]] = [m[p], m[rank]];
      for (let r = 0; r < rows; r++) if (r !== rank) { const f = m[r][c] / m[rank][c]; for (let k = c; k < cols; k++) m[r][k] -= f * m[rank][k]; }
      rank++;
    }
    return rank;
  },
  rref(A, eps = 1e-9) {
    const m = A.map(r => r.slice()); const rows = m.length, cols = m[0].length; let lead = 0; const piv = [];
    for (let r = 0; r < rows && lead < cols; r++) {
      let i = r; while (Math.abs(m[i][lead]) < eps) { i++; if (i === rows) { i = r; lead++; if (lead === cols) return { m, piv }; } }
      [m[i], m[r]] = [m[r], m[i]];
      const lv = m[r][lead]; m[r] = m[r].map(x => x / lv);
      for (let k = 0; k < rows; k++) if (k !== r) { const f = m[k][lead]; m[k] = m[k].map((x, j) => x - f * m[r][j]); }
      piv.push(lead); lead++;
    }
    m.forEach(r => r.forEach((x, j) => { if (Math.abs(x) < eps) r[j] = 0; }));
    return { m, piv };
  },
  nullBasis(A) { // basis vectors of null space
    const { m, piv } = LA.rref(A); const cols = A[0].length; const free = [];
    for (let j = 0; j < cols; j++) if (!piv.includes(j)) free.push(j);
    return free.map(f => { const v = new Array(cols).fill(0); v[f] = 1; piv.forEach((p, r) => { v[p] = -m[r][f]; }); return v; });
  },
  eig2(A) { // real eigen data for 2x2
    const tr = A[0][0] + A[1][1], d = LA.det2(A), m = tr / 2, disc = m * m - d;
    if (disc < -1e-12) return { complex: true, m, im: Math.sqrt(-disc), vals: [] };
    const s = Math.sqrt(Math.max(0, disc)); const vals = Math.abs(s) < 1e-9 ? [m] : [m + s, m - s];
    const vecs = vals.map(l => {
      const B = [[A[0][0] - l, A[0][1]], [A[1][0], A[1][1] - l]];
      const nb = LA.nullBasis(B); return nb;
    });
    return { complex: false, m, vals, vecs };
  },
  solve(A, b) { const Ai = LA.inv(A); return Ai ? LA.mv(Ai, b) : null; }
};

/* ---------- safe expression parser for answers ---------- */
function parseExpr(src) {
  const s = String(src).trim().toLowerCase().replace(/−/g, '-').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/\s+/g, '');
  if (!s) return NaN;
  let i = 0;
  const peek = () => s[i];
  function num() { const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i)); if (!m) return null; i += m[0].length; return parseFloat(m[0]); }
  function primary() {
    if (peek() === '(') { i++; const v = expr(); if (peek() !== ')') throw 0; i++; return v; }
    if (s.startsWith('sqrt', i)) { i += 4; return Math.sqrt(factorNoUnary()); }
    if (peek() === '√') { i++; return Math.sqrt(factorNoUnary()); }
    if (s.startsWith('pi', i)) { i += 2; return Math.PI; }
    const n = num(); if (n == null) throw 0; return n;
  }
  function factorNoUnary() { let b = primary(); if (peek() === '^') { i++; b = Math.pow(b, unary()); } return b; }
  function unary() { if (peek() === '-') { i++; return -unary(); } if (peek() === '+') { i++; return unary(); } return factorNoUnary(); }
  function term() {
    let v = unary();
    for (;;) {
      const c = peek();
      if (c === '*') { i++; v *= unary(); } else if (c === '/') { i++; v /= unary(); }
      else if (c === '(' || c === '√' || (c && /[a-z]/.test(c) && (s.startsWith('sqrt', i) || s.startsWith('pi', i)))) { v *= factorNoUnary(); }
      else break;
    }
    return v;
  }
  function expr() { let v = term(); for (;;) { if (peek() === '+') { i++; v += term(); } else if (peek() === '-') { i++; v -= term(); } else break; } return v; }
  try { const v = expr(); if (i !== s.length) return NaN; return v; } catch (e) { return NaN; }
}

/* ---------- math HTML ---------- */
const CLS = { [C.i]: 'c-i', [C.j]: 'c-j', [C.k]: 'c-k', [C.v]: 'c-v', [C.w]: 'c-w', [C.teal]: 'c-t', [C.orange]: 'c-o' };
function mx(rows, opt = {}) {
  const ncol = rows[0].length, cc = opt.colors || [];
  const cells = rows.map((r, ri) => r.map((x, ci) => { const col = cc[ci], cl = col && CLS[col]; return `<span class="mc${cl ? ' ' + cl : ''}"${col && !cl ? ` style="color:${col}"` : ''}>${typeof x === 'number' ? (opt.frac ? fmtF(x) : fmt(x)) : x}</span>`; }).join('')).join('');
  return `<span class="mx"><span class="mg" style="grid-template-columns:repeat(${ncol},auto)">${cells}</span></span>`;
}
function cv(v, opt = {}) { return mx(v.map(x => [x]), { colors: opt.color ? [opt.color] : [], frac: opt.frac }); }
const IJ = [C.i, C.j, C.k];
const Mi = s => `<i class="mv">${s}</i>`;

/* ---------- stats tween ---------- */
function tween(ms, fn, done) {
  if (REDUCED) { fn(1); done && done(); return () => {}; }
  let stop = false; const t0 = performance.now();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function step(now) { if (stop) return; const t = Math.min(1, (now - t0) / ms); fn(ease(t)); if (t < 1) requestAnimationFrame(step); else done && done(); }
  requestAnimationFrame(step);
  return () => { stop = true; };
}

/* ===================== Plane: 2D canvas engine ===================== */
class Plane {
  constructor(host, opt = {}) {
    this.host = host; this.opt = Object.assign({ range: 5, snap: 0.5, grid: true }, opt);
    this.cv = h('canvas'); host.append(this.cv); this.ctx = this.cv.getContext('2d');
    this.handles = []; this.drag = null; this.onDraw = () => {}; this.range = this.opt.range;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    Live.add(() => this.ro.disconnect());
    const pe = (ev) => { const r = this.cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    this.cv.addEventListener('pointerdown', ev => {
      const [px, py] = pe(ev); let best = null, bd = 22;
      for (const hd of this.handles) { if (hd.hidden && hd.hidden()) continue; const [x, y] = hd.get(); const [sx, sy] = this.toPx(x, y); const d = Math.hypot(sx - px, sy - py); if (d < bd) { bd = d; best = hd; } }
      if (best) { this.drag = best; this.cv.setPointerCapture(ev.pointerId); ev.preventDefault(); this.cv.classList.add('grabbing'); }
    });
    this.cv.addEventListener('pointermove', ev => {
      const [px, py] = pe(ev);
      if (this.drag) {
        let [x, y] = this.toW(px, py); const sn = this.drag.snap ?? this.opt.snap;
        if (sn && !ev.shiftKey) { x = Math.round(x / sn) * sn; y = Math.round(y / sn) * sn; }
        this.drag.set(x, y); this.draw(); this.drag.after && this.drag.after();
      } else {
        let over = false; for (const hd of this.handles) { if (hd.hidden && hd.hidden()) continue; const [x, y] = hd.get(); const [sx, sy] = this.toPx(x, y); if (Math.hypot(sx - px, sy - py) < 22) over = true; }
        this.cv.style.cursor = over ? 'grab' : 'default';
      }
    });
    const end = () => { if (this.drag) { const d = this.drag; this.drag = null; this.cv.classList.remove('grabbing'); d.end && d.end(); } };
    this.cv.addEventListener('pointerup', end); this.cv.addEventListener('pointercancel', end);
  }
  resize() { const r = this.host.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1; this.W = r.width; this.H = r.height; this.cv.width = Math.max(1, r.width * dpr); this.cv.height = Math.max(1, r.height * dpr); this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); this.draw(); }
  get u() { const r = this.W < 520 && !this.opt.fixed ? this.range * 1.18 : this.range; return Math.min(this.W, this.H) / (2 * r); }
  toPx(x, y) { const c = this.opt.center || [0, 0]; return [this.W / 2 + (x - c[0]) * this.u, this.H / 2 - (y - c[1]) * this.u]; }
  toW(px, py) { const c = this.opt.center || [0, 0]; return [(px - this.W / 2) / this.u + c[0], -(py - this.H / 2) / this.u + c[1]]; }
  handle(o) { this.handles.push(o); return o; }
  draw() { if (!this.W) return; const g = this.ctx; g.fillStyle = C.bg; g.fillRect(0, 0, this.W, this.H); this.onDraw(g, this); }
  ext() { return Math.ceil(Math.max(this.W, this.H) / this.u / 2) + 2; }
  bgGrid(alpha = 1) {
    const g = this.ctx, n = this.ext(); g.lineWidth = 1; g.strokeStyle = C.gridFaint; g.globalAlpha = alpha;
    const c = this.opt.center || [0, 0];
    for (let k = -n + Math.round(c[0]); k <= n + Math.round(c[0]); k++) this.seg([k, -n + c[1]], [k, n + c[1]], null);
    for (let k = -n + Math.round(c[1]); k <= n + Math.round(c[1]); k++) this.seg([-n + c[0], k], [n + c[0], k], null);
    g.globalAlpha = 1;
  }
  grid(M, o = {}) { // transformed grid: M is 2x2 rows
    const g = this.ctx, n = o.n || this.ext() * 2, col = o.color || C.grid;
    const P = (x, y) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
    g.lineWidth = o.lw || 1.2; g.strokeStyle = col; g.globalAlpha = o.alpha ?? 1;
    for (let k = -n; k <= n; k++) { if (k === 0) continue; g.beginPath(); this.mt(P(k, -n)); this.lt(P(k, n)); this.mt(P(-n, k)); this.lt(P(n, k)); g.stroke(); }
    g.globalAlpha = 1;
    if (o.axes !== false) { g.lineWidth = 2; g.strokeStyle = o.axisColor || '#d6e2ec'; g.beginPath(); this.mt(P(-n, 0)); this.lt(P(n, 0)); this.mt(P(0, -n)); this.lt(P(0, n)); g.stroke(); }
  }
  axes(color = C.axis) { const g = this.ctx, n = this.ext() + 4; g.strokeStyle = color; g.lineWidth = 1.5; this.seg([-n, 0], [n, 0]); this.seg([0, -n], [0, n]); }
  ticks() { const g = this.ctx; g.fillStyle = C.dim; g.font = '11px "JetBrains Mono",monospace'; g.textAlign = 'center'; const n = Math.floor(this.range * Math.max(1, this.W / this.H)); for (let k = -n; k <= n; k++) { if (!k) continue; const [x, y] = this.toPx(k, 0); g.fillText(k, x, y + 14); } g.textAlign = 'right'; const m = Math.floor(this.range * Math.max(1, this.H / this.W)); for (let k = -m; k <= m; k++) { if (!k) continue; const [x, y] = this.toPx(0, k); g.fillText(k, x - 6, y + 4); } }
  mt(p) { const [x, y] = this.toPx(p[0], p[1]); this.ctx.moveTo(x, y); }
  lt(p) { const [x, y] = this.toPx(p[0], p[1]); this.ctx.lineTo(x, y); }
  seg(a, b, color, lw, dash) { const g = this.ctx; if (color) g.strokeStyle = color; if (lw) g.lineWidth = lw; if (dash) g.setLineDash(dash); g.beginPath(); this.mt(a); this.lt(b); g.stroke(); if (dash) g.setLineDash([]); }
  line(dir, color, lw = 1.5, dash = [6, 6], through = [0, 0]) { const L = this.ext() * 3, n = Math.hypot(dir[0], dir[1]) || 1; const d = [dir[0] / n * L, dir[1] / n * L]; this.seg([through[0] - d[0], through[1] - d[1]], [through[0] + d[0], through[1] + d[1]], color, lw, dash); }
  arrow(from, to, color, o = {}) {
    const g = this.ctx, [x0, y0] = this.toPx(...from), [x1, y1] = this.toPx(...to); const len = Math.hypot(x1 - x0, y1 - y0); const lw = o.lw || 3;
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = lw; g.globalAlpha = o.alpha ?? 1; if (o.dash) g.setLineDash(o.dash);
    if (len < 1) { g.beginPath(); g.arc(x0, y0, 3, 0, 7); g.fill(); g.setLineDash([]); g.globalAlpha = 1; return; }
    const hl = Math.min(14, len * .45), ang = Math.atan2(y1 - y0, x1 - x0);
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(ang) * hl * .8, y1 - Math.sin(ang) * hl * .8); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - hl * Math.cos(ang - .38), y1 - hl * Math.sin(ang - .38)); g.lineTo(x1 - hl * Math.cos(ang + .38), y1 - hl * Math.sin(ang + .38)); g.closePath(); g.fill();
    g.globalAlpha = 1;
    if (o.label) this.label(o.label, to, color, ang, o.labelOff);
  }
  label(text, at, color, ang = -Math.PI / 4, off = 16) {
    const g = this.ctx, [x, y] = this.toPx(...at); const ox = Math.cos(ang) * off, oy = Math.sin(ang) * off;
    g.font = '600 15px "Inter",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 4; g.strokeStyle = C.bg; g.strokeText(text, x + ox, y + oy); g.fillStyle = color; g.fillText(text, x + ox, y + oy); g.textBaseline = 'alphabetic';
  }
  text(text, px, py, color = C.text, o = {}) { const g = this.ctx; g.font = o.font || '600 14px "Inter",system-ui,sans-serif'; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'top'; g.lineWidth = 4; g.strokeStyle = C.bg; g.strokeText(text, px, py); g.fillStyle = color; g.fillText(text, px, py); g.textBaseline = 'alphabetic'; }
  poly(pts, fill, stroke, lw = 1.5) { const g = this.ctx; g.beginPath(); pts.forEach((p, k) => k ? this.lt(p) : this.mt(p)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
  dot(p, color, r = 4) { const g = this.ctx, [x, y] = this.toPx(...p); g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  knob(p, color) { const g = this.ctx, [x, y] = this.toPx(...p); g.strokeStyle = color; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); }
  hint(text) { this.text(text, 12, this.H - 26, C.dim, { font: '12px "Inter",system-ui,sans-serif' }); }
}

/* ===================== Space: 3D canvas engine ===================== */
class Space {
  constructor(host, opt = {}) {
    this.host = host; this.opt = Object.assign({ scale: 3.2, yaw: -0.65, pitch: 0.42, auto: false }, opt);
    this.yaw = this.opt.yaw; this.pitch = this.opt.pitch; this.items = []; this.onDraw = () => {};
    this.cv = h('canvas'); host.append(this.cv); this.ctx = this.cv.getContext('2d');
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host); Live.add(() => { this.ro.disconnect(); this.dead = true; });
    let last = null;
    this.cv.addEventListener('pointerdown', ev => { last = [ev.clientX, ev.clientY]; this.cv.setPointerCapture(ev.pointerId); this.cv.classList.add('grabbing'); this.userMoved = true; });
    this.cv.addEventListener('pointermove', ev => { if (!last) return; this.yaw -= (ev.clientX - last[0]) * 0.008; this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch + (ev.clientY - last[1]) * 0.008)); last = [ev.clientX, ev.clientY]; this.draw(); });
    const end = () => { last = null; this.cv.classList.remove('grabbing'); };
    this.cv.addEventListener('pointerup', end); this.cv.addEventListener('pointercancel', end);
    this.cv.style.cursor = 'grab';
    if (this.opt.auto && !REDUCED) { const spin = () => { if (this.dead) return; if (!this.userMoved && !document.hidden) { this.yaw += 0.0025; this.draw(); } requestAnimationFrame(spin); }; requestAnimationFrame(spin); }
  }
  resize() { const r = this.host.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1; this.W = r.width; this.H = r.height; this.cv.width = Math.max(1, r.width * dpr); this.cv.height = Math.max(1, r.height * dpr); this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); this.draw(); }
  proj(p) { // math coords: z up
    const [x, y, z] = p; const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const X = x * cy - y * sy, Y = x * sy + y * cy; // rotate about z
    const depth = Y * cp + z * sp, up = z * cp - Y * sp;
    const s = Math.min(this.W, this.H) / (2 * this.opt.scale) * 0.92;
    const f = 1 / (1 - depth * 0.04); // mild perspective
    return [this.W / 2 + X * s * f, this.H / 2 - up * s * f, depth];
  }
  draw() {
    if (!this.W) return; const g = this.ctx; g.fillStyle = C.bg; g.fillRect(0, 0, this.W, this.H);
    this.items = []; this.onDraw(this);
    this.items.sort((a, b) => a.d - b.d);
    for (const it of this.items) it.paint(g);
  }
  seg(a, b, color, lw = 1, o = {}) { const A = this.proj(a), B = this.proj(b); this.items.push({ d: (A[2] + B[2]) / 2 + (o.bias || 0), paint: g => { g.strokeStyle = color; g.lineWidth = lw; g.globalAlpha = o.alpha ?? 1; if (o.dash) g.setLineDash(o.dash); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } }); }
  arrow(a, b, color, o = {}) {
    const A = this.proj(a), B = this.proj(b); const lw = o.lw || 3;
    this.items.push({ d: Math.max(A[2], B[2]) + 0.01 + (o.bias || 0), paint: g => {
      const len = Math.hypot(B[0] - A[0], B[1] - A[1]); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = lw;
      if (len < 2) { g.beginPath(); g.arc(A[0], A[1], 3, 0, 7); g.fill(); return; }
      const ang = Math.atan2(B[1] - A[1], B[0] - A[0]), hl = Math.min(13, len * .45);
      g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0] - Math.cos(ang) * hl * .8, B[1] - Math.sin(ang) * hl * .8); g.stroke();
      g.beginPath(); g.moveTo(B[0], B[1]); g.lineTo(B[0] - hl * Math.cos(ang - .4), B[1] - hl * Math.sin(ang - .4)); g.lineTo(B[0] - hl * Math.cos(ang + .4), B[1] - hl * Math.sin(ang + .4)); g.closePath(); g.fill();
      if (o.label) { g.font = '600 15px Inter,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const lx = B[0] + Math.cos(ang) * 16, ly = B[1] + Math.sin(ang) * 16; g.lineWidth = 4; g.strokeStyle = C.bg; g.strokeText(o.label, lx, ly); g.fillStyle = color; g.fillText(o.label, lx, ly); g.textBaseline = 'alphabetic'; }
    } });
  }
  poly(pts, fill, stroke, o = {}) { const P = pts.map(p => this.proj(p)); const d = P.reduce((s, p) => s + p[2], 0) / P.length; this.items.push({ d: d + (o.bias || 0), paint: g => { g.beginPath(); P.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = o.lw || 1; g.stroke(); } } }); }
  dot(p, color, r = 3.5) { const P = this.proj(p); this.items.push({ d: P[2] + 0.02, paint: g => { g.fillStyle = color; g.beginPath(); g.arc(P[0], P[1], r, 0, 7); g.fill(); } }); }
  text(t, p, color = C.text) { const P = this.proj(p); this.items.push({ d: 99, paint: g => { g.font = '600 13px Inter,system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = C.bg; g.strokeText(t, P[0], P[1]); g.fillStyle = color; g.fillText(t, P[0], P[1]); } }); }
  axes(n = 3, M) { // optionally transformed axes
    const T = p => M ? LA.mv(M, p) : p;
    const cols = ['#5c6b7a', '#5c6b7a', '#5c6b7a'];
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, k) => this.seg(T(LA.scale(e, -n)), T(LA.scale(e, n)), cols[k], 1.2, { bias: -5 }));
    this.text('x', T([n + .35, 0, 0]), C.dim); this.text('y', T([0, n + .35, 0]), C.dim); this.text('z', T([0, 0, n + .35]), C.dim);
  }
  floor(n = 3, M, color = C.gridFaint) { const T = p => M ? LA.mv(M, p) : p; for (let k = -n; k <= n; k++) { this.seg(T([k, -n, 0]), T([k, n, 0]), color, 1, { bias: -10 }); this.seg(T([-n, k, 0]), T([n, k, 0]), color, 1, { bias: -10 }); } }
  box(M, fill = 'rgba(255,217,61,0.16)', stroke = C.v) { // unit cube image under M (cols are images)
    const c = [0, 1].flatMap(a => [0, 1].flatMap(b => [0, 1].map(c2 => [a, b, c2]))); const T = p => LA.mv(M, p);
    const faces = [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]];
    faces.forEach(f => this.poly(f.map(T), fill, stroke, { lw: 1 }));
  }
  plane(u, v, n = 3, fill = 'rgba(88,196,221,0.14)', stroke = 'rgba(88,196,221,0.45)') { // span of u,v drawn as grid patch
    const P = (a, b) => LA.add(LA.scale(u, a), LA.scale(v, b));
    for (let a = -n; a < n; a++) for (let b = -n; b < n; b++) this.poly([P(a, b), P(a + 1, b), P(a + 1, b + 1), P(a, b + 1)], fill, stroke, { lw: .6, bias: -2 });
  }
}

/* ===================== UI widgets: matrix editor, sliders, segmented ===================== */
function matrixEditor(vals, onChange, o = {}) {
  const rows = vals.length, cols = vals[0].length; const colors = o.colors || IJ;
  const wrap = h('div', { class: 'medit' + (o.small ? ' small' : '') });
  if (o.label) wrap.append(h('span', { class: 'mlab', html: o.label }));
  const br = h('div', { class: 'mbr' }); const grid = h('div', { class: 'mgrid', style: `grid-template-columns:repeat(${cols},minmax(0,1fr))` });
  const inputs = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const inp = h('input', { type: 'text', inputmode: 'decimal', value: fmtIn(vals[r][c]), 'aria-label': `row ${r + 1} column ${c + 1}`, style: `color:${colors[c] || 'inherit'};border-color:${colors[c] || 'var(--line)'}` });
    inp.addEventListener('input', () => { const v = parseExpr(inp.value); if (!isNaN(v)) { vals[r][c] = v; inp.classList.remove('err'); onChange && onChange(vals); } else inp.classList.add('err'); });
    inp.addEventListener('keydown', e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const st = e.shiftKey ? 0.1 : 0.5; vals[r][c] = Math.round((vals[r][c] + (e.key === 'ArrowUp' ? st : -st)) * 100) / 100; inp.value = fmtIn(vals[r][c]); onChange && onChange(vals); } });
    inputs.push(inp); grid.append(inp);
  }
  br.append(grid); wrap.append(br);
  return { el: wrap, set(v) { vals = v; inputs.forEach((inp, k) => { const r = Math.floor(k / cols), c = k % cols; if (document.activeElement !== inp) inp.value = fmtIn(v[r][c]); inp.classList.remove('err'); }); }, get: () => vals };
}
function fmtIn(x) { if (Math.abs(x) < 1e-9) return '0'; const r = Math.round(x * 1000) / 1000; return String(r); }
function slider(label, min, max, step, val, onInput, o = {}) {
  const out = h('output', { text: fmt(val) });
  const inp = h('input', { type: 'range', min, max, step, value: val, 'aria-label': label.replace(/<[^>]+>/g, '') });
  inp.addEventListener('input', () => { out.textContent = fmt(+inp.value); onInput(+inp.value); });
  const el = h('label', { class: 'sl' }, h('span', { class: 'sll', html: label }), inp, out);
  if (o.color) el.style.setProperty('--thumb', o.color);
  return { el, set(v) { inp.value = v; out.textContent = fmt(v); }, get: () => +inp.value };
}
function seg(options, val, onPick) { // segmented control
  const el = h('div', { class: 'segc', role: 'group' });
  const btns = options.map(([v, lab]) => { const b = h('button', { type: 'button', class: v === val ? 'on' : '', html: lab }); b.addEventListener('click', () => { btns.forEach(x => x.classList.remove('on')); b.classList.add('on'); onPick(v); }); el.append(b); return b; });
  return el;
}
function btn(label, onClick, cls = '') { return h('button', { type: 'button', class: 'btn ' + cls, html: label, onclick: onClick }); }
function check(label, val, onChange) { const i = h('input', { type: 'checkbox' }); i.checked = val; i.addEventListener('change', () => onChange(i.checked)); return h('label', { class: 'ck' }, i, h('span', { html: label })); }
function stage(cls = '') { return h('div', { class: 'stage ' + cls }); }
function panel(title, ...kids) { return h('div', { class: 'wpanel' }, title ? h('div', { class: 'wtitle', html: title }) : null, ...kids); }
function widget(title, sub) { const el = h('figure', { class: 'widget' }); if (title) el.append(h('figcaption', {}, h('span', { class: 'wt', html: title }), sub ? h('span', { class: 'ws', html: sub }) : null)); return el; }

/* ---------- seeded random for generators ---------- */
const R = {
  int(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
  nz(a, b) { let x; do { x = R.int(a, b); } while (x === 0); return x; },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  mat(n, m, a = -3, b = 3) { return Array.from({ length: n }, () => Array.from({ length: m }, () => R.int(a, b))); },
  vec(n, a = -4, b = 4) { return Array.from({ length: n }, () => R.int(a, b)); },
  unimod() { // integer 2x2 with det ±1
    const opts = [[[1, 1], [0, 1]], [[2, 1], [1, 1]], [[1, 2], [1, 3]], [[3, 2], [1, 1]], [[1, 0], [2, 1]], [[2, 3], [1, 2]], [[1, -1], [1, 0]], [[0, 1], [1, 1]], [[1, 1], [1, 2]], [[2, -1], [1, 0]], [[1, -2], [0, 1]], [[3, 1], [2, 1]]];
    return R.pick(opts).map(r => r.slice());
  }
};
