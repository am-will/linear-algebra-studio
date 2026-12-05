/* ===================== App: progress, routing, pages ===================== */
const KEY = 'la-studio-v1';
const store = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { d = {}; } return { d, save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} } }; })();
const prog = id => (store.d[id] = store.d[id] || { w: false, ok: 0, tries: 0, quiz: 0, quizN: 0 });
function mastery(id) { const p = store.d[id]; if (!p) return 0; return (p.w ? 0.25 : 0) + Math.min(p.ok, 10) / 10 * 0.45 + (p.quizN ? p.quiz / p.quizN : 0) * 0.3; }
const mmss = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
const byId = Object.fromEntries(CH.map(c => [c.id, c]));

/* ---------- chrome ---------- */
const logo = `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="6" fill="#0f141b"/><path d="M6 20 L6 6 M6 20 L20 20" stroke="#3b5163" stroke-width="1.5"/><path d="M6 20 L17 15" stroke="#83C167" stroke-width="2.6" stroke-linecap="round"/><path d="M6 20 L10 8" stroke="#FC6255" stroke-width="2.6" stroke-linecap="round"/><path d="M17 15 L21 3 L10 8" stroke="#FFD93D" stroke-width="1.2" stroke-dasharray="2 2" fill="none"/></svg>`;
function chrome() {
  const top = h('header', { class: 'top' });
  top.innerHTML = `<a class="brand" href="#home">${logo}<span>Linear Algebra Studio</span></a><span class="grow"></span>`;
  const sel = h('select', { 'aria-label': 'Go to chapter', id: 'jump' });
  sel.innerHTML = `<option value="home">Home</option>` + CH.map(c => `<option value="c${c.n}">${c.n}. ${esc(c.short)}</option>`).join('') + `<option value="lab">Free lab</option><option value="review">Mixed review</option><option value="sheet">Cheat sheet</option>`;
  sel.onchange = () => { location.hash = sel.value; };
  const ov = h('div', { class: 'overall' }); const tb = h('button', { class: 'themeb', type: 'button', 'aria-label': 'Toggle light or dark', html: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 2a7 7 0 0 1 0 14z" fill="currentColor"/></svg>' });
  tb.onclick = () => { const r = document.documentElement; const cur = r.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); r.dataset.theme = cur === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY + '-theme', r.dataset.theme); } catch (e) {} };
  top.append(sel, ov, tb);
  const rail = h('nav', { class: 'rail', 'aria-label': 'Chapters' });
  const main = h('main', { id: 'main' });
  const shell = h('div', { class: 'shell' }, rail, main);
  document.body.append(top, shell);
  const setH = () => document.documentElement.style.setProperty('--toph', top.offsetHeight + 'px'); new ResizeObserver(setH).observe(top); setH();
  try { const t = localStorage.getItem(KEY + '-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
  return { top, rail, main, sel, ov };
}
let UI;
function renderRail(active) {
  const r = UI.rail;
  r.innerHTML = `<a href="#home" class="tool ${active === 'home' ? 'on' : ''}"><span class="num">⌂</span><span>Home</span></a>` +
    `<div class="grp">Essence of linear algebra</div>` +
    CH.map(c => `<a href="#c${c.n}" class="${active === 'c' + c.n ? 'on' : ''}"><span class="num">${String(c.n).padStart(2, '0')}</span><span>${esc(c.short)}</span><span class="m" title="mastery"><i style="width:${Math.round(mastery(c.id) * 100)}%"></i></span></a>`).join('') +
    `<div class="grp">Tools</div><a href="#lab" class="tool ${active === 'lab' ? 'on' : ''}"><span class="num">▦</span><span>Free transformation lab</span></a><a href="#review" class="tool ${active === 'review' ? 'on' : ''}"><span class="num">↻</span><span>Mixed review</span></a><a href="#sheet" class="tool ${active === 'sheet' ? 'on' : ''}"><span class="num">≡</span><span>Cheat sheet</span></a>`;
  const tot = CH.reduce((s, c) => s + mastery(c.id), 0) / CH.length;
  UI.ov.innerHTML = `<span>${Math.round(tot * 100)}%</span><span class="bar"><i style="width:${tot * 100}%"></i></span>`;
  UI.sel.value = active;
}

/* ---------- home ---------- */
function pageHome(main) {
  const hero = h('section', { class: 'hero' }); const st = stage(); hero.append(st);
  const cap = h('div', { class: 'cap' }); hero.append(cap);
  const next = CH.find(c => mastery(c.id) < 0.6) || CH[0];
  const done = CH.filter(c => mastery(c.id) >= 0.6).length;
  hero.append(h('div', { class: 'htext', html: `<h1>Linear Algebra Studio</h1><p>A study companion for 3Blue1Brown’s <i>Essence of Linear Algebra</i>: all 16 videos, each with live labs, generated practice, puzzles from the video and links into the exact moments that matter.</p><div class="cact"><a class="btn pri" href="#c${next.n}">${done ? 'Continue: chapter ' + next.n : 'Start with chapter 1'} →</a><a class="btn ghost" href="#lab" style="color:#e6edf3;border-color:#3a4654">Open the free lab</a></div>` }));
  main.append(hero);
  // animated hero grid
  const p = new Plane(st, { range: 4.2 });
  const seq = [['identity', [[1, 0], [0, 1]]], ['shear', [[1, 1], [0, 1]]], ['rotation 90°', [[0, -1], [1, 0]]], ['[1 3; −2 0]', [[1, 3], [-2, 0]]], ['eigen-stretch [3 1; 0 2]', [[3, 1], [0, 2]]], ['flip, det −3', [[1, 2], [1, -1]]], ['squish to a line', [[1, 2], [0.5, 1]]]];
  let A = LA.I2(), k = 0, dead = false; Live.add(() => dead = true);
  p.onDraw = () => { p.bgGrid(); p.grid(A); p.poly([[0, 0], LA.col(A, 0), LA.add(LA.col(A, 0), LA.col(A, 1)), LA.col(A, 1)], LA.det2(A) >= 0 ? 'rgba(255,217,61,0.16)' : 'rgba(252,98,85,0.2)', null); p.arrow([0, 0], LA.col(A, 0), C.i, { label: 'î', lw: 4 }); p.arrow([0, 0], LA.col(A, 1), C.j, { label: 'ĵ', lw: 4 }); p.arrow([0, 0], LA.mv(A, [-1, 2]), C.v, { lw: 3 }); };
  const step = () => { if (dead) return; const from = A, [name, to] = seq[(k + 1) % seq.length]; k++; cap.textContent = name + '…'; tween(1500, t => { A = LA.lerpM(from, to, t); p.draw(); }, () => { cap.textContent = name + ' · det ' + fmt(LA.det2(to)); setTimeout(step, 1600); }); };
  setTimeout(step, 600);
  // path + how-to
  const sec = h('section', { class: 'band' }); const wrap = h('div', { class: 'wrap hgrid' }); sec.append(wrap); main.append(sec);
  const left = h('div'); left.append(h('div', { class: 'sechead', html: `<h2>The 16 videos</h2><p>${done} of 16 at 60%+ mastery</p>` }));
  const ul = h('ul', { class: 'path' });
  CH.forEach(c => { const m = mastery(c.id), M = MOM[c.id]; ul.append(h('li', { html: `<a href="#c${c.n}"><span class="pn">${String(c.n).padStart(2, '0')}</span><span><div class="pt">${esc(c.title)}</div><div class="pi">${esc(c.idea)}</div></span><span class="pm">${mmss(M.dur)}${prog(c.id).w ? ' · watched' : ''}<div class="bar"><i style="width:${m * 100}%"></i></div></span></a>` })); });
  left.append(ul); wrap.append(left);
  const right = h('div');
  right.append(h('h2', { text: 'How to study a chapter' }), h('ol', { class: 'steps', html: `<li><b>Read the story, then watch.</b><span>Each chapter opens with how the video builds its argument and a timeline of jump links into the key moments.</span></li><li><b>Pause and play.</b><span>Grant says the thinking you do on your own is where learning happens. The labs are where you pause: drag î and ĵ until the idea feels physical.</span></li><li><b>Practice until it’s boring.</b><span>Every problem is freshly generated, with hints and worked solutions. Aim for 10 correct per chapter.</span></li><li><b>Ponder the puzzles.</b><span>The questions Grant leaves on screen, with answers to reveal after you’ve tried.</span></li><li><b>Take the concept check.</b><span>Short, conceptual, explained. Then read “Beyond the video” for where it leads, including ML.</span></li>` }));
  const pre = MOM['eola-preview'];
  right.append(h('div', { class: 'card', html: `<h3>Start here: the series preview</h3><p style="color:var(--mute);font-size:15px">Why geometric understanding matters more than computation (${mmss(pre.dur)}).</p>${pre.moments.map(([l, t]) => `<div style="font-size:15px;margin-bottom:4px"><a href="${pre.url}?t=${t}" target="_blank" rel="noopener">${mmss(t)}</a> · ${esc(l)}</div>`).join('')}<p class="foot" style="margin-top:12px">Progress is saved in this browser only.</p>` }));
  wrap.append(right);
}

/* ---------- chapter ---------- */
function pageChapter(main, c) {
  const M = MOM[c.id], P = prog(c.id);
  main.classList.add('chap');
  const head = h('section', { class: 'band chead' }); const hw = h('div', { class: 'wrap chgrid' }); head.append(hw); main.append(head);
  const txt = h('div'), emb = h('div', { class: 'emblem', 'aria-hidden': 'true' }); hw.append(txt, emb);
  const watched = h('input', { type: 'checkbox', id: 'watched-' + c.id }); watched.checked = P.w; watched.onchange = () => { P.w = watched.checked; store.save(); renderRail('c' + c.n); mchip(); };
  const mc = h('span', { class: 'chip' }); const mchip = () => { mc.textContent = `mastery ${Math.round(mastery(c.id) * 100)}% · ${P.ok} solved`; };
  txt.append(h('div', { class: 'cnum', html: `<b>${c.n} / 16</b><span>${mmss(M.dur)} video · ${M.moments.length} key moments · ${c.widgets.length} lab${c.widgets.length > 1 ? 's' : ''}</span>` }), h('h1', { text: c.title }), h('p', { class: 'idea', html: c.idea }),
    h('div', { class: 'cact' }, h('a', { class: 'btn pri', href: M.url, target: '_blank', rel: 'noopener', id: 'watchbtn', text: '▶ Watch on YouTube' }), h('label', { class: 'wlab', for: 'watched-' + c.id }, watched, h('span', { text: 'I’ve watched it' })), mc));
  mchip(); emblem(emb, c);
  const navItems = [['story', 'The video'], ['labs', 'Labs'], ['ideas', 'Key ideas'], ['practice', 'Practice'], ['ponder', 'Ponder'], ['beyond', 'Beyond'], ['check', 'Concept check']];
  const sub = h('nav', { class: 'subnav', 'aria-label': 'Sections' }, h('div', { class: 'wrap', html: navItems.map(([id, l]) => `<a href="#c${c.n}" data-s="${id}">${l}</a>`).join('') }));
  main.append(sub);
  $$('a', sub).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.getElementById('s-' + a.dataset.s); t && t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }));
  // story + embedded video + timeline
  const s1 = h('section', { class: 'band', id: 's-story' }); const w1 = h('div', { class: 'wrap' }); s1.append(w1); main.append(s1);
  w1.append(h('h2', { text: 'How the video builds it' }), h('p', { class: 'arc', html: c.arc }));
  const vid = h('div', { class: 'vid' }, h('div', { class: 'vmsg', html: '<span class="spin"></span>Loading the video…' }));
  const tl = h('div', { class: 'tl', role: 'list', 'aria-label': 'Key moments timeline' }); const ph = h('i', { class: 'ph', hidden: true }); tl.append(ph);
  M.moments.forEach(([l, t], k) => tl.append(h('a', { href: `${M.url}?t=${t}`, target: '_blank', rel: 'noopener', 'data-t': t, style: `left:calc(15px + (100% - 30px) * ${t / M.dur})`, title: `${mmss(t)} ${l}`, 'aria-label': `${mmss(t)}: ${l}`, text: k + 1 })));
  const list = h('ol', { class: 'moments', html: M.moments.map(([l, t], k) => `<li data-t="${t}"><span class="mi">${k + 1}</span><a href="${M.url}?t=${t}" target="_blank" rel="noopener" data-t="${t}">▶ ${mmss(t)}</a><span>${esc(l)}</span></li>`).join('') });
  w1.append(h('div', { class: 'vgrid' }, h('div', { class: 'vleft' }, vid, tl, h('div', { class: 'tlx', html: `<span>0:00</span><span>${mmss(M.dur)}</span>` })), h('div', { class: 'vright' }, h('div', { class: 'vrh', text: 'Key moments: click to jump' }), list)));
  mountVideo(vid, M, { tl, ph, list, onNearEnd: () => { if (!P.w) { P.w = true; watched.checked = true; store.save(); renderRail('c' + c.n); mchip(); } }, onReady: () => { const b = $('#watchbtn'); if (b) { b.removeAttribute('target'); b.href = '#c' + c.n; b.textContent = '▶ Watch here'; b.onclick = e => { e.preventDefault(); s1.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }; } } });
  // labs
  const s2 = h('section', { class: 'band', id: 's-labs' }); const w2 = h('div', { class: 'wrap' }); s2.append(w2); main.append(s2);
  w2.append(h('div', { class: 'sechead', html: '<h2>Hands-on labs</h2><p>Drag, type, press play. Every number updates live.</p>' }));
  c.widgets.forEach(([name, cfg]) => { try { W[name](w2, cfg ? JSON.parse(JSON.stringify(cfg)) : undefined); } catch (e) { console.error(name, e); w2.append(h('p', { text: 'This lab failed to load.' })); } });
  // keys/traps
  const s3 = h('section', { class: 'band', id: 's-ideas' }); s3.append(h('div', { class: 'wrap cols2', html: `<div><h2>Key ideas</h2><ul class="keys">${c.keys.map(k => `<li>${k}</li>`).join('')}</ul></div><div><h2>Common traps</h2><ul class="traps">${c.traps.map(k => `<li>${k}</li>`).join('')}</ul></div>` })); main.append(s3);
  // practice
  const s4 = h('section', { class: 'band', id: 's-practice' }); const w4 = h('div', { class: 'wrap' }); s4.append(w4); main.append(s4);
  w4.append(h('div', { class: 'sechead', html: '<h2>Practice</h2><p>Fresh numbers every time. Type fractions (5/3) or roots (sqrt(5)) as you like.</p>' }));
  practiceUI(w4, c.id, ok => { P.tries++; if (ok) P.ok++; store.save(); mchip(); renderRail('c' + c.n); });
  // ponder
  const s5 = h('section', { class: 'band', id: 's-ponder' }); const w5 = h('div', { class: 'wrap' }); s5.append(w5); main.append(s5);
  w5.append(h('div', { class: 'sechead', html: '<h2>Pause and ponder</h2><p>Try each one before opening it.</p>' }));
  c.ponder.forEach(([q, a]) => w5.append(h('details', { class: 'pz', html: `<summary>${q}</summary><div class="pa">${a}</div>` })));
  // beyond
  const s6 = h('section', { class: 'band', id: 's-beyond' }); s6.append(h('div', { class: 'wrap', html: `<h2>Beyond the video</h2><div class="beyond">${c.beyond}</div>` })); main.append(s6);
  // quiz
  const s7 = h('section', { class: 'band', id: 's-check' }); const w7 = h('div', { class: 'wrap' }); s7.append(w7); main.append(s7);
  w7.append(h('div', { class: 'sechead', html: `<h2>Concept check</h2><p>${P.quizN ? `Best so far: ${P.quiz}/${P.quizN}` : 'No calculator needed.'}</p>` }));
  quizUI(w7, c.id, c.quiz, (s, n) => { if (!P.quizN || s / n >= P.quiz / P.quizN) { P.quiz = s; P.quizN = n; } store.save(); mchip(); renderRail('c' + c.n); });
  // nav
  const prev = CH[c.n - 2], nxt = CH[c.n];
  const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) $$('a', sub).forEach(a => a.classList.toggle('on', 's-' + a.dataset.s === e.target.id)); }); }, { rootMargin: '-30% 0px -60% 0px' });
  navItems.forEach(([id]) => { const t = document.getElementById('s-' + id); t && io.observe(t); }); Live.add(() => io.disconnect());
  const s8 = h('section', { class: 'band' }); s8.append(h('nav', { class: 'wrap cnav', html: `${prev ? `<a href="#c${prev.n}"><small>← Chapter ${prev.n}</small>${esc(prev.title)}</a>` : '<span></span>'}${nxt ? `<a class="nx" href="#c${nxt.n}"><small>Chapter ${nxt.n} →</small>${esc(nxt.title)}</a>` : `<a class="nx" href="#review"><small>Finished the series →</small>Mixed review</a>`}` })); main.append(s8);
}

/* ---------- embedded YouTube player (falls back to links where embeds are blocked) ---------- */
const YTL = { state: 'idle', cbs: [] };
function loadYT() {
  return new Promise(res => {
    if (window.YT && window.YT.Player) return res(true);
    if (YTL.state === 'failed') return res(false);
    YTL.cbs.push(res); if (YTL.state === 'loading') return; YTL.state = 'loading';
    const done = ok => { if (YTL.state !== 'loading') return; YTL.state = ok ? 'ready' : 'failed'; YTL.cbs.splice(0).forEach(f => f(ok)); };
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); done(true); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; s.onerror = () => done(false); document.head.append(s);
    setTimeout(() => done(false), 8000);
  });
}
const ytId = url => { const m = /(?:youtu\.be\/|v=)([\w-]{11})/.exec(url); return m ? m[1] : null; };
function mountVideo(box, M, o) {
  let player = null, ready = false, dead = false, timer = null;
  Live.add(() => { dead = true; clearInterval(timer); try { player && player.destroy(); } catch (e) {} });
  const fail = why => { box.classList.add('off'); box.innerHTML = `<div class="vmsg"><b>The player can’t run here.</b><span>${why}</span><a class="btn pri" href="${M.url}" target="_blank" rel="noopener">▶ Open on YouTube</a></div>`; };
  const sync = () => {
    if (!ready || dead) return; let t = 0; try { t = player.getCurrentTime() || 0; } catch (e) { return; }
    const d = (player.getDuration && player.getDuration()) || M.dur;
    o.ph.style.left = `calc(15px + (100% - 30px) * ${Math.min(1, t / d)})`; o.ph.hidden = false;
    let cur = -1; M.moments.forEach(([, mt], k) => { if (t + 0.5 >= mt) cur = k; });
    $$('li', o.list).forEach((li, k) => li.classList.toggle('on', k === cur)); $$('a[data-t]', o.tl).forEach((a, k) => a.classList.toggle('on', k === cur));
    if (d && t / d > 0.9) o.onNearEnd && o.onNearEnd();
  };
  const jump = e => {
    const a = e.target.closest('a[data-t]'); if (!a || !ready) return; e.preventDefault();
    const t = +a.dataset.t; try { player.seekTo(t, true); player.playVideo(); } catch (err) {}
    const r = box.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) box.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
    setTimeout(sync, 250);
  };
  o.tl.addEventListener('click', jump); o.list.addEventListener('click', jump);
  const id = ytId(M.url); if (!id) return fail('This video has no id.');
  if (location.protocol === 'file:') {
    const dir = decodeURIComponent(location.pathname.replace(/\/[^/]*$/, '')) || '/', file = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
    const cmd = `cd "${dir}" && python3 -m http.server 8000`, url = `http://localhost:8000/${encodeURIComponent(file)}${location.hash}`;
    box.classList.add('off'); box.innerHTML = `<div class="vmsg"><b>One step to turn the video on</b><span>YouTube won’t play inside a file opened from disk. Paste this into Terminal, leave it running, then open the link.</span><code class="cmd"></code><div class="ctrls" style="justify-content:center"><button type="button" class="btn pri">Copy command</button><a class="btn" href="${url}" style="color:#e6edf3;border-color:#3a4654">Open ${esc(url.replace(/#.*/, ''))}</a></div><span class="small">Until then, the jump links open YouTube at the right moment.</span></div>`;
    box.querySelector('.cmd').textContent = cmd;
    const b = box.querySelector('button'); b.onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(cmd) : Promise.reject()).then(() => { b.textContent = 'Copied'; }, () => { const r = document.createRange(); r.selectNodeContents(box.querySelector('.cmd')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected: press ⌘C'; }); };
    return;
  }
  loadYT().then(ok => {
    if (dead) return;
    if (!ok) return fail('This viewer blocks embedded players. The jump links below still work: they open YouTube at that moment.');
    const slot = h('div'); box.innerHTML = ''; box.append(slot);
    const vars = { rel: 0, modestbranding: 1, playsinline: 1 }; if (/^https?:/.test(location.protocol)) vars.origin = location.origin;
    player = new YT.Player(slot, { videoId: id, width: '100%', height: '100%', playerVars: vars, events: {
      onReady: () => { if (dead) return; ready = true; o.onReady && o.onReady(); timer = setInterval(sync, 500); sync(); },
      onError: ev => { if (!ready || ev.data >= 100) { ready = false; clearInterval(timer); fail('YouTube wouldn’t play the video in this page (error ' + ev.data + ').'); } }
    } });
  });
}

/* ---------- chapter emblem: each chapter's signature motion ---------- */
const EMB = {
  1: { M: [[1.6, 0], [0, 1.6]], cap: 'scaling every vector by 1.6' }, 2: { M: [[2, -1], [1, 1]], cap: 'a different basis, a different grid' },
  3: { M: [[1, 3], [-2, 0]], cap: 'î ↦ (1, −2), ĵ ↦ (3, 0)' }, 4: { M: [[1, -1], [1, 0]], cap: 'rotate, then shear' },
  5: { M: [[0, -1], [1, 0]], cap: 'a quarter turn' }, 6: { M: [[3, 0], [0, 2]], cap: 'area × 6', det: true },
  7: { M: [[1, 2], [0.5, 1]], cap: 'squished onto a line', det: true }, 8: { M: [[1, -2], [0, 0]], cap: 'down to one dimension' },
  9: { M: [[0.8, 0.4], [0.4, 0.2]], cap: 'projecting onto a line' }, 10: { M: [[-3, 2], [1, 1]], cap: 'signed area −5', det: true },
  11: { M: [[1, 0.6], [0, 1]], cap: 'volume = base × height', det: true }, 12: { M: [[-2, 1], [0, -1]], cap: 'every area scales by det', det: true },
  13: { M: [[2, -1], [1, 1]], cap: 'Jennifer’s grid' }, 14: { M: [[3, 1], [0, 2]], cap: 'eigenvectors stay on their lines', eig: true },
  15: { M: [[2, 1], [1, 2]], cap: 'λ = 2 ± 1', eig: true }, 16: { M: [[1, 1], [0, 1]], cap: 'd/dx is a shear in disguise' }
};
function emblem(host, c) {
  const e = EMB[c.n]; const st = stage(); host.append(st, h('div', { class: 'ecap', html: `${mx(e.M, { colors: IJ })}<span>${esc(e.cap)}</span>` }));
  const p = new Plane(st, { range: 3, center: [0.4, 0.3], fixed: true }); let A = LA.I2(), dead = false; Live.add(() => dead = true);
  const ev = LA.eig2(e.M);
  p.onDraw = () => {
    p.bgGrid(); p.grid(A);
    if (e.det) { const a = LA.col(A, 0), b = LA.col(A, 1); p.poly([[0, 0], a, LA.add(a, b), b], LA.det2(A) >= 0 ? C.area : C.areaNeg, null); }
    if (e.eig && !ev.complex) ev.vecs.forEach(vs => vs.forEach(v => p.line(v, 'rgba(255,217,61,.55)', 1.5, [6, 6])));
    p.arrow([0, 0], LA.col(A, 0), C.i, { lw: 3.5 }); p.arrow([0, 0], LA.col(A, 1), C.j, { lw: 3.5 }); p.arrow([0, 0], LA.mv(A, [-1, 1.2]), C.v, { lw: 2.5 });
  };
  const loop = (fwd) => { if (dead) return; const from = A, to = fwd ? e.M : LA.I2(); tween(1700, t => { A = LA.lerpM(from, to, t); p.draw(); }, () => setTimeout(() => loop(!fwd), fwd ? 1800 : 700)); };
  setTimeout(() => loop(true), 500);
}

/* ---------- lab, review, sheet ---------- */
function pageLab(main) {
  const s = h('section', { class: 'band' }); const w = h('div', { class: 'wrap' }); s.append(w); main.append(s);
  w.append(h('h1', { text: 'Free transformation lab', style: 'font-size:clamp(30px,4vw,42px);margin-bottom:10px' }), h('p', { class: 'idea', text: 'Everything switched on. Use it to check homework, test a hunch, or just watch space move.' }));
  W.transformLab(w, { M: [[1, 1], [-1, 2]], v: [2, 1], det: true, eigen: true, fan: false, blob: false, title: '2D: any 2×2 matrix' });
  W.transform3D(w, { M: [[1, 0.5, 0], [0, 1, 0.5], [0.5, 0, 1]], title: '3D: any 3×3 matrix' });
  W.system(w); W.lambdaKnob(w);
}
function pageReview(main) {
  const s = h('section', { class: 'band' }); const w = h('div', { class: 'wrap' }); s.append(w); main.append(s);
  w.append(h('h1', { text: 'Mixed review', style: 'font-size:clamp(30px,4vw,42px);margin-bottom:10px' }), h('p', { class: 'idea', text: 'Interleaving topics is harder than practicing one at a time, and it sticks better. Pick the chapters to draw from.' }));
  const watched = CH.filter(c => prog(c.id).w).map(c => c.id); let sel = new Set(watched.length ? watched : CH.map(c => c.id));
  const pick = h('div', { class: 'revpick' }); const host = h('div');
  function build() { G.review = CH.filter(c => sel.has(c.id)).flatMap(c => G[c.id].map(([n, f]) => [`Ch ${c.n} · ${n}`, f])); if (!G.review.length) G.review = G.vectors; host.innerHTML = ''; practiceUI(host, 'review', ok => { /* review doesn’t change per-chapter mastery */ }); }
  CH.forEach(c => { const b = h('button', { type: 'button', class: sel.has(c.id) ? 'on' : '', text: `${c.n}. ${c.short}` }); b.onclick = () => { sel.has(c.id) ? sel.delete(c.id) : sel.add(c.id); b.classList.toggle('on'); build(); }; pick.append(b); });
  w.append(pick, host); build();
}
function pageSheet(main) {
  const s = h('section', { class: 'band' }); const w = h('div', { class: 'wrap' }); s.append(w); main.append(s);
  w.append(h('h1', { text: 'Cheat sheet', style: 'font-size:clamp(30px,4vw,42px);margin-bottom:10px' }), h('p', { class: 'idea', text: 'Every chapter’s key ideas on one page, with the formulas that go with them.' }));
  const core = h('div', { class: 'card', style: 'margin-bottom:18px', html: `<h3>The core formulas</h3><div class="calc">${mx([['a', 'b'], ['c', 'd']], { colors: IJ })}${cv([Mi('x'), Mi('y')])} = ${Mi('x')}${cv(['a', 'c'], { color: C.i })} + ${Mi('y')}${cv(['b', 'd'], { color: C.j })} = ${cv(['ax + by', 'cx + dy'])}</div><div class="calc">det ${mx([['a', 'b'], ['c', 'd']])} = ad − bc &nbsp;&nbsp; ${mx([['a', 'b'], ['c', 'd']])}<sup>−1</sup> = <span>1/(ad − bc)</span>${mx([['d', '−b'], ['−c', 'a']])}</div><div class="calc">v · w = v₁w₁ + v₂w₂ + v₃w₃ = |v||w| cos θ &nbsp;&nbsp; v × w = (v₂w₃ − v₃w₂, v₃w₁ − v₁w₃, v₁w₂ − v₂w₁)</div><div class="calc">Av = λv ⇔ det(A − λI) = 0 &nbsp;&nbsp; λ = m ± √(m² − p), m = (a + d)/2, p = ad − bc</div><div class="calc">her → ours: A = [b₁ b₂] &nbsp; ours → hers: A⁻¹ &nbsp; M in her language: A⁻¹MA &nbsp; Cramer: xᵢ = det(Aᵢ)/det(A)</div>` });
  w.append(core);
  const g = h('div', { class: 'sheet' });
  CH.forEach(c => g.append(h('div', { class: 'card', html: `<h3><span>${String(c.n).padStart(2, '0')}</span><a href="#c${c.n}">${esc(c.short)}</a></h3><ul>${c.keys.map(k => `<li>${k}</li>`).join('')}</ul>` })));
  w.append(g);
}

/* ---------- router ---------- */
function route() {
  Live.clear();
  const hsh = (location.hash || '#home').slice(1); const main = UI.main; main.innerHTML = ''; main.className = '';
  let active = 'home';
  const m = /^c(\d+)$/.exec(hsh);
  if (m && CH[+m[1] - 1]) { active = hsh; pageChapter(main, CH[+m[1] - 1]); document.title = `${CH[+m[1] - 1].short} · Linear Algebra Studio`; }
  else if (hsh === 'lab') { active = 'lab'; pageLab(main); }
  else if (hsh === 'review') { active = 'review'; pageReview(main); }
  else if (hsh === 'sheet') { active = 'sheet'; pageSheet(main); }
  else { pageHome(main); document.title = 'Linear Algebra Studio'; }
  if (!m) document.title = 'Linear Algebra Studio';
  main.append(h('footer', { class: 'band credit', html: `<div class="wrap"><p><b>All credit for the material goes to Grant Sanderson / <a href="https://www.3blue1brown.com/topics/linear-algebra" target="_blank" rel="noopener">3Blue1Brown</a>.</b> The videos, the order of ideas, the examples and the way of seeing linear algebra in this studio come from his series <a href="https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab" target="_blank" rel="noopener"><i>Essence of Linear Algebra</i></a>. Please watch it there, and consider <a href="https://www.patreon.com/3blue1brown" target="_blank" rel="noopener">supporting him</a>.</p><p>This is an unofficial, fan-made study companion and is not affiliated with or endorsed by 3Blue1Brown. Summaries, labs and practice problems are original; timestamps link to the official videos.</p></div>` }));
  renderRail(active); window.scrollTo(0, 0);
}
UI = chrome(); window.addEventListener('hashchange', route); route();
