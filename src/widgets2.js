/* ===================== Widgets, part 2 (chapters 8–16) ===================== */

/* ---------- Ch8: nonsquare ---------- */
W.nonsquare = function (host) {
  const wd = widget('Transformations between dimensions', 'Columns = number of input dimensions. Rows = number of output coordinates.'); host.append(wd);
  const tabs = h('div', { class: 'ctrls' }); wd.append(tabs);
  const area = h('div'); wd.append(area);
  const modes = { '32': '3×2: 2D → 3D', '23': '2×3: 3D → 2D', '12': '1×2: 2D → number line' };
  let mode = '32';
  tabs.append(seg(Object.entries(modes), mode, m => { mode = m; render(); }));
  let local = [];
  function render() {
    local.forEach(f => { try { f(); } catch (e) {} }); area.innerHTML = '';
    Live.push(); if (mode === '32') m32(); else if (mode === '23') m23(); else m12(); local = Live.pop();
    const mine = local; Live.add(() => mine.forEach(f => { try { f(); } catch (e) {} }));
  }
  function m32() {
    let M = [[2, 0], [-1, 1], [-2, 1]], v = [1, 1];
    const body = h('div', { class: 'wbody two' }); area.append(body);
    const s1 = stage(), s2 = stage(); body.append(h('div', { class: 'pair' }, h('div', { class: 'cap', text: 'Input: 2D plane' }), s1), h('div', { class: 'pair' }, h('div', { class: 'cap', text: 'Output: a plane slicing through 3D' }), s2));
    const p = new Plane(s1, { range: 3, snap: 0.5 }), sp = new Space(s2, { scale: 3.6, auto: true });
    p.onDraw = () => { p.bgGrid(); p.grid(LA.I2()); p.arrow([0, 0], [1, 0], C.i, { label: 'î' }); p.arrow([0, 0], [0, 1], C.j, { label: 'ĵ' }); p.arrow([0, 0], v, C.v, { label: 'v' }); p.knob(v, C.v); };
    sp.onDraw = () => { sp.axes(3); const a = LA.col(M, 0), b = LA.col(M, 1); if (LA.norm(LA.cross(a, b)) > 1e-9) sp.plane(a, b, 2); sp.arrow([0, 0, 0], a, C.i, { label: 'î→' }); sp.arrow([0, 0, 0], b, C.j, { label: 'ĵ→' }); sp.arrow([0, 0, 0], LA.mv(M, v), C.v, { label: 'Mv' }); };
    p.handle({ get: () => v, set: (x, y) => v = [x, y], after: upd });
    const ed = matrixEditor(M, m => { M = m; upd(); }); const ro = h('div', { class: 'readout' });
    function upd() { ro.innerHTML = `<div class="calc">${mx(M, { colors: IJ })}${cv(v, { color: C.v })} = ${cv(LA.mv(M, v), { color: C.v })}</div><div class="chips"><span class="chip">3 rows: outputs have 3 coordinates</span><span class="chip">2 columns: inputs have 2</span><span class="chip">rank ${LA.rank(M)}${LA.rank(M) === 2 ? ' = full rank' : ''}</span></div>`; p.draw(); sp.draw(); }
    area.append(h('div', { class: 'wbody' }, panel('3×2 matrix (video example)', ed.el), ro)); upd();
  }
  function m23() {
    let M = [[1, 0, 0.6], [0, 1, 0.8]], v = [1, 1, 1];
    const body = h('div', { class: 'wbody two' }); area.append(body);
    const s1 = stage(), s2 = stage(); body.append(h('div', { class: 'pair' }, h('div', { class: 'cap', text: 'Input: 3D space' }), s1), h('div', { class: 'pair' }, h('div', { class: 'cap', text: 'Output: the 2D plane' }), s2));
    const sp = new Space(s1, { scale: 3, auto: true }), p = new Plane(s2, { range: 3 });
    const edges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
    const corners = [0, 1].flatMap(a => [0, 1].flatMap(b => [0, 1].map(c => [a, b, c])));
    sp.onDraw = () => { sp.axes(2.5); sp.floor(2); sp.box(LA.I3()); ['î', 'ĵ', 'k̂'].forEach((n, k) => sp.arrow([0, 0, 0], LA.col(LA.I3(), k), IJ[k], { label: n })); sp.arrow([0, 0, 0], v, C.v, { label: 'v' }); };
    p.onDraw = () => { p.bgGrid(); p.axes(); const im = corners.map(c => LA.mv(M, c)); edges.forEach(([a, b]) => p.seg(im[a], im[b], 'rgba(255,217,61,0.6)', 1.5)); [0, 1, 2].forEach(k => p.arrow([0, 0], LA.col(M, k), IJ[k], { label: ['î→', 'ĵ→', 'k̂→'][k] })); p.arrow([0, 0], LA.mv(M, v), C.v, { label: 'Mv' }); };
    const ed = matrixEditor(M, m => { M = m; upd(); }); const vi = matrixEditor(v.map(x => [x]), m => { v = m.map(r => r[0]); upd(); }, { colors: [C.v], small: true, label: 'v' }); const ro = h('div', { class: 'readout' });
    function upd() { ro.innerHTML = `<div class="calc">${mx(M, { colors: IJ })}${cv(v, { color: C.v })} = ${cv(LA.mv(M, v), { color: C.v })}</div><div class="chips"><span class="chip">3 columns: three basis vectors go in</span><span class="chip">2 rows: each lands with only 2 coordinates</span><span class="chip">null space has dimension ≥ 1: something always gets crushed</span></div>`; sp.draw(); p.draw(); }
    area.append(h('div', { class: 'wbody' }, h('div', { class: 'mrow' }, panel('2×3 matrix', ed.el), panel('', vi.el)), ro)); upd();
  }
  function m12() {
    let M = [[1, -2]], dir = [1, 0.5], base = [-2, 1];
    const st = stage(); area.append(h('div', { class: 'wbody' }, st));
    const p = new Plane(st, { range: 3.6, center: [0, 0.9] });
    const pts = () => Array.from({ length: 9 }, (_, k) => LA.add(base, LA.scale(dir, k - 2)));
    p.onDraw = () => {
      p.bgGrid(); p.axes();
      const P = pts(); const outs = P.map(q => LA.mv(M, q)[0]);
      P.forEach((q, k) => p.dot(q, `hsl(${k * 36},80%,65%)`, 5));
      const y0 = p.H - 44; const lo = -12, hi = 12; const X = x => 24 + (x - lo) / (hi - lo) * (p.W - 48);
      const g = p.ctx; g.strokeStyle = C.axis; g.lineWidth = 1.5; g.beginPath(); g.moveTo(16, y0); g.lineTo(p.W - 16, y0); g.stroke();
      g.fillStyle = C.dim; g.font = '11px "JetBrains Mono",monospace'; g.textAlign = 'center'; for (let k = lo; k <= hi; k += 2) { g.fillRect(X(k), y0 - 4, 1, 8); g.fillText(k, X(k), y0 + 16); }
      outs.forEach((o, k) => { g.fillStyle = `hsl(${k * 36},80%,65%)`; g.beginPath(); g.arc(X(o), y0, 5, 0, 7); g.fill(); });
      p.text('number line (output)', 16, y0 - 26, C.dim, { font: '12px Inter,sans-serif' });
      p.knob(base, C.v); p.knob(LA.add(base, dir), C.w);
    };
    p.handle({ get: () => base, set: (x, y) => base = [x, y], after: upd }); p.handle({ get: () => LA.add(base, dir), set: (x, y) => { dir = LA.sub([x, y], base); if (LA.norm(dir) < 0.2) dir = [0.5, 0]; }, after: upd });
    const ed = matrixEditor(M, m => { M = m; upd(); }); const ro = h('div', { class: 'readout' });
    function upd() { ro.innerHTML = `<div class="calc">${mx(M, { colors: IJ })}${cv([Mi('x'), Mi('y')])} = ${fmt(M[0][0])}${Mi('x')} ${fmtS(M[0][1])}${Mi('y')}</div><p class="note">A line of evenly spaced dots in the plane lands as evenly spaced dots on the number line. That is what linear means here. Drag the two circled dots to change the line. The 1×2 matrix looks like a vector tipped on its side, which is the doorway to the next chapter.</p>`; p.draw(); }
    area.append(h('div', { class: 'wbody' }, panel('1×2 matrix: where î and ĵ land', ed.el), ro)); upd();
  }
  render();
};

/* ---------- Ch9: dot product ---------- */
W.dot = function (host) {
  const wd = widget('Dot product as projection', 'v · w = (length of w projected onto v) × (length of v), signed.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let v = [3, 1], w = [1, 2.5], swap = false;
  const p = new Plane(st, { range: 4.5, snap: 0.5 });
  p.onDraw = () => {
    p.bgGrid(); p.axes();
    const [A, B] = swap ? [w, v] : [v, w]; // project B onto A
    const tt = LA.dot(A, B) / (LA.dot(A, A) || 1), foot = LA.scale(A, tt), d = LA.dot(v, w);
    p.line(A, 'rgba(255,255,255,0.2)', 1, [4, 6]);
    p.seg(B, foot, 'rgba(230,237,243,0.5)', 1.5, [4, 4]);
    p.seg([0, 0], foot, d > 1e-9 ? C.good : d < -1e-9 ? C.bad : C.dim, 7);
    p.arrow([0, 0], v, C.v, { label: 'v' }); p.arrow([0, 0], w, C.w, { label: 'w' }); p.knob(v, C.v); p.knob(w, C.w);
    p.hint(swap ? 'projecting v onto w' : 'projecting w onto v');
  };
  p.handle({ get: () => v, set: (x, y) => v = [x, y], after: upd }); p.handle({ get: () => w, set: (x, y) => w = [x, y], after: upd });
  const ro = h('div', { class: 'readout' });
  function upd() {
    const d = LA.dot(v, w), nv = LA.norm(v), nw = LA.norm(w); const ang = Math.acos(Math.max(-1, Math.min(1, d / (nv * nw || 1)))) * 180 / Math.PI;
    const proj = swap ? d / (nw || 1) : d / (nv || 1);
    ro.innerHTML = `<div class="calc">${cv(v, { color: C.v })} · ${cv(w, { color: C.w })} = ${fmt(v[0])}·${par(w[0])} + ${fmt(v[1])}·${par(w[1])} = <b>${fmt(d)}</b></div>
    <div class="calc small">(signed projection ${fmt(proj)}) × (length of ${swap ? 'w' : 'v'} ${fmt(swap ? nw : nv)}) = ${fmt(proj * (swap ? nw : nv))}</div>
    <div class="chips"><span class="chip ${d > 1e-9 ? 'ok' : d < -1e-9 ? 'warn' : ''}">${d > 1e-9 ? 'positive: generally the same direction' : d < -1e-9 ? 'negative: generally opposite' : 'zero: perpendicular'}</span><span class="chip">angle ${fmt(ang, 1)}°</span></div>`;
    p.draw();
  }
  side.append(panel('Which way to project?', seg([[false, 'w onto v'], [true, 'v onto w']], swap, x => { swap = x; upd(); })), h('p', { class: 'note', html: 'Flip the toggle: the picture changes completely, the number does not. Chapter 9 explains why.' }));
  side.append(panel('Try', h('div', { class: 'presets' }, btn('Perpendicular', () => { v = [2, 1]; w = [-1, 2]; upd(); }, 'ghost'), btn('Opposite', () => { v = [2, 1]; w = [-2, -0.5]; upd(); }, 'ghost'), btn('Video: (1,2)·(3,4)', () => { v = [1, 2]; w = [3, 4]; upd(); }, 'ghost'))));
  body.append(ro); upd();
};
W.duality = function (host) {
  const wd = widget('Duality: projection is a 1×2 matrix', 'Project the plane onto a tilted number line. Where do î and ĵ land?'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let ang = 0.5, k = 1, x = [2, 1.5], sym = false;
  const p = new Plane(st, { range: 3.2, snap: 0.5 });
  p.onDraw = () => {
    const u = [Math.cos(ang), Math.sin(ang)]; p.bgGrid(); p.axes();
    p.line(u, 'rgba(88,196,221,0.6)', 2, null);
    const g = p.ctx; g.fillStyle = C.k; g.font = '11px "JetBrains Mono",monospace'; g.textAlign = 'center';
    for (let s = -4; s <= 4; s++) { const q = LA.scale(u, s); const [px, py] = p.toPx(...q); g.fillRect(px - 2, py - 2, 4, 4); if (s) { const lab = fmt(s * k); const off = [-u[1] * 14, u[0] * 14]; p.text(lab, px + off[0] * 1.3, py - off[1] * 1.3 - 6, C.k, { align: 'center', font: '11px "JetBrains Mono",monospace' }); } }
    // dots projected
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const q = [a, b], f = LA.scale(u, LA.dot(q, u)); p.seg(q, f, 'rgba(255,255,255,0.06)', 1); p.dot(q, 'rgba(230,237,243,0.35)', 2.2); }
    if (sym) {
      const fi = LA.scale(u, u[0]); p.seg([1, 0], fi, C.i, 1.5, [4, 4]); p.seg([0, 0], fi, C.i, 6);
      p.seg(u, [u[0], 0], C.k, 1.5, [4, 4]); p.seg([0, 0], [u[0], 0], C.k, 6);
      p.hint('same length: î projected onto the û-line ↔ û projected onto the x-axis');
    } else {
      const f = LA.scale(u, LA.dot(x, u)); p.seg(x, f, 'rgba(255,217,61,0.6)', 1.5, [4, 4]); p.dot(f, C.v, 6); p.arrow([0, 0], x, C.v, { label: 'x' }); p.knob(x, C.v);
      p.hint('drag x: it lands on the number (kû)·x');
    }
    p.arrow([0, 0], u, C.k, { label: 'û', lw: 3.5 }); p.arrow([0, 0], [1, 0], C.i, { label: 'î', lw: 2 }); p.arrow([0, 0], [0, 1], C.j, { label: 'ĵ', lw: 2 });
  };
  p.handle({ hidden: () => sym, get: () => x, set: (a, b) => x = [a, b], after: upd });
  const ro = h('div', { class: 'readout' });
  function upd() {
    const u = [Math.cos(ang), Math.sin(ang)], U = LA.scale(u, k), val = LA.dot(U, x);
    ro.innerHTML = `<div class="calc">${mx([[U[0], U[1]]], { colors: IJ })}${cv(x, { color: C.v })} = ${fmt(U[0])}·${par(x[0])} ${fmtS(U[1])}·${par(x[1])} = <b>${fmt(val)}</b> = ${cv(U, { color: C.k })} · ${cv(x, { color: C.v })}</div>
    <p class="note">î lands on <b>${fmt(U[0])}</b> and ĵ lands on <b>${fmt(U[1])}</b>: exactly the coordinates of ${k === 1 ? 'û' : fmt(k) + 'û'}. So applying this transformation <i>is</i> taking a dot product with that vector. Every linear map from 2D to numbers is secretly a vector.</p>`;
    p.draw();
  }
  side.append(panel('Number line', slider('tilt of û', 0, 3.14, 0.01, ang, a => { ang = a; upd(); }).el, slider('scale k (vector = kû)', -3, 3, 0.1, k, a => { k = a; upd(); }).el));
  side.append(panel('Show', h('div', { class: 'toggles' }, check('Symmetry argument', sym, a => { sym = a; upd(); }))));
  body.append(ro); upd();
};

/* ---------- Ch10: cross products ---------- */
W.cross2D = function (host) {
  const wd = widget('2D “cross product” = signed area', 'Positive when v is to the right of w (like î and ĵ).'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let v = [-3, 1], w = [2, 1];
  const p = new Plane(st, { range: 4.2, snap: 0.5 });
  p.onDraw = () => { const d = v[0] * w[1] - w[0] * v[1]; p.bgGrid(); p.axes(); p.poly([[0, 0], v, LA.add(v, w), w], d >= 0 ? C.area : C.areaNeg, d >= 0 ? C.v : C.j, 1.5); p.arrow([0, 0], v, C.i, { label: 'v' }); p.arrow([0, 0], w, C.j, { label: 'w' }); p.knob(v, C.i); p.knob(w, C.j); };
  p.handle({ get: () => v, set: (x, y) => v = [x, y], after: upd }); p.handle({ get: () => w, set: (x, y) => w = [x, y], after: upd });
  const ro = h('div', { class: 'readout' });
  function upd() { const d = v[0] * w[1] - w[0] * v[1]; ro.innerHTML = `<div class="calc">v × w = det ${mx(LA.fromCols(v, w), { colors: IJ })} = ${fmt(v[0])}·${par(w[1])} − ${fmt(w[0])}·${par(v[1])} = <b>${fmt(d)}</b></div><div class="chips"><span class="chip">area ${fmt(Math.abs(d))}</span><span class="chip ${d >= 0 ? 'ok' : 'warn'}">${d > 0 ? 'v is on the right of w' : d < 0 ? 'v is on the left of w → negative' : 'parallel: zero area'}</span><span class="chip">w × v = ${fmt(-d)}</span></div>`; p.draw(); }
  side.append(panel('Try', h('div', { class: 'presets' }, btn('Video: (−3,1) × (2,1)', () => { v = [-3, 1]; w = [2, 1]; upd(); }, 'ghost'), btn('î × ĵ', () => { v = [1, 0]; w = [0, 1]; upd(); }, 'ghost'), btn('Triple v', () => { v = LA.scale(v, 3); upd(); }, 'ghost'), btn('Nearly parallel', () => { v = [3, 1]; w = [3, 1.5]; upd(); }, 'ghost'))));
  body.append(ro); upd();
};
W.cross3D = function (host) {
  const wd = widget('The 3D cross product', 'Length = parallelogram area. Direction = perpendicular, by the right-hand rule.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage('tall'); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let VW = [[1, 0], [0, 2], [2, 1]];
  const sp = new Space(st, { scale: 3.5, auto: true });
  sp.onDraw = () => { const v = LA.col(VW, 0), w = LA.col(VW, 1), c = LA.cross(v, w); sp.axes(3); sp.floor(3); sp.poly([[0, 0, 0], v, LA.add(v, w), w], 'rgba(255,217,61,0.2)', C.v); sp.arrow([0, 0, 0], v, C.i, { label: 'v' }); sp.arrow([0, 0, 0], w, C.j, { label: 'w' }); sp.arrow([0, 0, 0], c, C.orange, { label: 'v×w', lw: 3.5 }); };
  const ed = matrixEditor(VW, m => { VW = m; upd(); }, { label: 'columns: v w' }); const ro = h('div', { class: 'readout' });
  function upd() {
    const [v1, v2, v3] = LA.col(VW, 0), [w1, w2, w3] = LA.col(VW, 1), c = LA.cross([v1, v2, v3], [w1, w2, w3]);
    ro.innerHTML = `<div class="calc small">det ${mx([['î', v1, w1], ['ĵ', v2, w2], ['k̂', v3, w3]], { colors: ['#9fb0c0', C.i, C.j] })} = î(${fmt(v2)}·${par(w3)} − ${fmt(v3)}·${par(w2)}) − ĵ(${fmt(v1)}·${par(w3)} − ${fmt(v3)}·${par(w1)}) + k̂(${fmt(v1)}·${par(w2)} − ${fmt(v2)}·${par(w1)})</div>
    <div class="calc">v × w = ${cv(c, { color: C.orange })}</div><div class="chips"><span class="chip">length ${fmt(LA.norm(c))} = parallelogram area</span><span class="chip">(v×w)·v = ${fmt(LA.dot(c, [v1, v2, v3]))}</span><span class="chip">(v×w)·w = ${fmt(LA.dot(c, [w1, w2, w3]))}</span></div>`;
    sp.draw();
  }
  side.append(panel('Vectors', ed.el), panel('Try', h('div', { class: 'presets' }, btn('Video: 2k̂ × 2ĵ = −4î', () => { VW = [[0, 0], [0, 2], [2, 0]]; ed.set(VW); upd(); }, 'ghost'), btn('î × ĵ = k̂', () => { VW = [[1, 0], [0, 1], [0, 0]]; ed.set(VW); upd(); }, 'ghost'), btn('Swap order', () => { VW = VW.map(r => [r[1], r[0]]); ed.set(VW); upd(); }, 'ghost'))));
  body.append(ro); upd();
};
W.crossDual = function (host) {
  const wd = widget('Why the determinant trick works', 'f(x) = det[x v w] is linear, so it equals p · x for one special p. That p is v × w.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage('tall'); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let v = [2, 0, 0.3], w = [0.6, 1.8, 0], x = [0.8, 0.6, 1.6];
  const sp = new Space(st, { scale: 3.2 });
  sp.onDraw = () => {
    const p = LA.cross(v, w); sp.axes(2.5); sp.floor(2);
    const B = LA.fromCols(x, v, w); sp.box(B, LA.det3(B) >= 0 ? 'rgba(255,217,61,0.12)' : 'rgba(252,98,85,0.14)', LA.det3(B) >= 0 ? 'rgba(255,217,61,.6)' : 'rgba(252,98,85,.7)');
    sp.poly([[0, 0, 0], v, LA.add(v, w), w], 'rgba(88,196,221,0.3)', C.k, { lw: 1.5 });
    const pn = LA.norm(p) || 1, hgt = LA.dot(x, p) / pn, foot = LA.scale(p, hgt / pn);
    sp.seg([0, 0, 0], foot, C.orange, 6); sp.seg(x, foot, 'rgba(230,237,243,.5)', 1.2, { dash: [4, 4] });
    sp.arrow([0, 0, 0], v, C.i, { label: 'v' }); sp.arrow([0, 0, 0], w, C.j, { label: 'w' }); sp.arrow([0, 0, 0], x, C.v, { label: 'x' }); sp.arrow([0, 0, 0], LA.scale(p, 1 / Math.max(1, pn / 1.5)), C.orange, { label: 'p = v×w (scaled)', lw: 2 });
  };
  const ro = h('div', { class: 'readout' });
  const sl = ['x', 'y', 'z'].map((n, k) => slider(n, -2, 2, 0.05, x[k], a => { x[k] = a; upd(); }, { color: C.v }));
  function upd() {
    const p = LA.cross(v, w), det = LA.det3(LA.fromCols(x, v, w)), area = LA.norm(p), hgt = LA.dot(x, p) / (area || 1);
    ro.innerHTML = `<div class="calc small">det ${mx(LA.fromCols(x, v, w), { colors: [C.v, C.i, C.j] })} = <b>${fmt(det, 3)}</b> (signed volume)</div>
    <div class="calc small">p · x = ${cv(p, { color: C.orange })} · ${cv(x, { color: C.v })} = <b>${fmt(LA.dot(p, x), 3)}</b></div>
    <div class="calc small">area(v, w) × height of x = ${fmt(area, 3)} × ${fmt(hgt, 3)} = <b>${fmt(area * hgt, 3)}</b></div>
    <p class="note">Move x anywhere: all three numbers stay equal. Volume = base area × perpendicular height, and “project onto a line, multiply by a length” is exactly a dot product. So the dual vector must be perpendicular to v and w with length = the area.</p>`;
    sp.draw();
  }
  side.append(panel('Variable vector x', ...sl.map(s => s.el))); body.append(ro); upd();
};

/* ---------- Ch12: Cramer's rule ---------- */
W.cramer = function (host) {
  const wd = widget('Cramer’s rule: coordinates as areas', 'The area that encodes y scales by det(A). Measure it after, divide by det(A).'); host.append(wd);
  let A = [[-2, 1], [0, -1]], v = [-4, -2], which = 'y';
  const body = h('div', { class: 'wbody two' }); wd.append(body);
  const s1 = stage(), s2 = stage(); body.append(h('div', { class: 'pair' }, h('div', { class: 'cap', text: 'Input space (unknown x)' }), s1), h('div', { class: 'pair' }, h('div', { class: 'cap', text: 'Output space (what we know)' }), s2));
  const p1 = new Plane(s1, { range: 4 }), p2 = new Plane(s2, { range: 4, snap: 0.5 });
  const sol = () => LA.solve(A, v);
  p1.onDraw = () => {
    p1.bgGrid(); p1.grid(LA.I2(), { alpha: 0.5 }); const x = sol(); if (!x) return;
    if (which === 'y') p1.poly([[0, 0], [1, 0], LA.add([1, 0], x), x], C.area, C.v); else p1.poly([[0, 0], x, LA.add(x, [0, 1]), [0, 1]], C.area, C.v);
    p1.arrow([0, 0], [1, 0], C.i, { label: 'î' }); p1.arrow([0, 0], [0, 1], C.j, { label: 'ĵ' }); p1.arrow([0, 0], x, C.v, { label: '(x, y)' });
  };
  p2.onDraw = () => {
    p2.bgGrid(); p2.grid(A, { alpha: 0.7 }); const a = LA.col(A, 0), b = LA.col(A, 1);
    if (which === 'y') p2.poly([[0, 0], a, LA.add(a, v), v], C.area, C.v); else p2.poly([[0, 0], v, LA.add(v, b), b], C.area, C.v);
    p2.arrow([0, 0], a, C.i, { label: 'col 1' }); p2.arrow([0, 0], b, C.j, { label: 'col 2' }); p2.arrow([0, 0], v, C.v, { label: 'v' }); p2.knob(v, C.v);
  };
  p2.handle({ get: () => v, set: (a, b) => v = [a, b], after: upd });
  const ed = matrixEditor(A, m => { A = m; upd(); }); const ro = h('div', { class: 'readout' });
  function upd() {
    const d = LA.det2(A); const x = sol();
    if (!x) { ro.innerHTML = '<div class="chips"><span class="chip warn">det = 0: Cramer’s rule needs a nonzero determinant</span></div>'; p1.draw(); p2.draw(); return; }
    const Ay = LA.fromCols(LA.col(A, 0), v), Ax = LA.fromCols(v, LA.col(A, 1));
    ro.innerHTML = which === 'y'
      ? `<p class="note">Input: the parallelogram on î and (x, y) has signed area <b>y</b> (base 1, height y). After A it has area <b>det(A)·y</b> and is spanned by column 1 and v, which we know.</p><div class="calc">y = det${mx(Ay, { colors: [C.i, C.v] })} / det${mx(A, { colors: IJ })} = ${fmt(LA.det2(Ay))} / ${fmt(d)} = <b>${fmtF(x[1])}</b></div>`
      : `<p class="note">Input: the parallelogram on (x, y) and ĵ has signed area <b>x</b>. After A it is spanned by v and column 2.</p><div class="calc">x = det${mx(Ax, { colors: [C.v, C.j] })} / det${mx(A, { colors: IJ })} = ${fmt(LA.det2(Ax))} / ${fmt(d)} = <b>${fmtF(x[0])}</b></div>`;
    p1.draw(); p2.draw();
  }
  wd.append(h('div', { class: 'wbody' }, h('div', { class: 'wside' }, panel('Matrix A', ed.el), panel('Solve for', seg([['y', 'y'], ['x', 'x']], which, a => { which = a; upd(); }))), ro));
  upd();
};

/* ---------- Ch13: change of basis ---------- */
W.changeBasis = function (host) {
  const wd = widget('Jennifer’s coordinate system', 'Same space, same vectors, different language. Drag her basis vectors b₁ and b₂.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let b1 = [2, 1], b2 = [-1, 1], hc = [-1, 2], showOurs = true, Mname = 'rot', tOn = false;
  const Ms = { rot: [[0, -1], [1, 0]], shear: [[1, 1], [0, 1]], scale: [[2, 0], [0, 1]] };
  const p = new Plane(st, { range: 4.5, snap: 0.5 });
  const Am = () => LA.fromCols(b1, b2);
  p.onDraw = () => {
    if (showOurs) p.bgGrid(); p.grid(Am(), { color: 'rgba(199,146,234,0.45)', axisColor: 'rgba(199,146,234,0.9)' });
    const ours = LA.mv(Am(), hc);
    p.seg([0, 0], LA.scale(b1, hc[0]), 'rgba(131,193,103,.5)', 2, [4, 4]); p.seg(LA.scale(b1, hc[0]), ours, 'rgba(252,98,85,.5)', 2, [4, 4]);
    if (tOn) { const im = LA.mv(Ms[Mname], ours); p.arrow([0, 0], im, C.teal, { label: 'Mv', lw: 3 }); }
    p.arrow([0, 0], b1, C.i, { label: 'b₁' }); p.arrow([0, 0], b2, C.j, { label: 'b₂' }); p.arrow([0, 0], ours, C.v, { label: 'v' });
    p.knob(b1, C.i); p.knob(b2, C.j); p.knob(ours, C.v);
  };
  p.handle({ get: () => b1, set: (x, y) => b1 = [x, y], after: upd }); p.handle({ get: () => b2, set: (x, y) => b2 = [x, y], after: upd });
  p.handle({ get: () => LA.mv(Am(), hc), set: (x, y) => { const Ai = LA.inv2(Am()); if (Ai) hc = LA.mv(Ai, [x, y]); }, after: upd, snap: 0.5 });
  const ro = h('div', { class: 'readout' });
  function upd() {
    const A = Am(), Ai = LA.inv2(A), ours = LA.mv(A, hc);
    if (!Ai) { ro.innerHTML = '<div class="chips"><span class="chip warn">b₁ and b₂ line up: not a basis, no way to translate back</span></div>'; p.draw(); return; }
    const M = Ms[Mname], J = LA.mul(Ai, LA.mul(M, A));
    ro.innerHTML = `<div class="calc"><span>her → ours:</span> ${mx(A, { colors: IJ })}${cv(hc, { color: C.w, frac: true })} = ${cv(ours, { color: C.v, frac: true })}</div>
    <div class="calc"><span>ours → hers:</span> ${mx(Ai, { frac: true })}${cv(ours, { color: C.v, frac: true })} = ${cv(hc, { color: C.w, frac: true })}</div>
    <p class="note">Geometrically, A moves our grid onto hers. Numerically, it translates <i>her</i> numbers into <i>ours</i>. It takes our misreading of her coordinates and turns it into the vector she meant.</p>
    ${tOn ? `<div class="calc small"><span>M in her language:</span> A⁻¹MA = ${mx(Ai, { frac: true })}${mx(M)}${mx(A, { colors: IJ })} = ${mx(J, { frac: true })}</div><div class="calc small">Check: ${mx(J, { frac: true })}${cv(hc, { color: C.w, frac: true })} = ${cv(LA.mv(J, hc), { frac: true })} in her coordinates, which is ${cv(LA.mv(M, ours), { frac: true, color: C.teal })} in ours.</div>` : ''}`;
    p.draw();
  }
  side.append(panel('Show', h('div', { class: 'toggles' }, check('Our grid', showOurs, a => { showOurs = a; upd(); }), check('Apply a transformation M', tOn, a => { tOn = a; upd(); }))));
  side.append(panel('M (in our language)', seg([['rot', 'Rotate 90°'], ['shear', 'Shear'], ['scale', 'Stretch x']], Mname, a => { Mname = a; tOn = true; upd(); })));
  side.append(panel('Presets', h('div', { class: 'presets' }, btn('Video: v = (3, 2) in ours', () => { b1 = [2, 1]; b2 = [-1, 1]; hc = [5 / 3, 1 / 3]; upd(); }, 'ghost'), btn('Video: (−1, 2) in hers', () => { b1 = [2, 1]; b2 = [-1, 1]; hc = [-1, 2]; upd(); }, 'ghost'), btn('Standard basis', () => { b1 = [1, 0]; b2 = [0, 1]; upd(); }, 'ghost'))));
  body.append(ro); upd();
};

/* ---------- Ch14: eigen: λ knob, powers ---------- */
W.lambdaKnob = function (host) {
  const wd = widget('Turn the λ knob', 'Subtract λ from the diagonal. When A − λI squishes space flat, λ is an eigenvalue.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let A = [[2, 2], [1, 3]], lam = 0;
  const p = new Plane(st, { range: 4 });
  const chart = h('div', { class: 'minichart' });
  p.onDraw = () => {
    const B = [[A[0][0] - lam, A[0][1]], [A[1][0], A[1][1] - lam]], d = LA.det2(B);
    p.bgGrid(); p.grid(B); p.poly([[0, 0], LA.col(B, 0), LA.add(LA.col(B, 0), LA.col(B, 1)), LA.col(B, 1)], d >= 0 ? C.area : C.areaNeg, null);
    if (Math.abs(d) < 0.08) LA.nullBasis(B.map(r => r.map(x => Math.abs(x) < 1e-6 ? 0 : x))).forEach(nb => p.line(nb, C.v, 3, null));
    p.arrow([0, 0], LA.col(B, 0), C.i, { label: 'î' }); p.arrow([0, 0], LA.col(B, 1), C.j, { label: 'ĵ' });
    p.hint(Math.abs(d) < 0.08 ? 'flat! the yellow line is the eigenvector direction' : 'det(A − λI) = ' + fmt(d));
  };
  const ed = matrixEditor(A, m => { A = m; draw(); }); const sl = slider('λ', -2, 6, 0.01, lam, x => { lam = x; const e = LA.eig2(A); if (!e.complex) e.vals.forEach(v => { if (Math.abs(v - x) < 0.06) { lam = v; sl.set(v); } }); draw(); });
  const ro = h('div', { class: 'readout' });
  function draw() {
    p.draw(); const tr = A[0][0] + A[1][1], dt = LA.det2(A), f = l => l * l - tr * l + dt;
    const W2 = 280, H2 = 130, lo = -2, hi = 6; let mn = Infinity, mxv = -Infinity; for (let k = 0; k <= 80; k++) { const y = f(lo + (hi - lo) * k / 80); mn = Math.min(mn, y); mxv = Math.max(mxv, y); }
    mn = Math.min(mn, -1); mxv = Math.max(mxv, 1); const X = l => 8 + (l - lo) / (hi - lo) * (W2 - 16), Y = y => 8 + (mxv - y) / (mxv - mn) * (H2 - 16);
    let path = ''; for (let k = 0; k <= 80; k++) { const l = lo + (hi - lo) * k / 80; path += (k ? 'L' : 'M') + X(l).toFixed(1) + ' ' + Y(f(l)).toFixed(1); }
    const e = LA.eig2(A); const roots = e.complex ? [] : e.vals;
    chart.innerHTML = `<svg viewBox="0 0 ${W2} ${H2}" width="100%" height="${H2}"><line x1="8" x2="${W2 - 8}" y1="${Y(0)}" y2="${Y(0)}" stroke="currentColor" opacity=".35"/><path d="${path}" fill="none" stroke="${C.k}" stroke-width="2"/>${roots.map(r => `<circle cx="${X(r)}" cy="${Y(0)}" r="4" fill="${C.v}"/>`).join('')}<line x1="${X(lam)}" x2="${X(lam)}" y1="8" y2="${H2 - 8}" stroke="${C.j}" stroke-width="1.5"/><text x="${W2 - 10}" y="${Y(0) - 6}" font-size="11" text-anchor="end" fill="currentColor">λ</text></svg>`;
    ro.innerHTML = `<div class="calc small">det${mx([[`${fmt(A[0][0])}−λ`, A[0][1]], [A[1][0], `${fmt(A[1][1])}−λ`]])} = (${fmt(A[0][0])}−λ)(${fmt(A[1][1])}−λ) − ${par(A[0][1])}·${par(A[1][0])} = λ² ${fmtS(-tr)}λ ${fmtS(dt)}</div><div class="chips"><span class="chip">at λ = ${fmt(lam)}: det = <b>${fmt(f(lam))}</b></span><span class="chip">${e.complex ? 'no real roots → no real eigenvectors' : 'roots: λ = ' + e.vals.map(fmt).join(', ')}</span></div>`;
  }
  side.append(panel('Matrix A', ed.el), panel('', sl.el), panel('det(A − λI) as λ varies', chart), panel('Try', h('div', { class: 'presets' }, btn('Video: [2 2; 1 3]', () => { A = [[2, 2], [1, 3]]; ed.set(A); draw(); }, 'ghost'), btn('[3 1; 0 2]', () => { A = [[3, 1], [0, 2]]; ed.set(A); draw(); }, 'ghost'), btn('Rotation', () => { A = [[0, -1], [1, 0]]; ed.set(A); draw(); }, 'ghost'), btn('Shear', () => { A = [[1, 1], [0, 1]]; ed.set(A); draw(); }, 'ghost'))));
  body.append(ro); draw();
};
W.powers = function (host) {
  const wd = widget('Repeated application and the eigenbasis', 'Apply A again and again. In the eigenbasis, Aⁿ is just λⁿ on the diagonal.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let A = [[0.8, 0.3], [0.2, 0.7]], v0 = [0, 3], n = 0;
  const p = new Plane(st, { range: 4 });
  const traj = () => { const out = [v0]; for (let k = 0; k < n; k++) out.push(LA.mv(A, out[out.length - 1])); return out; };
  p.onDraw = () => {
    const T = traj(); const big = Math.max(4, ...T.map(q => Math.max(Math.abs(q[0]), Math.abs(q[1])) * 1.15)); p.range = big;
    p.bgGrid(); p.axes();
    const e = LA.eig2(A); if (!e.complex) e.vecs.forEach((vs, k) => vs.forEach(ev => { p.line(ev, 'rgba(255,217,61,0.55)', 1.5, [7, 6]); p.label('λ=' + fmt(e.vals[k]), LA.scale(ev, big * 0.8 / LA.norm(ev)), C.v, 0, 0); }));
    T.forEach((q, k) => { p.arrow([0, 0], q, k === T.length - 1 ? C.teal : `rgba(79,209,197,${0.15 + 0.5 * k / T.length})`, { lw: k === T.length - 1 ? 3 : 1.5, label: k === T.length - 1 ? 'Aⁿv' : '' }); });
    p.knob(v0, C.w);
  };
  p.handle({ get: () => v0, set: (x, y) => v0 = [x, y], after: upd });
  const ro = h('div', { class: 'readout' }); const ed = matrixEditor(A, m => { A = m; n = 0; upd(); });
  function upd() {
    const e = LA.eig2(A), T = traj(), last = T[T.length - 1];
    let html = `<div class="chips"><span class="chip">n = ${n}</span><span class="chip">Aⁿv = (${fmt(last[0], 3)}, ${fmt(last[1], 3)})</span>${Math.abs(last[0]) > 1e-9 ? `<span class="chip">ratio y/x = ${fmt(last[1] / last[0], 4)}</span>` : ''}</div>`;
    if (!e.complex && e.vals.length === 2) {
      const P = LA.fromCols(e.vecs[0][0], e.vecs[1][0]), Pi = LA.inv2(P), D = [[e.vals[0], 0], [0, e.vals[1]]];
      html += `<div class="calc small">A = P D P⁻¹ with P = ${mx(P, { colors: IJ })}, D = ${mx(D)} &nbsp;⇒&nbsp; Aⁿ = P ${mx([[`${fmt(e.vals[0])}ⁿ`, 0], [0, `${fmt(e.vals[1])}ⁿ`]])} P⁻¹</div><p class="note">The component along the biggest |λ| wins over time, so Aⁿv swings onto that eigenvector line. This is power iteration, the idea behind PageRank and steady states of Markov chains.</p>`;
    } else html += '<p class="note">No eigenbasis here (complex or repeated eigenvalues), so the trajectory doesn’t settle onto a line.</p>';
    ro.innerHTML = html; p.draw();
  }
  side.append(panel('Matrix A', ed.el), h('div', { class: 'ctrls' }, btn('Apply A (n + 1)', () => { n++; upd(); }, 'pri'), btn('Reset n', () => { n = 0; upd(); })));
  side.append(panel('Try', h('div', { class: 'presets' }, btn('Markov-ish (λ = 1, ½)', () => { A = [[0.8, 0.3], [0.2, 0.7]]; v0 = [0, 3]; n = 0; ed.set(A); upd(); }, 'ghost'), btn('Fibonacci [0 1; 1 1]', () => { A = [[0, 1], [1, 1]]; v0 = [0, 1]; n = 0; ed.set(A); upd(); }, 'ghost'), btn('[3 1; 0 2]', () => { A = [[3, 1], [0, 2]]; v0 = [-1, 2]; n = 0; ed.set(A); upd(); }, 'ghost'), btn('Rotation (never settles)', () => { A = [[0.9, -0.4], [0.4, 0.9]]; v0 = [3, 0]; n = 0; ed.set(A); upd(); }, 'ghost'))));
  body.append(ro); upd();
};

/* ---------- Ch15: mean–product trick ---------- */
W.quickEigen = function (host) {
  const wd = widget('Eigenvalues at a glance', 'm = mean of the diagonal, p = determinant, λ = m ± √(m² − p).'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const fig = h('div', { class: 'nl' }); body.append(fig); const side = h('div', { class: 'wside' }); body.append(side);
  let A = [[8, 4], [2, 6]];
  const ed = matrixEditor(A, m => { A = m; upd(); }); const ro = h('div', { class: 'readout' });
  function upd() {
    const m = (A[0][0] + A[1][1]) / 2, pr = LA.det2(A), disc = m * m - pr;
    const lo = Math.min(m - Math.sqrt(Math.abs(disc)) - 2, A[0][0], A[1][1]) - 1, hi = Math.max(m + Math.sqrt(Math.abs(disc)) + 2, A[0][0], A[1][1]) + 1; const W2 = 600, X = x => 30 + (x - lo) / (hi - lo) * (W2 - 60);
    let svg = `<svg viewBox="0 0 ${W2} 120" width="100%" height="120"><line x1="20" x2="${W2 - 20}" y1="70" y2="70" stroke="currentColor" opacity=".4"/>`;
    for (let k = Math.ceil(lo); k <= Math.floor(hi); k++) svg += `<line x1="${X(k)}" x2="${X(k)}" y1="65" y2="75" stroke="currentColor" opacity=".35"/>` + ((hi - lo) < 30 || k % 5 === 0 ? `<text x="${X(k)}" y="92" font-size="11" text-anchor="middle" fill="currentColor" opacity=".6">${k}</text>` : '');
    svg += `<circle cx="${X(A[0][0])}" cy="70" r="5" fill="none" stroke="${C.dim}" stroke-width="2"/><circle cx="${X(A[1][1])}" cy="70" r="5" fill="none" stroke="${C.dim}" stroke-width="2"/>`;
    svg += `<line x1="${X(m)}" x2="${X(m)}" y1="40" y2="100" stroke="${C.k}" stroke-width="2"/><text x="${X(m)}" y="32" font-size="13" text-anchor="middle" fill="${C.k}">m = ${fmt(m)}</text>`;
    if (disc >= 0) { const d = Math.sqrt(disc); svg += `<line x1="${X(m - d)}" x2="${X(m + d)}" y1="55" y2="55" stroke="${C.v}" stroke-width="2"/><circle cx="${X(m - d)}" cy="70" r="7" fill="${C.v}"/><circle cx="${X(m + d)}" cy="70" r="7" fill="${C.v}"/><text x="${(X(m) + X(m + d)) / 2}" y="50" font-size="12" text-anchor="middle" fill="${C.v}">d = ${fmt(d)}</text>`; }
    svg += '</svg>';
    fig.innerHTML = svg;
    ro.innerHTML = `<div class="calc">λ = ${fmt(m)} ± √(${fmt(m)}² − ${par(pr)}) = ${fmt(m)} ± √${par(disc)} = ${disc >= 0 ? `<b>${fmt(m + Math.sqrt(disc))}, ${fmt(m - Math.sqrt(disc))}</b>` : `<b>${fmt(m)} ± ${fmt(Math.sqrt(-disc))}i</b>`}</div><p class="note">Hollow dots are the diagonal entries: the eigenvalues share their mean (trace/2) and multiply to the determinant. Their spread d satisfies (m+d)(m−d) = m² − d² = p.</p>`;
  }
  side.append(panel('Matrix', ed.el), panel('Video examples', h('div', { class: 'presets' }, btn('[8 4; 2 6]', () => { A = [[8, 4], [2, 6]]; ed.set(A); upd(); }, 'ghost'), btn('[3 1; 4 1]', () => { A = [[3, 1], [4, 1]]; ed.set(A); upd(); }, 'ghost'), btn('[2 7; 1 8]', () => { A = [[2, 7], [1, 8]]; ed.set(A); upd(); }, 'ghost'), btn('Pauli σₓ [0 1; 1 0]', () => { A = [[0, 1], [1, 0]]; ed.set(A); upd(); }, 'ghost'))));
  body.append(ro); upd();
};

/* ---------- Ch16: functions as vectors ---------- */
W.functions = function (host) {
  const wd = widget('Functions are vectors too', 'Add functions point by point. Scale every output. Same two operations, infinitely many “coordinates”.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const st = stage(); body.append(st); const side = h('div', { class: 'wside' }); body.append(side);
  let f = [1, -1, 0.5, 0], g = [-0.5, 1, 0, -0.15], c = 1.5, show = { f: true, g: true, sum: true, sc: false };
  const ev = (co, x) => co.reduce((s, a, k) => s + a * x ** k, 0);
  const p = new Plane(st, { range: 4 });
  const curve = (fn, color, lw = 2.5) => { const g2 = p.ctx; g2.strokeStyle = color; g2.lineWidth = lw; g2.beginPath(); let first = true; for (let px = 0; px <= p.W; px += 2) { const x = p.toW(px, 0)[0], y = fn(x); const [, py] = p.toPx(x, y); if (Math.abs(py) > 5000) { first = true; continue; } first ? g2.moveTo(px, py) : g2.lineTo(px, py); first = false; } g2.stroke(); };
  p.onDraw = () => {
    p.bgGrid(); p.axes(); p.ticks();
    if (show.f) curve(x => ev(f, x), C.i); if (show.g) curve(x => ev(g, x), C.j);
    if (show.sum) curve(x => ev(f, x) + ev(g, x), C.v, 3.5); if (show.sc) curve(x => c * ev(f, x), C.teal, 3);
    const x0 = -1.5; if (show.sum) { const a = ev(f, x0), b = ev(g, x0); p.seg([x0, 0], [x0, a], C.i, 3); p.seg([x0 + 0.08, a], [x0 + 0.08, a + b], C.j, 3); p.dot([x0, a + b], C.v, 5); p.label('(f+g)(−1.5)', [x0, a + b], C.v, -Math.PI / 2, 18); }
  };
  const polyStr = (co, n) => { const t = co.map((a, k) => Math.abs(a) < 1e-9 ? null : (a < 0 ? ' − ' : ' + ') + (Math.abs(a) === 1 && k ? '' : fmt(Math.abs(a))) + (k ? 'x' + (k > 1 ? '<sup>' + k + '</sup>' : '') : '')).filter(Boolean).join(''); return n + '(x) = ' + (t ? t.replace(/^ \+ /, '').replace(/^ − /, '−') : '0'); };
  const ro = h('div', { class: 'readout' });
  const ef = matrixEditor([f], m => { f = m[0]; upd(); }, { colors: [C.i, C.i, C.i, C.i], small: true, label: 'f: 1, x, x², x³' });
  const eg = matrixEditor([g], m => { g = m[0]; upd(); }, { colors: [C.j, C.j, C.j, C.j], small: true, label: 'g: 1, x, x², x³' });
  function upd() { const s = f.map((a, k) => a + g[k]); ro.innerHTML = `<div class="calc small" style="color:${C.i}">${polyStr(f, 'f')}</div><div class="calc small" style="color:${C.j}">${polyStr(g, 'g')}</div><div class="calc small"><b>${polyStr(s, '(f+g)')}</b>: coefficients add like coordinates ${cv(f)} + ${cv(g)} = ${cv(s)}</div>`; p.draw(); }
  side.append(panel('Coefficients', ef.el, eg.el), panel('Show', h('div', { class: 'toggles' }, check('f', show.f, a => { show.f = a; upd(); }), check('g', show.g, a => { show.g = a; upd(); }), check('f + g', show.sum, a => { show.sum = a; upd(); }), check('c · f', show.sc, a => { show.sc = a; upd(); }))), slider('c', -2, 2, 0.1, c, a => { c = a; show.sc = true; upd(); }, { color: C.teal }).el);
  body.append(ro); upd();
};
W.derivMatrix = function (host) {
  const wd = widget('The derivative is a matrix', 'In the basis 1, x, x², x³, x⁴, d/dx has 1, 2, 3, 4 on the off-diagonal.'); host.append(wd);
  const body = h('div', { class: 'wbody' }); wd.append(body); const side = h('div', { class: 'wside wide' }); body.append(side);
  let co = [5, 4, 5, 1, 0];
  const D = [0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4].map(c => (c === r + 1 ? c : 0)));
  const ed = matrixEditor([co], m => { co = m[0]; upd(); }, { colors: Array(5).fill(C.v), small: true, label: 'coefficients of 1, x, x², x³, x⁴' });
  const ro = h('div', { class: 'readout' }); const out = h('div', { class: 'scroll' });
  const name = (cs) => { const t = cs.map((a, k) => Math.abs(a) < 1e-9 ? null : (a < 0 ? ' − ' : ' + ') + (Math.abs(a) === 1 && k ? '' : fmt(Math.abs(a))) + (k ? 'x' + (k > 1 ? '<sup>' + k + '</sup>' : '') : '')).filter(Boolean).reverse().join(''); return t ? t.replace(/^ \+ /, '').replace(/^ − /, '−') : '0'; };
  function upd() {
    const r = LA.mv(D, co);
    out.innerHTML = `<div class="calc">${mx(D, { colors: ['#9fb0c0', C.i, C.j, C.k, C.w] })}${cv(co, { color: C.v })} = ${cv(r, { color: C.teal })}</div>`;
    ro.innerHTML = `<div class="calc small">d/dx ( ${name(co)} ) = <b>${name(r)}</b></div><p class="note">Build the matrix the usual way: column k is the derivative of the k-th basis function written in coordinates. d/dx(x³) = 3x², so column 4 is (0, 0, 3, 0, 0). Video example: x³ + 5x² + 4x + 5.</p>`;
  }
  side.append(ed.el, out); body.append(ro); upd();
};
W.linearityTester = function (host) {
  const wd = widget('Is this transformation linear?', 'Test additivity L(f+g) = L(f)+L(g) and scaling L(cf) = cL(f) on random polynomials.'); host.append(wd);
  const ops = [
    ['d/dx', 'f ↦ f′', co => co.slice(1).map((a, k) => a * (k + 1)).concat([0])],
    ['x·f', 'f ↦ x·f(x)', co => [0].concat(co.slice(0, -1))],
    ['f + 1', 'f ↦ f(x) + 1', co => [co[0] + 1].concat(co.slice(1))],
    ['f²', 'f ↦ f(x)²', co => { const r = Array(co.length).fill(0); co.forEach((a, i) => co.forEach((b, j) => { if (i + j < r.length) r[i + j] += a * b; })); return r; }],
    ['f(x+1)', 'f ↦ f(x + 1)', co => { const r = Array(co.length).fill(0); co.forEach((a, k) => { for (let j = 0; j <= k; j++) r[j] += a * binom(k, j); }); return r; }],
    ['∫₀ˣ f', 'f ↦ ∫₀ˣ f(t) dt', co => [0].concat(co.slice(0, -1).map((a, k) => a / (k + 1)))],
    ['f(0)', 'f ↦ constant f(0)', co => [co[0]].concat(co.slice(1).map(() => 0))],
    ['|f|', 'f ↦ coefficients’ absolute values', co => co.map(Math.abs)]
  ];
  function binom(n, k) { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - i + 1) / i; return r; }
  let sel = 0; const ro = h('div', { class: 'readout' });
  const S = h('div', { class: 'ctrls' }, seg(ops.map((o, k) => [k, o[0]]), 0, k => { sel = k; run(); }), btn('New random test', () => run(), 'pri'));
  function run() {
    const L = ops[sel][2], n = 6; const rf = () => [R.int(-3, 3), R.int(-3, 3), R.int(-2, 2), 0, 0, 0], f = rf(), g = rf(), c = R.nz(-3, 3);
    const add = (a, b) => a.map((x, k) => x + b[k]), sc = (a, s) => a.map(x => x * s), eq = (a, b) => a.every((x, k) => Math.abs(x - b[k]) < 1e-9);
    const A1 = L(add(f, g)), A2 = add(L(f), L(g)), S1 = L(sc(f, c)), S2 = sc(L(f), c); const okA = eq(A1, A2), okS = eq(S1, S2);
    const P = cs => { const t = cs.map((a, k) => Math.abs(a) < 1e-9 ? null : (a < 0 ? ' − ' : ' + ') + (Math.abs(a) === 1 && k ? '' : fmtF(Math.abs(a))) + (k ? 'x' + (k > 1 ? '<sup>' + k + '</sup>' : '') : '')).filter(Boolean).reverse().join(''); return t ? t.replace(/^ \+ /, '').replace(/^ − /, '−') : '0'; };
    ro.innerHTML = `<p class="note"><b>${ops[sel][1]}</b> with f = ${P(f)}, g = ${P(g)}, c = ${c}</p>
    <div class="calc small">L(f+g) = ${P(A1)} &nbsp; vs &nbsp; L(f)+L(g) = ${P(A2)} <span class="chip ${okA ? 'ok' : 'warn'}">${okA ? 'equal' : 'different'}</span></div>
    <div class="calc small">L(cf) = ${P(S1)} &nbsp; vs &nbsp; cL(f) = ${P(S2)} <span class="chip ${okS ? 'ok' : 'warn'}">${okS ? 'equal' : 'different'}</span></div>
    <div class="chips"><span class="chip ${okA && okS ? 'ok' : 'warn'}">${okA && okS ? 'Passes this test. (It is in fact linear.)' : 'Fails: not linear.'}</span></div>`;
  }
  wd.append(S, ro); run();
};

/* ---------- Fibonacci puzzle (end of eigen video) ---------- */
W.fibonacci = function (host) {
  const wd = widget('The puzzle at the end of the eigen video', 'A = [0 1; 1 1]. Compute Aⁿ through its eigenbasis and get a closed formula for Fibonacci numbers.'); host.append(wd);
  const ro = h('div', { class: 'readout' }); let n = 10;
  const phi = (1 + Math.sqrt(5)) / 2, psi = (1 - Math.sqrt(5)) / 2;
  function upd() {
    let A = [[1, 0], [0, 1]]; for (let k = 0; k < n; k++) A = LA.mul(A, [[0, 1], [1, 1]]);
    const binet = (phi ** n - psi ** n) / Math.sqrt(5);
    ro.innerHTML = `<div class="calc">${mx([[0, 1], [1, 1]])}<sup>${n}</sup> = ${mx(A)} = ${mx([['F<sub>' + (n - 1) + '</sub>', 'F<sub>' + n + '</sub>'], ['F<sub>' + n + '</sub>', 'F<sub>' + (n + 1) + '</sub>']])}</div>
    <div class="calc small">Eigenvalues: φ = (1+√5)/2 ≈ ${fmt(phi, 4)}, ψ = (1−√5)/2 ≈ ${fmt(psi, 4)} (mean ½, product −1). Eigenvectors (1, φ) and (1, ψ).</div>
    <div class="calc small">F<sub>${n}</sub> = (φ<sup>${n}</sup> − ψ<sup>${n}</sup>)/√5 = ${fmt(binet, 6)} ✓ (exact: ${A[0][1]})</div>`;
  }
  wd.append(h('div', { class: 'wbody' }, h('div', { class: 'wside wide' }, slider('n', 1, 30, 1, n, a => { n = a; upd(); }).el)), ro); upd();
};
