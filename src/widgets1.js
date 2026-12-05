/* ===================== Widgets, part 1 (chapters 1–7) ===================== */
const W = {};

/* ---------- shared: the transformation lab ---------- */
const PRESETS2 = [
  ['Identity', [[1, 0], [0, 1]]], ['Rotate 90°', [[0, -1], [1, 0]]], ['Shear', [[1, 1], [0, 1]]], ['Stretch', [[3, 0], [0, 2]]],
  ['Reflect', [[0, 1], [1, 0]]], ['Flip', [[1, 2], [1, -1]]], ['Squish to a line', [[1, 2], [0.5, 1]]], ['[1 3; 2 1]', [[1, 3], [2, 1]]],
  ['Rotate 30°', [[Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6)], [Math.sin(Math.PI / 6), Math.cos(Math.PI / 6)]]], ['Eigen demo', [[3, 1], [0, 2]]]
];
W.transformLab = function (host, cfg = {}) {
  cfg = Object.assign({ M: [[1, 3], [-2, 0]], v: [-1, 2], showV: true, presets: true, det: false, eigen: false, fan: false, blob: false, range: 4.5, startT: 1, autoplay: true, presetList: null, title: 'Transformation lab', sub: 'Drag the tips of <b style="color:' + C.i + '">î</b> and <b style="color:' + C.j + '">ĵ</b>, or type into the matrix.' }, cfg);
  const wd = widget(cfg.title, cfg.sub); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body);
  const st = stage(); body.append(st);
  const side = h('div', { class: 'wside' }); body.append(side);
  let M = cfg.M.map(r => r.slice()), t = cfg.autoplay ? 0 : cfg.startT, v = cfg.v.slice();
  const flags = { det: cfg.det, eigen: cfg.eigen, fan: cfg.fan, showV: cfg.showV, blob: cfg.blob, ghost: true };
  const p = new Plane(st, { range: cfg.range, snap: 0.5 });
  const Mt = () => LA.lerpM(LA.I2(), M, t);
  const blobPts = Array.from({ length: 40 }, (_, k) => { const a = k / 40 * Math.PI * 2; const r = 0.5 + 0.15 * Math.sin(3 * a) + 0.07 * Math.cos(5 * a); return [-1.3 + r * Math.cos(a), 1.2 + r * Math.sin(a)]; });
  const shoelace = pts => pts.reduce((s, q, k) => { const n = pts[(k + 1) % pts.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) / 2;
  p.onDraw = (g) => {
    const A = Mt();
    if (flags.ghost) p.bgGrid();
    p.grid(A);
    if (flags.det) {
      const a = LA.col(A, 0), b = LA.col(A, 1), d = LA.det2(A);
      p.poly([[0, 0], a, LA.add(a, b), b], d >= 0 ? C.area : C.areaNeg, d >= 0 ? C.v : C.j, 1.5);
      const c = LA.scale(LA.add(a, b), 0.5); const [px, py] = p.toPx(...c);
      p.text('area ' + fmt(d), px, py - 8, d >= 0 ? C.v : C.j, { align: 'center' });
    }
    if (flags.blob) {
      const pts = blobPts.map(q => LA.mv(A, q)); p.poly(pts, 'rgba(199,146,234,0.28)', C.w, 1.5);
      const a0 = Math.abs(shoelace(blobPts)), a1 = Math.abs(shoelace(pts)); const c = pts.reduce((s, q) => LA.add(s, LA.scale(q, 1 / pts.length)), [0, 0]); const [px, py] = p.toPx(...c);
      p.text(`×${fmt(a1 / a0)}`, px, py - 8, C.w, { align: 'center' });
    }
    if (flags.eigen) {
      const e = LA.eig2(M);
      if (!e.complex) e.vecs.forEach((vs, k) => vs.forEach(ev => { p.line(ev, C.v, 1.6, [7, 6]); const n = LA.norm(ev); const tip = LA.scale(ev, 3.4 / n); p.label('λ=' + fmt(e.vals[k]), tip, C.v, 0, 0); }));
    }
    if (flags.fan) {
      for (let k = 0; k < 24; k++) {
        const a = k / 24 * Math.PI * 2, u = [1.6 * Math.cos(a), 1.6 * Math.sin(a)], im = LA.mv(A, u), full = LA.mv(M, u);
        const cr = Math.abs(full[0] * u[1] - full[1] * u[0]) / (LA.norm(full) * LA.norm(u) + 1e-9);
        p.arrow([0, 0], im, cr < 1e-6 ? C.v : 'rgba(160,180,200,0.55)', { lw: cr < 1e-6 ? 3 : 1.6 });
      }
      const e = LA.eig2(M); if (!e.complex) e.vecs.forEach(vs => vs.forEach(ev => { const u = LA.scale(ev, 1.6 / LA.norm(ev)); [u, LA.scale(u, -1)].forEach(q => p.arrow([0, 0], LA.mv(A, q), C.v, { lw: 3 })); }));
    }
    if (flags.showV) {
      if (t > 0.001) p.arrow([0, 0], v, 'rgba(255,217,61,0.35)', { lw: 2, dash: [5, 5] });
      const im = LA.mv(A, v);
      // linear-combination guides
      const a = LA.col(A, 0), b = LA.col(A, 1);
      p.seg([0, 0], LA.scale(a, v[0]), 'rgba(131,193,103,0.55)', 2, [4, 4]); p.seg(LA.scale(a, v[0]), im, 'rgba(252,98,85,0.55)', 2, [4, 4]);
      p.arrow([0, 0], im, C.v, { label: 'v', lw: 3.2 });
      p.knob(v, 'rgba(255,217,61,0.5)');
    }
    p.arrow([0, 0], LA.col(A, 0), C.i, { label: 'î', lw: 4 }); p.arrow([0, 0], LA.col(A, 1), C.j, { label: 'ĵ', lw: 4 });
    p.knob(LA.col(A, 0), C.i); p.knob(LA.col(A, 1), C.j);
    p.hint(t < 1 ? `playing… ${Math.round(t * 100)}%` : 'drag î, ĵ' + (flags.showV ? ' or the dashed v' : '') + ' · Shift = no snap');
  };
  const ed = matrixEditor(M, (m) => { M = m; t = 1; update(); });
  p.handle({ get: () => LA.col(Mt(), 0), set: (x, y) => { t = 1; M[0][0] = x; M[1][0] = y; ed.set(M); }, after: update });
  p.handle({ get: () => LA.col(Mt(), 1), set: (x, y) => { t = 1; M[0][1] = x; M[1][1] = y; ed.set(M); }, after: update });
  p.handle({ hidden: () => !flags.showV, get: () => v, set: (x, y) => { v = [x, y]; }, after: update, snap: 0.5 });
  const ro = h('div', { class: 'readout' });
  let stopAnim = null;
  function play(from = 0) { stopAnim && stopAnim(); t = from; stopAnim = tween(1600, k => { t = from + (1 - from) * k; p.draw(); update(true); }); }
  function update(light) {
    const A = M, d = LA.det2(A), im = LA.mv(A, v);
    let html = `<div class="row">${mx(A, { colors: IJ })}<span class="note">Column 1 is where <b class="ci">î</b> lands, column 2 is where <b class="cj">ĵ</b> lands.</span></div>`;
    if (flags.showV) html += `<div class="calc">${mx(A, { colors: IJ })}${cv(v, { color: C.v })} = ${fmt(v[0])}${cv(LA.col(A, 0), { color: C.i })} ${v[1] < 0 ? '−' : '+'} ${fmt(Math.abs(v[1]))}${cv(LA.col(A, 1), { color: C.j })} = ${cv(im, { color: C.v })}</div>`;
    html += `<div class="chips"><span class="chip">det = <b>${fmt(d)}</b></span><span class="chip">${Math.abs(d) < 1e-9 ? 'squishes space to ' + (LA.rank(A) ? 'a line' : 'a point') : d < 0 ? 'flips orientation' : 'keeps orientation'}</span>`;
    if (flags.eigen) { const e = LA.eig2(A); html += e.complex ? `<span class="chip">no real eigenvectors (λ = ${fmt(e.m)} ± ${fmt(e.im)}i)</span>` : `<span class="chip">eigenvalues ${e.vals.map(fmt).join(', ')}</span>`; }
    html += '</div>';
    ro.innerHTML = html; if (!light) p.draw(); cfg.onChange && cfg.onChange(M, api);
  }
  side.append(panel('Matrix', ed.el));
  const ctr = h('div', { class: 'ctrls' }, btn('▶ Play from identity', () => play(0), 'pri'), btn('Reset', () => { M = [[1, 0], [0, 1]]; ed.set(M); t = 1; update(); }));
  side.append(ctr);
  if (cfg.presets) { const pl = h('div', { class: 'presets' }); (cfg.presetList || PRESETS2).forEach(([n, m]) => pl.append(btn(n, () => { M = m.map(r => r.slice()); ed.set(M); update(); play(0); }, 'ghost'))); side.append(panel('Try', pl)); }
  const tg = h('div', { class: 'toggles' });
  [['det', 'Unit square (determinant)'], ['blob', 'Blob area ratio'], ['eigen', 'Eigenvector lines'], ['fan', 'Vector fan'], ['showV', 'Vector v']].forEach(([k, lab]) => { if (cfg.toggles === false) return; if (cfg.toggles && !cfg.toggles.includes(k)) return; tg.append(check(lab, flags[k], val => { flags[k] = val; update(); })); });
  if (tg.children.length) side.append(panel('Show', tg));
  body.append(ro);
  update();
  if (cfg.autoplay) setTimeout(() => play(0), 350);
  const api = { get M() { return M; }, setM(m, anim = true) { M = m.map(r => r.slice()); ed.set(M); update(); if (anim) play(0); }, plane: p, flags, redraw: update };
  return api;
};

/* ---------- Ch1: vectors ---------- */
W.vectors = function (host) {
  const wd = widget('Vector playground', 'Drag the tips. The same arrows, read as lists of numbers.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let v = [1, 2], w = [3, -1], c = 2, mode = 'add';
  const p = new Plane(st, { range: 5, snap: 0.5 });
  p.onDraw = () => {
    p.bgGrid(); p.axes(); p.ticks();
    if (mode === 'add') {
      const s = LA.add(v, w);
      p.arrow([0, 0], w, 'rgba(199,146,234,0.3)', { lw: 2, dash: [5, 5] });
      p.arrow([0, 0], v, C.v, { label: 'v' }); p.arrow(v, s, C.w, { label: 'w' }); p.arrow([0, 0], s, C.teal, { label: 'v + w', lw: 3.5 });
      p.knob(v, C.v); p.knob(w, 'rgba(199,146,234,.6)');
    } else if (mode === 'walk') {
      const s = LA.add(v, w);
      const path1 = [[0, 0], [v[0], 0], v, [v[0] + w[0], v[1]], s];
      const path2 = [[0, 0], [v[0] + w[0], 0], s];
      p.ctx.setLineDash([]); p.ctx.lineWidth = 3; p.ctx.strokeStyle = 'rgba(255,217,61,.7)'; p.ctx.beginPath(); path1.forEach((q, k) => k ? p.lt(q) : p.mt(q)); p.ctx.stroke();
      p.ctx.strokeStyle = C.teal; p.ctx.setLineDash([8, 6]); p.ctx.beginPath(); path2.forEach((q, k) => k ? p.lt(q) : p.mt(q)); p.ctx.stroke(); p.ctx.setLineDash([]);
      p.arrow([0, 0], s, C.teal, { label: 'v + w' }); p.knob(v, C.v); p.knob(w, 'rgba(199,146,234,.6)');
      p.arrow([0, 0], v, 'rgba(255,217,61,0.35)', { lw: 2 }); p.arrow([0, 0], w, 'rgba(199,146,234,0.35)', { lw: 2 });
    } else {
      p.arrow([0, 0], v, 'rgba(255,217,61,0.35)', { lw: 2, label: 'v' });
      p.arrow([0, 0], LA.scale(v, c), c < 0 ? C.j : C.teal, { label: fmt(c) + 'v', lw: 3.5 }); p.knob(v, C.v);
      p.line(v, 'rgba(255,255,255,0.12)', 1, [3, 5]);
    }
    p.hint('drag the circled tips');
  };
  p.handle({ get: () => v, set: (x, y) => v = [x, y], after: upd });
  p.handle({ hidden: () => mode === 'scale', get: () => w, set: (x, y) => w = [x, y], after: upd });
  const ro = h('div', { class: 'readout' });
  const sc = slider('scalar c', -3, 3, 0.1, c, x => { c = x; upd(); });
  function upd() {
    const s = LA.add(v, w);
    if (mode === 'add') ro.innerHTML = `<div class="calc">${cv(v, { color: C.v })} + ${cv(w, { color: C.w })} = ${cv([`${fmt(v[0])} ${fmtS(w[0])}`, `${fmt(v[1])} ${fmtS(w[1])}`])} = ${cv(s, { color: C.teal })}</div><p class="note">Match up the terms and add. Tip-to-tail is the same as walking along v, then along w.</p>`;
    else if (mode === 'walk') ro.innerHTML = `<p class="note">Yellow path: walk ${fmt(v[0])} right, ${fmt(v[1])} up, then ${fmt(w[0])} right, ${fmt(w[1])} up. Regroup all horizontal steps first (teal): ${fmt(v[0])} ${fmtS(w[0])} = <b>${fmt(s[0])}</b> right, then ${fmt(v[1])} ${fmtS(w[1])} = <b>${fmt(s[1])}</b> up. That regrouping <i>is</i> the coordinate rule for addition.</p>`;
    else ro.innerHTML = `<div class="calc">${fmt(c)} · ${cv(v, { color: C.v })} = ${cv([`${fmt(c)}·${par(v[0])}`, `${fmt(c)}·${par(v[1])}`])} = ${cv(LA.scale(v, c), { color: C.teal })}</div><p class="note">${c < 0 ? 'A negative scalar flips the arrow, then stretches it.' : Math.abs(c) < 1 ? 'A scalar between −1 and 1 squishes the arrow.' : 'A scalar greater than 1 stretches it.'} Every component gets multiplied by the same number.</p>`;
    sc.el.hidden = mode !== 'scale'; p.draw();
  }
  side.append(panel('Operation', seg([['add', 'Add'], ['walk', 'Walk it'], ['scale', 'Scale']], mode, m => { mode = m; upd(); })), sc.el);
  side.append(panel('Presets', h('div', { class: 'presets' }, btn('Video example: (1,2) + (3,−1)', () => { v = [1, 2]; w = [3, -1]; upd(); }, 'ghost'), btn('Opposites', () => { v = [2, 1]; w = [-2, -1]; upd(); }, 'ghost'))));
  body.append(ro); upd();
};

/* ---------- Ch2: span (2D) ---------- */
W.span2D = function (host) {
  const wd = widget('Linear combinations and span', 'Turn the two knobs a and b. Where can the tip of a·v + b·w reach?'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let v = [2, 1], w = [-1, 1.5], a = 1.5, b = -1, trail = [], showLattice = false, showSpan = true;
  const p = new Plane(st, { range: 5, snap: 0.5 });
  p.onDraw = () => {
    p.bgGrid(); p.axes();
    const dep = Math.abs(v[0] * w[1] - v[1] * w[0]) < 1e-9;
    if (showSpan) {
      if (dep) { const d = LA.norm(v) > 1e-9 ? v : w; if (LA.norm(d) > 1e-9) p.line(d, 'rgba(88,196,221,0.6)', 6, null); }
      else { p.ctx.fillStyle = 'rgba(88,196,221,0.06)'; p.ctx.fillRect(0, 0, p.W, p.H); }
    }
    if (showLattice && !dep) p.grid(LA.fromCols(v, w), { color: 'rgba(199,146,234,0.35)', axes: false });
    trail.forEach(q => p.dot(q, 'rgba(255,217,61,0.55)', 2.2));
    const r = LA.add(LA.scale(v, a), LA.scale(w, b));
    p.arrow([0, 0], LA.scale(v, a), 'rgba(131,193,103,0.6)', { lw: 2.5 }); p.arrow(LA.scale(v, a), r, 'rgba(252,98,85,0.6)', { lw: 2.5 });
    p.arrow([0, 0], v, C.i, { label: 'v' }); p.arrow([0, 0], w, C.j, { label: 'w' });
    p.arrow([0, 0], r, C.v, { label: 'av + bw', lw: 3.5 });
    p.knob(v, C.i); p.knob(w, C.j);
    p.hint(dep ? 'v and w line up: the span is only a line' : 'v and w point in different directions: the span is the whole plane');
  };
  p.handle({ get: () => v, set: (x, y) => v = [x, y], after: upd }); p.handle({ get: () => w, set: (x, y) => w = [x, y], after: upd });
  const sa = slider('a', -3, 3, 0.05, a, x => { a = x; trail.push(LA.add(LA.scale(v, a), LA.scale(w, b))); upd(); }, { color: C.i });
  const sb = slider('b', -3, 3, 0.05, b, x => { b = x; trail.push(LA.add(LA.scale(v, a), LA.scale(w, b))); upd(); }, { color: C.j });
  const ro = h('div', { class: 'readout' });
  let stop = null;
  function sweepB() { stop && stop(); trail = []; const a0 = a; stop = tween(2200, k => { b = -3 + 6 * k; sb.set(b); trail.push(LA.add(LA.scale(v, a0), LA.scale(w, b))); upd(); }); }
  function sweepAll() { stop && stop(); trail = []; let n = 0; const go = () => { if (n++ > 60) return; for (let k = 0; k < 12; k++) { const aa = Math.random() * 6 - 3, bb = Math.random() * 6 - 3; trail.push(LA.add(LA.scale(v, aa), LA.scale(w, bb))); } p.draw(); requestAnimationFrame(go); }; go(); }
  function upd() {
    const r = LA.add(LA.scale(v, a), LA.scale(w, b)); const dep = Math.abs(v[0] * w[1] - v[1] * w[0]) < 1e-9; const zero = LA.norm(v) < 1e-9 && LA.norm(w) < 1e-9;
    ro.innerHTML = `<div class="calc">${fmt(a)}${cv(v, { color: C.i })} ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b))}${cv(w, { color: C.j })} = ${cv(r, { color: C.v })}</div>
    <div class="chips"><span class="chip ${dep ? 'warn' : 'ok'}">${zero ? 'span = just the origin' : dep ? 'linearly dependent → span is a line' : 'linearly independent → span is all of 2D'}</span><span class="chip">trail: ${trail.length} tips</span></div>`;
    p.draw();
  }
  side.append(panel('Scalars', sa.el, sb.el));
  side.append(panel('Experiments', h('div', { class: 'presets' }, btn('Fix a, sweep b → a line', sweepB, 'ghost'), btn('Random combos → fill', sweepAll, 'ghost'), btn('Clear trail', () => { trail = []; upd(); }, 'ghost'), btn('Make them line up', () => { w = LA.scale(v, -0.5); upd(); }, 'ghost'))));
  side.append(panel('Show', h('div', { class: 'toggles' }, check('Span shading', showSpan, x => { showSpan = x; upd(); }), check('Grid made of v and w', showLattice, x => { showLattice = x; upd(); }))));
  body.append(ro); upd();
};

/* ---------- Ch2: span in 3D ---------- */
W.span3D = function (host) {
  const wd = widget('Span in three dimensions', 'Two vectors span a sheet. Does the third one add a new direction?'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage('tall'); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let Mv = [[1, 0, 1], [0.5, 1.5, 1], [0.6, 0.4, 1.8]]; // columns u, v, w
  let s = [1, 1, 0.5];
  const sp = new Space(st, { scale: 3.4, auto: true });
  sp.onDraw = () => {
    const u = LA.col(Mv, 0), v = LA.col(Mv, 1), w = LA.col(Mv, 2); sp.floor(3); sp.axes(3);
    if (Math.abs(LA.norm(LA.cross(u, v))) > 1e-9) sp.plane(LA.scale(u, 1), LA.scale(v, 1), 2);
    const r = LA.add(LA.add(LA.scale(u, s[0]), LA.scale(v, s[1])), LA.scale(w, s[2]));
    sp.arrow([0, 0, 0], u, C.i, { label: 'u' }); sp.arrow([0, 0, 0], v, C.j, { label: 'v' }); sp.arrow([0, 0, 0], w, C.k, { label: 'w' });
    sp.arrow([0, 0, 0], r, C.v, { label: 'au+bv+cw', lw: 3.5 });
    const inPlane = LA.add(LA.scale(u, s[0]), LA.scale(v, s[1])); sp.seg(inPlane, r, 'rgba(255,217,61,0.6)', 1.5, { dash: [4, 4] });
  };
  const ed = matrixEditor(Mv, m => { Mv = m; upd(); }, { label: 'columns: u v w' });
  const ro = h('div', { class: 'readout' });
  const sl = ['a', 'b', 'c'].map((n, k) => slider(n, -2, 2, 0.05, s[k], x => { s[k] = x; upd(); }, { color: IJ[k] }));
  function upd() {
    const rk = LA.rank(Mv);
    const desc = ['just the origin', 'a line through the origin', 'a flat plane through the origin', 'all of 3D space'][rk];
    ro.innerHTML = `<div class="chips"><span class="chip ${rk === 3 ? 'ok' : 'warn'}">span(u, v, w) = ${desc}</span><span class="chip">${rk === 3 ? 'linearly independent' : 'linearly dependent: at least one vector is redundant'}</span></div><p class="note">The blue sheet is span(u, v). ${rk === 3 ? 'w points off the sheet, so sliding c sweeps the sheet through all of space.' : rk === 2 && LA.rank([LA.col(Mv, 0), LA.col(Mv, 1)].map(x => x)) === 2 ? 'w lies on the sheet, so adding it unlocks nothing new.' : ''}</p>`;
    sp.draw();
  }
  side.append(panel('Vectors', ed.el), panel('Scalars', ...sl.map(x => x.el)));
  side.append(panel('Try', h('div', { class: 'presets' },
    btn('w off the sheet', () => { Mv = [[1, 0, 1], [0.5, 1.5, 1], [0.6, 0.4, 1.8]]; ed.set(Mv); upd(); }, 'ghost'),
    btn('w = u + v (on the sheet)', () => { Mv = [[1, 0, 1], [0.5, 1.5, 2], [0.6, 0.4, 1]]; ed.set(Mv); upd(); }, 'ghost'),
    btn('All on one line', () => { Mv = [[1, 2, -1], [0.5, 1, -0.5], [0.5, 1, -0.5]]; ed.set(Mv); upd(); }, 'ghost'))));
  body.append(ro); upd();
};

/* ---------- Ch4: composition ---------- */
W.compose = function (host) {
  const wd = widget('Composition = matrix product', 'Apply M₁ first, then M₂. The product M₂M₁ does both at once.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let M1 = [[0, -1], [1, 0]], M2 = [[1, 1], [0, 1]], phase = 2, t = 1, swapped = false;
  const p = new Plane(st, { range: 4, snap: 0.5 });
  const first = () => swapped ? M2 : M1, second = () => swapped ? M1 : M2;
  const cur = () => phase === 0 ? LA.I2() : phase === 1 ? LA.lerpM(LA.I2(), first(), t) : LA.mul(LA.lerpM(LA.I2(), second(), t), first());
  p.onDraw = () => {
    const A = cur(); p.bgGrid(); p.grid(A);
    p.arrow([0, 0], LA.col(A, 0), C.i, { label: 'î', lw: 4 }); p.arrow([0, 0], LA.col(A, 1), C.j, { label: 'ĵ', lw: 4 });
    p.hint(phase === 0 ? 'identity' : phase === 1 ? 'applying the first matrix…' : t < 1 ? 'applying the second matrix…' : 'done: both applied');
  };
  const e1 = matrixEditor(M1, m => { M1 = m; upd(); }, { label: 'M₁', small: true }), e2 = matrixEditor(M2, m => { M2 = m; upd(); }, { label: 'M₂', small: true });
  const ro = h('div', { class: 'readout' });
  let stop = null;
  function play() { stop && stop(); phase = 1; t = 0; stop = tween(1300, k => { t = k; p.draw(); }, () => { phase = 2; t = 0; setTimeout(() => { stop = tween(1300, k => { t = k; p.draw(); }); }, 250); }); }
  function upd() {
    const A = first(), B = second(), P = LA.mul(B, A), Q = LA.mul(A, B);
    const nA = swapped ? 'M₂' : 'M₁', nB = swapped ? 'M₁' : 'M₂';
    const c1 = LA.col(A, 0), c2 = LA.col(A, 1);
    ro.innerHTML = `<p class="note">Read right to left: ${nB}${nA} means “first ${nA}, then ${nB}”.</p>
    <div class="calc"><span>${nB}${nA} =</span> ${mx(B)}${mx(A, { colors: IJ })} = ${mx(P, { colors: IJ })}</div>
    <div class="calc small"><span>column 1:</span> ${mx(B)}${cv(c1, { color: C.i })} = ${cv(LA.mv(B, c1), { color: C.i })} <span class="note">where î lands after ${nA}, pushed through ${nB}</span></div>
    <div class="calc small"><span>column 2:</span> ${mx(B)}${cv(c2, { color: C.j })} = ${cv(LA.mv(B, c2), { color: C.j })}</div>
    <div class="chips"><span class="chip ${P.flat().every((x, k) => LA.eq(x, Q.flat()[k])) ? 'ok' : 'warn'}">${P.flat().every((x, k) => LA.eq(x, Q.flat()[k])) ? 'Here the order happens not to matter' : 'Other order gives ' + mx(Q) + ': order matters'}</span></div>`;
    phase = 2; t = 1; p.draw();
  }
  side.append(panel('Matrices', h('div', { class: 'mrow' }, e1.el, e2.el)));
  side.append(h('div', { class: 'ctrls' }, btn('▶ Play first, then second', play, 'pri'), btn('⇄ Swap order', () => { swapped = !swapped; upd(); play(); })));
  side.append(panel('Try', h('div', { class: 'presets' },
    btn('Video: rotate, then shear', () => { M1 = [[0, -1], [1, 0]]; M2 = [[1, 1], [0, 1]]; e1.set(M1); e2.set(M2); swapped = false; upd(); play(); }, 'ghost'),
    btn('Video: M₁ = [1 −2; 1 0], M₂ = [0 2; 1 0]', () => { M1 = [[1, -2], [1, 0]]; M2 = [[0, 2], [1, 0]]; e1.set(M1); e2.set(M2); swapped = false; upd(); play(); }, 'ghost'),
    btn('Two rotations (they commute)', () => { M1 = [[0, -1], [1, 0]]; M2 = [[0.5, -0.866], [0.866, 0.5]]; e1.set(M1); e2.set(M2); swapped = false; upd(); play(); }, 'ghost'))));
  body.append(ro); upd(); setTimeout(play, 400);
};

/* ---------- Ch5: 3D transformations (+ 3D determinant) ---------- */
const PRESETS3 = [
  ['Rotate 90° about y', [[0, 0, 1], [0, 1, 0], [-1, 0, 0]]], ['Rotate 90° about z', [[0, -1, 0], [1, 0, 0], [0, 0, 1]]],
  ['Shear', [[1, 0, 1], [0, 1, 0.5], [0, 0, 1]]], ['Stretch', [[2, 0, 0], [0, 1, 0], [0, 0, 1.5]]], ['Mirror (flip)', [[1, 0, 0], [0, 1, 0], [0, 0, -1]]],
  ['Flatten to a plane', [[1, 0, 1], [0, 1, 1], [0, 0, 0]]], ['Collapse to a line', [[1, 1, 1], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5]]], ['Random-ish', [[1, 0.5, -0.5], [0.3, 1.2, 0.4], [-0.4, 0.2, 0.9]]]
];
W.transform3D = function (host, cfg = {}) {
  cfg = Object.assign({ M: [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], cube: true, title: '3D transformation lab', sub: 'Drag to orbit. Columns are where î, ĵ, k̂ land.' }, cfg);
  const wd = widget(cfg.title, cfg.sub); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage('tall'); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let M = cfg.M.map(r => r.slice()), t = 0, v = [1, 1, 1], cube = cfg.cube;
  const sp = new Space(st, { scale: 3.3 });
  const Mt = () => LA.lerpM(LA.I3(), M, t);
  sp.onDraw = () => {
    const A = Mt(); sp.axes(3); sp.floor(2, A, 'rgba(43,88,115,0.55)');
    if (cube) sp.box(A, LA.det3(A) >= 0 ? 'rgba(255,217,61,0.14)' : 'rgba(252,98,85,0.16)', LA.det3(A) >= 0 ? 'rgba(255,217,61,.7)' : 'rgba(252,98,85,.8)');
    ['î', 'ĵ', 'k̂'].forEach((n, k) => sp.arrow([0, 0, 0], LA.col(A, k), IJ[k], { label: n, lw: 3.5 }));
    sp.arrow([0, 0, 0], LA.mv(A, v), C.w, { label: 'v', lw: 2.5 });
  };
  const ed = matrixEditor(M, m => { M = m; t = 1; upd(); });
  const vi = matrixEditor([[v[0]], [v[1]], [v[2]]], m => { v = m.map(r => r[0]); upd(); }, { colors: [C.w], small: true, label: 'v' });
  const ro = h('div', { class: 'readout' });
  let stop = null;
  function play() { stop && stop(); t = 0; stop = tween(1700, k => { t = k; sp.draw(); }); }
  function upd() {
    const d = LA.det3(M), im = LA.mv(M, v), rk = LA.rank(M);
    ro.innerHTML = `<div class="calc">${mx(M, { colors: IJ })}${cv(v, { color: C.w })} = ${fmt(v[0])}${cv(LA.col(M, 0), { color: C.i })} ${fmtS(v[1])}${cv(LA.col(M, 1), { color: C.j })} ${fmtS(v[2])}${cv(LA.col(M, 2), { color: C.k })} = ${cv(im, { color: C.w })}</div>
    <div class="chips"><span class="chip">det = <b>${fmt(d)}</b> (volume of the slanty cube)</span><span class="chip">${Math.abs(d) < 1e-9 ? 'squished onto ' + ['a point', 'a line', 'a plane'][rk] + ': columns are dependent' : d < 0 ? 'orientation flipped: only your left hand works now' : 'right-hand rule still holds'}</span></div>`;
    sp.draw();
  }
  side.append(panel('Matrix', ed.el), panel('Input vector', vi.el));
  side.append(h('div', { class: 'ctrls' }, btn('▶ Play', play, 'pri'), check('Unit cube', cube, x => { cube = x; sp.draw(); })));
  const pl = h('div', { class: 'presets' }); PRESETS3.forEach(([n, m]) => pl.append(btn(n, () => { M = m.map(r => r.slice()); ed.set(M); upd(); play(); }, 'ghost'))); side.append(panel('Try', pl));
  body.append(ro); upd(); setTimeout(play, 400);
};

/* ---------- Ch6: orientation slider and ad − bc ---------- */
W.orientation = function (host) {
  const wd = widget('Why determinants go negative', 'Rotate î toward ĵ and past it. Watch the area shrink to 0, then flip.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let th = 0.2;
  const p = new Plane(st, { range: 2.6 });
  const chart = h('div', { class: 'minichart' });
  p.onDraw = () => {
    const a = [Math.cos(th), Math.sin(th)], b = [0, 1], d = a[0] * b[1] - a[1] * b[0];
    p.bgGrid(); p.grid(LA.fromCols(a, b), { alpha: 0.6 });
    p.poly([[0, 0], a, LA.add(a, b), b], d >= 0 ? C.area : C.areaNeg, d >= 0 ? C.v : C.j);
    p.arrow([0, 0], a, C.i, { label: 'î', lw: 4 }); p.arrow([0, 0], b, C.j, { label: 'ĵ', lw: 4 });
    p.hint(d > 1e-9 ? 'ĵ is to the left of î: orientation kept' : d < -1e-9 ? 'ĵ is now to the right of î: space flipped over' : 'î lies on ĵ: everything squished to a line');
  };
  const s = slider('angle of î', 0, 3, 0.01, th, x => { th = x; draw(); });
  function draw() {
    p.draw(); const d = Math.cos(th);
    const W2 = 260, H2 = 110; let path = ''; for (let k = 0; k <= 60; k++) { const x = k / 60 * 3; path += (k ? 'L' : 'M') + (10 + x / 3 * (W2 - 20)).toFixed(1) + ' ' + (H2 / 2 - Math.cos(x) * 40).toFixed(1); }
    const cx = 10 + th / 3 * (W2 - 20), cy = H2 / 2 - d * 40;
    chart.innerHTML = `<svg viewBox="0 0 ${W2} ${H2}" width="100%" height="${H2}"><line x1="10" x2="${W2 - 10}" y1="${H2 / 2}" y2="${H2 / 2}" stroke="currentColor" opacity=".3"/><path d="${path}" fill="none" stroke="${C.k}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="5" fill="${d >= 0 ? C.v : C.j}"/><text x="12" y="14" font-size="12" fill="currentColor">det</text><text x="${W2 - 12}" y="${H2 / 2 - 6}" font-size="12" text-anchor="end" fill="currentColor">angle →</text></svg><div class="chips"><span class="chip">det = <b>${fmt(d)}</b></span></div>`;
  }
  side.append(panel('Rotate î', s.el), panel('det as you rotate', chart));
  draw();
};
W.adbc = function (host) {
  const wd = widget('Where ad − bc comes from', 'The big rectangle minus the corner pieces leaves exactly the parallelogram.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let a = 3, b = 1, c = 1, d = 2;
  const p = new Plane(st, { range: 3.2, center: [2, 1.6] });
  p.onDraw = () => {
    p.bgGrid();
    const P = [0, 0], A = [a, c], B = [b, d], S = [a + b, c + d];
    p.poly([[0, 0], [a + b, 0], [a + b, c + d], [0, c + d]], null, 'rgba(230,237,243,.5)', 1.5);
    // corner pieces
    p.poly([[0, 0], [a, 0], A], 'rgba(131,193,103,0.25)', null); p.poly([B, [b, c + d], S], 'rgba(131,193,103,0.25)', null);
    p.poly([A, [a + b, c], S], 'rgba(252,98,85,0.25)', null); p.poly([[0, 0], B, [0, d]], 'rgba(252,98,85,0.25)', null);
    p.poly([[a, 0], [a + b, 0], [a + b, c], A], 'rgba(88,196,221,0.3)', null); p.poly([[0, d], B, [b, c + d], [0, c + d]], 'rgba(88,196,221,0.3)', null);
    p.poly([P, A, S, B], C.area, C.v, 2);
    p.arrow([0, 0], A, C.i, { label: '(a, c)' }); p.arrow([0, 0], B, C.j, { label: '(b, d)' });
  };
  const ro = h('div', { class: 'readout' });
  const sl = [['a', 1.5, 4, () => a, x => a = x, C.i], ['c', 0, 1.5, () => c, x => c = x, C.i], ['b', 0, 1.5, () => b, x => b = x, C.j], ['d', 1.5, 4, () => d, x => d = x, C.j]].map(([n, lo, hi, g, s, col]) => slider(n, lo, hi, 0.25, g(), x => { s(x); upd(); }, { color: col }));
  function upd() {
    const big = (a + b) * (c + d);
    ro.innerHTML = `<div class="calc small">(a+b)(c+d) − ac − bd − 2bc = ${fmt(big)} − ${fmt(a * c)} − ${fmt(b * d)} − ${fmt(2 * b * c)} = <b>${fmt(a * d - b * c)}</b> = ad − bc</div><p class="note">Green triangles total <i>ac</i>, red triangles <i>bd</i>, blue rectangles <i>2bc</i>. Expand (a+b)(c+d) and everything cancels except <i>ad − bc</i>.</p>`;
    p.draw();
  }
  side.append(panel('Entries of [a b; c d]', ...sl.map(x => x.el))); body.append(ro); upd();
};

/* ---------- Ch7: Ax = v, inverses, column & null space ---------- */
W.system = function (host) {
  const wd = widget('Solving Ax = v by rewinding', 'Drag the target v. Then play the transformation backwards to find the input x.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let A = [[2, -1], [1, 1]], v = [1, 2.5], t = 1;
  const p = new Plane(st, { range: 4.5, snap: 0.5 });
  p.onDraw = () => {
    const At = LA.lerpM(LA.I2(), A, t); p.bgGrid(); p.grid(At);
    const d = LA.det2(A);
    if (Math.abs(d) < 1e-9) {
      const cs = LA.norm(LA.col(A, 0)) > 1e-9 ? LA.col(A, 0) : LA.col(A, 1);
      if (LA.norm(cs) > 1e-9) p.line(cs, 'rgba(88,196,221,0.7)', 5, null);
      LA.nullBasis(A).forEach(nb => p.line(nb, C.w, 2, [8, 6]));
      p.arrow([0, 0], v, C.v, { label: 'v' }); p.knob(v, C.v);
    } else {
      const x = LA.solve(A, v); const xt = LA.mv(At, x);
      p.arrow([0, 0], xt, C.v, { label: t > 0.999 ? 'v = Ax' : t < 0.001 ? 'x' : '', lw: 3.5 });
      if (t > 0.999) p.knob(v, C.v);
      if (t < 0.999) p.arrow([0, 0], v, 'rgba(255,217,61,0.3)', { lw: 2, dash: [5, 5] });
    }
    p.arrow([0, 0], LA.col(At, 0), C.i, { label: 'î', lw: 3.5 }); p.arrow([0, 0], LA.col(At, 1), C.j, { label: 'ĵ', lw: 3.5 });
    p.hint(t < 0.999 ? 'rewinding…' : 'drag v (the yellow output)');
  };
  p.handle({ hidden: () => t < 0.999, get: () => v, set: (x, y) => v = [x, y], after: upd });
  const ed = matrixEditor(A, m => { A = m; t = 1; upd(); });
  const ro = h('div', { class: 'readout' });
  let stop = null;
  function rewind() { if (Math.abs(LA.det2(A)) < 1e-9) return; stop && stop(); stop = tween(1600, k => { t = 1 - k; p.draw(); }, () => setTimeout(() => { stop = tween(1200, k => { t = k; p.draw(); }); }, 900)); }
  function upd() {
    const d = LA.det2(A), rk = LA.rank(A);
    const co = (a, x, first) => { if (Math.abs(a) < 1e-9) return first ? '' : ''; const s = a < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + '); const m = Math.abs(a); return s + (Math.abs(m - 1) < 1e-9 ? '' : fmt(m)) + Mi(x); }; const eq = (r, c) => { let l = co(A[r][0], 'x', true); l += co(A[r][1], 'y', !l); return `${l || '0'} = ${fmt(v[c])}`; };
    let html = `<div class="sys"><div>${eq(0, 0)}</div><div>${eq(1, 1)}</div></div><div class="calc small">${mx(A, { colors: IJ })}${cv([Mi('x'), Mi('y')])} = ${cv(v, { color: C.v })}</div>`;
    if (Math.abs(d) > 1e-9) {
      const Ai = LA.inv2(A), x = LA.mv(Ai, v);
      html += `<div class="calc small">${Mi('x')} = A⁻¹${Mi('v')} = ${mx(Ai, { frac: true })}${cv(v, { color: C.v })} = ${cv(x, { color: C.v, frac: true })}</div><div class="chips"><span class="chip ok">det = ${fmt(d)} ≠ 0 → exactly one solution</span><span class="chip">rank 2 (full rank)</span></div>`;
    } else {
      const onCS = rk === 0 ? LA.norm(v) < 1e-9 : (() => { const c = LA.norm(LA.col(A, 0)) > 1e-9 ? LA.col(A, 0) : LA.col(A, 1); return Math.abs(c[0] * v[1] - c[1] * v[0]) < 1e-9; })();
      html += `<div class="chips"><span class="chip warn">det = 0 → no inverse</span><span class="chip">rank ${rk}</span><span class="chip ${onCS ? 'ok' : 'warn'}">${onCS ? 'v is on the column space → infinitely many solutions' : 'v is off the column space → no solution'}</span></div><p class="note">Blue line: column space (every possible output). Purple dashed: null space (inputs that land on 0). Drag v onto the blue line.</p>`;
    }
    ro.innerHTML = html; p.draw();
  }
  side.append(panel('Matrix A', ed.el), h('div', { class: 'ctrls' }, btn('⟲ Rewind to find x', rewind, 'pri')));
  side.append(panel('Try', h('div', { class: 'presets' },
    btn('Invertible', () => { A = [[2, -1], [1, 1]]; ed.set(A); upd(); }, 'ghost'), btn('Rank 1 (det 0)', () => { A = [[1, 2], [0.5, 1]]; ed.set(A); upd(); }, 'ghost'),
    btn('Rotation (A⁻¹ = rotate back)', () => { A = [[0, -1], [1, 0]]; ed.set(A); upd(); }, 'ghost'), btn('Shear (A⁻¹ = shear left)', () => { A = [[1, 1], [0, 1]]; ed.set(A); upd(); }, 'ghost'))));
  body.append(ro); upd();
};
W.rank3D = function (host) {
  const wd = widget('Column space and null space in 3D', 'The more a transformation collapses, the bigger its null space.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage('tall'); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let M = [[1, 0, 1], [0, 1, 1], [1, 1, 2]];
  const sp = new Space(st, { scale: 3.4, auto: true });
  sp.onDraw = () => {
    sp.axes(3); sp.floor(3);
    const rk = LA.rank(M);
    const cols = [0, 1, 2].map(k => LA.col(M, k));
    if (rk === 2) { let u = cols[0], v = cols[1]; if (LA.norm(LA.cross(u, v)) < 1e-9) v = cols[2]; if (LA.norm(LA.cross(u, v)) < 1e-9) { u = cols[1]; v = cols[2]; } sp.plane(u, v, 2); }
    if (rk === 1) { const c = cols.find(x => LA.norm(x) > 1e-9); const n = LA.scale(c, 3 / LA.norm(c)); sp.seg(LA.scale(n, -1), n, 'rgba(88,196,221,.85)', 5); }
    const nb = LA.nullBasis(M);
    if (nb.length === 1) { const n = LA.scale(nb[0], 3 / LA.norm(nb[0])); sp.seg(LA.scale(n, -1), n, C.w, 2.5, { dash: [8, 6] }); }
    if (nb.length === 2) sp.plane(nb[0], nb[1], 2, 'rgba(199,146,234,0.12)', 'rgba(199,146,234,0.45)');
    cols.forEach((c, k) => sp.arrow([0, 0, 0], c, IJ[k], { label: ['î→', 'ĵ→', 'k̂→'][k] }));
  };
  const ed = matrixEditor(M, m => { M = m; upd(); }); const ro = h('div', { class: 'readout' });
  function upd() {
    const rk = LA.rank(M), nb = LA.nullBasis(M);
    ro.innerHTML = `<div class="chips"><span class="chip">rank ${rk}</span><span class="chip">column space: ${['the origin', 'a line', 'a plane (blue)', 'all of 3D'][rk]}</span><span class="chip">null space: ${['just 0', 'a line (purple)', 'a plane (purple)', 'all of 3D'][nb.length]}</span></div><p class="note">rank + dimension of null space = ${rk} + ${nb.length} = 3, the number of columns. Every dimension that gets crushed shows up in the null space.</p>`;
    sp.draw();
  }
  side.append(panel('Matrix', ed.el), panel('Try', h('div', { class: 'presets' },
    btn('Rank 3', () => { M = [[2, 0, 1], [0, 1, 0], [1, 0, 2]]; ed.set(M); upd(); }, 'ghost'), btn('Rank 2', () => { M = [[1, 0, 1], [0, 1, 1], [1, 1, 2]]; ed.set(M); upd(); }, 'ghost'), btn('Rank 1', () => { M = [[1, 2, -1], [1, 2, -1], [0.5, 1, -0.5]]; ed.set(M); upd(); }, 'ghost'))));
  body.append(ro); upd();
};
