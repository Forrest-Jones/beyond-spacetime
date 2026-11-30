/* Beyond Space-Time — plain JS, no dependencies. (c) Forrest Jones, MIT */
(() => {
'use strict';
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const fmt = (x, d = 4) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d - 1) : x.toFixed(d);

/* ---------- starfield ---------- */
const sc = $('#stars'), sx = sc.getContext('2d');
let stars = [];
function sizeStars() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  sc.width = innerWidth * dpr; sc.height = innerHeight * dpr;
  sx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const N = Math.round(innerWidth * innerHeight / 5000);
  stars = Array.from({ length: N }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.3 + .2, p: Math.random() * 6.28 }));
}
function drawStars(t) {
  sx.clearRect(0, 0, innerWidth, innerHeight);
  for (const s of stars) {
    const a = reduce ? .7 : .45 + .45 * Math.sin(t / 1400 + s.p);
    sx.globalAlpha = a; sx.fillStyle = '#cfd8ff';
    sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 6.283); sx.fill();
  }
  sx.globalAlpha = 1;
}
sizeStars(); addEventListener('resize', sizeStars);

/* ---------- rotating cyclic polytope (hero) ---------- */
const pc = $('#polytope'), px = pc.getContext('2d');
const NV = 9;
const verts = Array.from({ length: NV }, (_, i) => {
  const t = -1 + 2 * i / (NV - 1);
  return [t * 1.1, (t * t - .42) * 2.3, t * t * t * 1.9];
});
{ // affine maps preserve a cyclic polytope's combinatorics, so normalize each axis for a rounder jewel
  for (let k = 0; k < 3; k++) { const a = verts.map(v => v[k]), lo = Math.min(...a), hi = Math.max(...a); verts.forEach(v => { v[k] = (v[k] - (lo + hi) / 2) / ((hi - lo) / 2); }); }
  const R = Math.max(...verts.map(v => Math.hypot(...v))); verts.forEach(v => { for (let k = 0; k < 3; k++) v[k] /= R; }); }
const faces = [];
for (let i = 1; i < NV - 1; i++) faces.push([0, i, i + 1]);
for (let i = 0; i < NV - 2; i++) faces.push([i, i + 1, NV - 1]);
const edges = new Set();
faces.forEach(f => [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => { const u = Math.min(f[a], f[b]), v = Math.max(f[a], f[b]); edges.add(u + '-' + v); }));
function drawPolytope(t) {
  const W = pc.width, H = pc.height, s = W * .44;
  const ay = t / 4000, ax = .5 + .25 * Math.sin(t / 5200);
  const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sxx = Math.sin(ax);
  const P = verts.map(([x, y, z]) => {
    let X = x * cy + z * sy, Z = -x * sy + z * cy;
    let Y = y * cx - Z * sxx; Z = y * sxx + Z * cx;
    const k = 3.2 / (3.2 + Z);
    return [W / 2 + X * s * k, H / 2 + Y * s * k, Z];
  });
  px.clearRect(0, 0, W, H);
  const order = faces.map((f, i) => [i, (P[f[0]][2] + P[f[1]][2] + P[f[2]][2]) / 3]).sort((a, b) => b[1] - a[1]);
  for (const [i, z] of order) {
    const f = faces[i];
    const hue = 190 + 110 * (i / faces.length);
    px.beginPath(); px.moveTo(P[f[0]][0], P[f[0]][1]); px.lineTo(P[f[1]][0], P[f[1]][1]); px.lineTo(P[f[2]][0], P[f[2]][1]); px.closePath();
    px.fillStyle = `hsla(${hue},90%,${55 - z * 12}%,.16)`; px.fill();
  }
  px.lineWidth = 1.6; px.strokeStyle = 'rgba(160,220,255,.75)'; px.shadowColor = '#00e5ff'; px.shadowBlur = 10;
  edges.forEach(e => { const [a, b] = e.split('-').map(Number); px.beginPath(); px.moveTo(P[a][0], P[a][1]); px.lineTo(P[b][0], P[b][1]); px.stroke(); });
  px.shadowBlur = 16;
  P.forEach(([x, y, z]) => { px.fillStyle = '#ffd166'; px.beginPath(); px.arc(x, y, 4.5 - z, 0, 6.283); px.fill(); });
  px.shadowBlur = 0;
}

/* ---------- story ---------- */
const STEPS = [
  { t: 'Particles collide', d: 'At colliders like the LHC, the basic question is: if particles smash together, what are the odds of each outcome? Those odds come from a number called the <b>scattering amplitude</b>.', i: '<circle cx="30" cy="60" r="10" fill="#00e5ff"/><circle cx="90" cy="60" r="10" fill="#ff4fd8"/><path d="M42 60h14M64 60h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M60 20v14M60 86v14M32 32l10 10M88 88l-10-10M88 32l-10 10M32 88l10-10" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/>' },
  { t: 'Feynman’s pictures explode', d: 'Since the 1940s we compute amplitudes by drawing every possible <b>Feynman diagram</b>: particles moving and interacting in space-time. For 6 gluons that is 220 diagrams; for 10, over 10 million.', i: '<path d="M15 25l30 35-30 35M105 25l-30 35 30 35M45 60h30" stroke="#00e5ff" stroke-width="3" fill="none"/><path d="M45 60q15-20 30 0" stroke="#ff4fd8" stroke-width="3" fill="none" stroke-dasharray="4 4"/>' },
  { t: 'Then the answer was tiny', d: 'In 1985–86, Parke &amp; Taylor found that pages of diagram algebra collapsed into a <b>one-line formula</b>. Later, BCFW recursion (2005) built amplitudes from just a few pieces. Nature was hiding a simpler structure.', i: '<rect x="20" y="20" width="44" height="60" rx="4" fill="none" stroke="#a3a3cf" stroke-width="3"/><path d="M28 34h28M28 46h28M28 58h20" stroke="#a3a3cf" stroke-width="3"/><path d="M70 60h12l-5-5M82 60l-5 5" stroke="#ffd166" stroke-width="3" fill="none"/><path d="M88 60h20" stroke="#00e5ff" stroke-width="5" stroke-linecap="round"/>' },
  { t: 'One shape: the amplituhedron', d: 'In 2013, Arkani-Hamed &amp; Trnka showed those pieces tile a single geometric object built from <b>positivity</b>. Its canonical “volume” form <i>is</i> the amplitude, for an idealized theory (planar N=4 super Yang-Mills).', i: '<polygon points="60,12 104,40 92,96 28,96 16,40" fill="rgba(124,92,255,.25)" stroke="#00e5ff" stroke-width="3"/><path d="M60 12L28 96M60 12l32 84M16 40l76 56" stroke="#ff4fd8" stroke-width="1.5" opacity=".7"/>' },
  { t: 'Where did space-time go?', d: 'In this picture, locality and unitarity, the rules we usually get from space-time, <b>emerge</b> from the geometry. That is why some physicists say “space-time is doomed”: it may be derived, not fundamental. Whether that extends to our real universe is open.', i: '<circle cx="60" cy="60" r="40" fill="none" stroke="#a3a3cf" stroke-width="2" stroke-dasharray="3 6"/><circle cx="60" cy="60" r="22" fill="none" stroke="#00e5ff" stroke-width="3"/><circle cx="60" cy="60" r="6" fill="#ffd166"/>' }
];
let step = 0;
const stepsEl = $('#storyBox .steps');
STEPS.forEach((s, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'tab' + i;
  b.innerHTML = `<b>Step ${i + 1}</b>${s.t}`;
  b.addEventListener('click', () => showStep(i));
  stepsEl.appendChild(b);
});
function showStep(i) {
  step = Math.max(0, Math.min(STEPS.length - 1, i));
  const s = STEPS[step];
  $('#stepCard').innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true">${s.i}</svg><div><h3>${s.t}</h3><p>${s.d}</p></div>`;
  $('#stepCard').setAttribute('aria-labelledby', 'tab' + step);
  [...stepsEl.children].forEach((b, k) => { b.setAttribute('aria-selected', k === step); b.tabIndex = k === step ? 0 : -1; });
  $('#stepCount').textContent = `${step + 1} / ${STEPS.length}`;
  $('#prevStep').disabled = step === 0;
  $('#nextStep').textContent = step === STEPS.length - 1 ? 'Try it yourself →' : 'Next →';
}
$('#prevStep').onclick = () => showStep(step - 1);
$('#nextStep').onclick = () => step === STEPS.length - 1 ? $('#explore').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }) : showStep(step + 1);
stepsEl.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { showStep(step + (e.key === 'ArrowRight' ? 1 : -1)); stepsEl.children[step].focus(); e.preventDefault(); }
});
showStep(0);

/* ---------- positive geometry explorer ---------- */
const gc = $('#geo'), g = gc.getContext('2d');
const GW = gc.width, GH = gc.height, U = 100; // 100 px = 1 unit
let pts = [], base = [], Y = { x: GW * .82, y: GH * .18 }, drag = null, sel = -1, cursor = { x: GW / 2 + 13, y: GH / 2 + 7 }, wiggle = false;
const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
const H = p => [1, (p.x - GW / 2) / U, (GH / 2 - p.y) / U]; // y up, CCW positive
const triArea = (a, b, c) => det(H(a), H(b), H(c)) / 2;
const triOmega = (y, a, b, c) => { const A = H(a), B = H(b), C = H(c); return det(A, B, C) ** 2 / (det(y, A, B) * det(y, B, C) * det(y, C, A)); };

function regular(n) {
  pts = Array.from({ length: n }, (_, i) => { const t = Math.PI / 2 + 2 * Math.PI * i / n; return { x: GW / 2 + Math.cos(t) * 190, y: GH / 2 - Math.sin(t) * 190 }; });
  base = pts.map(p => ({ ...p }));
}
function randomConvex(n) {
  const a = Array.from({ length: n }, () => Math.random() * 2 * Math.PI).sort((p, q) => p - q);
  const rx = 150 + Math.random() * 120, ry = 130 + Math.random() * 80, rot = Math.random() * 6.28;
  pts = a.map(t => { const x = Math.cos(t) * rx, y = Math.sin(t) * ry; return { x: GW / 2 + x * Math.cos(rot) - y * Math.sin(rot), y: GH / 2 - (x * Math.sin(rot) + y * Math.cos(rot)) }; });
  base = pts.map(p => ({ ...p }));
}
function positivity() {
  const n = pts.length, Z = pts.map(H); let ok = 0, tot = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { tot++; if (det(Z[i], Z[j], Z[k]) > 0) ok++; }
  return { ok, tot };
}
function triangles() {
  const n = pts.length, mode = document.querySelector('input[name=tri]:checked').value;
  const out = [];
  if (mode === 'fan') {
    const k = +$('#fanK').value % n;
    for (let j = 1; j < n - 1; j++) out.push([pts[k], pts[(k + j) % n], pts[(k + j + 1) % n]]);
  } else {
    for (let i = 0; i < n; i++) out.push([Y, pts[i], pts[(i + 1) % n]]);
  }
  return { mode, out };
}
function omegaAll(yH) {
  const n = pts.length, vals = [];
  for (let k = 0; k < n; k++) { let s = 0; for (let j = 1; j < n - 1; j++) s += triOmega(yH, pts[k], pts[(k + j) % n], pts[(k + j + 1) % n]); vals.push(s); }
  let s = 0; for (let i = 0; i < n; i++) s += triOmega(yH, Y, pts[i], pts[(i + 1) % n]); vals.push(s);
  return vals;
}
function drawGeo() {
  g.clearRect(0, 0, GW, GH);
  // grid
  g.strokeStyle = 'rgba(140,140,255,.07)'; g.lineWidth = 1;
  for (let x = GW / 2 % 50; x < GW; x += 50) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, GH); g.stroke(); }
  for (let y = GH / 2 % 50; y < GH; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(GW, y); g.stroke(); }
  const { mode, out } = triangles();
  const pos = positivity();
  // polygon glow
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath();
  const grd = g.createLinearGradient(0, 0, GW, GH); grd.addColorStop(0, 'rgba(0,229,255,.10)'); grd.addColorStop(1, 'rgba(180,76,255,.14)');
  g.fillStyle = grd; g.fill();
  // triangles
  const areas = out.map(t => triArea(...t));
  out.forEach((t, i) => {
    const neg = areas[i] < 0;
    g.beginPath(); g.moveTo(t[0].x, t[0].y); g.lineTo(t[1].x, t[1].y); g.lineTo(t[2].x, t[2].y); g.closePath();
    g.fillStyle = neg ? 'rgba(255,79,216,.20)' : `hsla(${185 + i * 22},90%,60%,.16)`; g.fill();
    g.setLineDash(mode === 'ext' ? [6, 6] : [4, 5]); g.strokeStyle = neg ? 'rgba(255,79,216,.7)' : 'rgba(0,229,255,.45)'; g.lineWidth = 1.3; g.stroke(); g.setLineDash([]);
    const cx = (t[0].x + t[1].x + t[2].x) / 3, cy = (t[0].y + t[1].y + t[2].y) / 3;
    g.fillStyle = neg ? '#ffc4f3' : '#bff6ff'; g.font = '600 13px system-ui'; g.textAlign = 'center'; g.fillText((neg ? '−' : '+') + Math.abs(areas[i]).toFixed(2), cx, cy + 4);
  });
  // boundary
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath();
  g.strokeStyle = pos.ok === pos.tot ? '#00e5ff' : '#ff6b6b'; g.lineWidth = 3; g.shadowColor = g.strokeStyle; g.shadowBlur = 14; g.stroke(); g.shadowBlur = 0;
  // points
  pts.forEach((p, i) => {
    g.beginPath(); g.arc(p.x, p.y, i === sel ? 11 : 9, 0, 6.283); g.fillStyle = '#ffd166'; g.shadowColor = '#ffd166'; g.shadowBlur = 12; g.fill(); g.shadowBlur = 0;
    if (i === sel) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
    g.fillStyle = '#1a1033'; g.font = '800 11px system-ui'; g.textAlign = 'center'; g.fillText(i + 1, p.x, p.y + 4);
  });
  if (mode === 'ext') {
    g.beginPath(); g.arc(Y.x, Y.y, 10, 0, 6.283); g.fillStyle = '#ff4fd8'; g.shadowColor = '#ff4fd8'; g.shadowBlur = 16; g.fill(); g.shadowBlur = 0;
    if (sel === pts.length) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
    g.fillStyle = '#fff'; g.font = '800 12px system-ui'; g.fillText('Y', Y.x, Y.y + 4);
  }
  if (cursor) { g.beginPath(); g.arc(cursor.x, cursor.y, 5, 0, 6.283); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); }
  // readouts
  const sum = areas.reduce((a, b) => a + b, 0);
  let area = 0; for (let i = 0; i < pts.length; i++) area += triArea({ x: GW / 2, y: GH / 2 }, pts[i], pts[(i + 1) % pts.length]);
  const po = $('#posOut'); po.textContent = pos.ok === pos.tot ? `✓ all ${pos.tot} brackets > 0` : `✗ ${pos.tot - pos.ok} of ${pos.tot} negative`; po.className = pos.ok === pos.tot ? 'good' : 'badc';
  $('#triOut').textContent = `${out.length} (${areas.filter(a => a < 0).length} negative)`;
  $('#sumOut').textContent = sum.toFixed(6);
  $('#areaOut').textContent = area.toFixed(6);
  $('#termsOut').innerHTML = areas.map(a => `<span class="${a < 0 ? 'neg' : ''}">${a < 0 ? '−' : '+'}${Math.abs(a).toFixed(3)}</span>`).join('');
  if (cursor) {
    const vals = omegaAll(H(cursor)); const ref = vals[0];
    const dev = Math.max(...vals.map(v => Math.abs(v - ref))) / (Math.abs(ref) || 1);
    $('#omegaOut').textContent = isFinite(ref) ? fmt(ref) : 'pole (on an edge)';
    const ag = $('#omegaAgree'); ag.textContent = isFinite(ref) && dev < 1e-6 ? `✓ all ${vals.length} agree` : (isFinite(ref) ? `Δ ${dev.toExponential(1)}` : '—'); ag.className = dev < 1e-6 ? 'good' : '';
  }
}
function toCanvas(e) { const r = gc.getBoundingClientRect(); return { x: (e.clientX - r.left) * GW / r.width, y: (e.clientY - r.top) * GH / r.height }; }
function hit(p) {
  const all = [...pts]; if (triangles().mode === 'ext') all.push(Y);
  let best = -1, bd = 26 * 26;
  all.forEach((q, i) => { const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
}
const clampP = p => ({ x: Math.max(10, Math.min(GW - 10, p.x)), y: Math.max(10, Math.min(GH - 10, p.y)) });
gc.addEventListener('pointerdown', e => { const p = toCanvas(e); const h = hit(p); if (h >= 0) { drag = h; sel = h; gc.setPointerCapture(e.pointerId); $('#hint').style.opacity = 0; } cursor = p; drawGeo(); });
gc.addEventListener('pointermove', e => {
  const p = clampP(toCanvas(e)); cursor = p;
  if (drag !== null) { if (drag === pts.length) Object.assign(Y, p); else { Object.assign(pts[drag], p); base[drag] = { ...p }; } }
  drawGeo();
});
gc.addEventListener('pointerup', () => { drag = null; });

gc.addEventListener('keydown', e => {
  const total = pts.length + (triangles().mode === 'ext' ? 1 : 0);
  if (e.key === 'n' || e.key === 'N') { sel = (sel + 1) % total; e.preventDefault(); }
  const step = e.shiftKey ? 20 : 6, dx = { ArrowLeft: -step, ArrowRight: step }[e.key] || 0, dy = { ArrowUp: -step, ArrowDown: step }[e.key] || 0;
  if ((dx || dy) && sel >= 0) {
    const t = sel === pts.length ? Y : pts[sel]; Object.assign(t, clampP({ x: t.x + dx, y: t.y + dy })); if (sel < pts.length) base[sel] = { ...t };
    cursor = { x: GW / 2 + 13, y: GH / 2 + 7 }; e.preventDefault();
  }
  drawGeo();
});
function setN(n) { regular(n); $('#nOut').textContent = n; $('#fanK').max = n - 1; if (+$('#fanK').value > n - 1) $('#fanK').value = 0; $('#fanKout').textContent = +$('#fanK').value + 1; sel = -1; drawGeo(); }
$('#nPts').addEventListener('input', e => setN(+e.target.value));
$('#fanK').addEventListener('input', e => { $('#fanKout').textContent = +e.target.value + 1; drawGeo(); });
document.querySelectorAll('input[name=tri]').forEach(r => r.addEventListener('change', drawGeo));
$('#regular').onclick = () => { regular(pts.length); drawGeo(); };
$('#shuffle').onclick = () => { randomConvex(pts.length); drawGeo(); };
$('#animate').onclick = e => { wiggle = !wiggle; e.currentTarget.setAttribute('aria-pressed', wiggle); e.currentTarget.textContent = wiggle ? '❚❚ Pause' : '▶ Wiggle'; };
setN(6);

/* ---------- Feynman vs geometry ---------- */
const FD = { 4: 4, 5: 25, 6: 220, 7: 2485, 8: 34300, 9: 559405, 10: 10525900 };
const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const bc = $('#bars'), bx = bc.getContext('2d');
let barNow = [0, 0, 0], barTarget = [0, 0, 0];
function setG(n) {
  $('#gNout').textContent = n;
  const fd = FD[n], b = n >= 6 ? C(n - 3, 2) : 1;
  $('#fd').textContent = fd.toLocaleString('en-US');
  $('#bcfw').textContent = b;
  $('#bcfw').previousElementSibling.textContent = n >= 6 ? 'BCFW terms (NMHV)' : 'BCFW terms (MHV)';
  barTarget = [Math.log10(fd), Math.log10(b), 0];
  if (reduce) barNow = barTarget.slice();
}
function drawBars() {
  const W = bc.width, Hh = bc.height, L = 190, R = W - 30, max = 7.2;
  bx.clearRect(0, 0, W, Hh);
  bx.font = '12px system-ui'; bx.fillStyle = '#a3a3cf'; bx.textAlign = 'center';
  for (let e = 0; e <= 7; e++) { const x = L + (R - L) * e / max; bx.strokeStyle = 'rgba(140,140,255,.12)'; bx.beginPath(); bx.moveTo(x, 20); bx.lineTo(x, Hh - 30); bx.stroke(); bx.fillText(e === 0 ? '1' : '10' + '⁰¹²³⁴⁵⁶⁷'[e], x, Hh - 10); }
  const labels = ['Feynman diagrams', 'BCFW terms', 'Amplituhedron'], cols = [['#ff4fd8', '#b44cff'], ['#ffd166', '#ff9f43'], ['#00e5ff', '#7c5cff']];
  for (let i = 0; i < 3; i++) {
    const y = 34 + i * 76, w = Math.max(10, (R - L) * barNow[i] / max);
    bx.textAlign = 'right'; bx.fillStyle = '#e9e9ff'; bx.font = '600 15px system-ui'; bx.fillText(labels[i], L - 14, y + 26);
    const gr = bx.createLinearGradient(L, 0, L + w, 0); gr.addColorStop(0, cols[i][0]); gr.addColorStop(1, cols[i][1]);
    bx.fillStyle = gr; bx.beginPath(); bx.roundRect ? bx.roundRect(L, y, w, 40, 10) : bx.rect(L, y, w, 40); bx.fill();
  }
  bx.textAlign = 'left'; bx.fillStyle = '#a3a3cf'; bx.font = '12px system-ui'; bx.fillText('log scale', L, 14);
}
$('#gN').addEventListener('input', e => setG(+e.target.value));
setG(6);

/* ---------- glossary ---------- */
const GLOSS = [
  ['Scattering amplitude', 'A complex number whose squared size gives the probability of a particular outcome when particles collide.'],
  ['Feynman diagram', 'A picture of one way particles can interact through space-time. The amplitude is the sum over all diagrams.'],
  ['Gluon', 'The force carrier of the strong nuclear force, which binds quarks inside protons.'],
  ['N=4 super Yang-Mills', 'An idealized, highly symmetric cousin of the theory of gluons. The amplituhedron describes its planar limit.'],
  ['MHV / NMHV', '“Maximally helicity violating”: the simplest class of gluon amplitudes (Parke-Taylor’s one-liner). NMHV is the next level of complexity.'],
  ['BCFW recursion', 'A 2005 method (Britto, Cachazo, Feng, Witten) that builds big amplitudes from smaller ones. Its terms tile the amplituhedron.'],
  ['Spurious pole', 'A singularity that appears in individual BCFW terms but cancels in the sum, like the internal edges of a triangulation.'],
  ['Positive Grassmannian', 'The space of k-planes in n dimensions whose ordered minors (determinants) are all positive. The amplituhedron is its image.'],
  ['Amplituhedron', 'The geometric object (Arkani-Hamed & Trnka, 2013) whose canonical form equals the amplitude in planar N=4 SYM.'],
  ['Positive geometry', 'A region with a unique “canonical form” that has simple poles exactly on its boundaries. Polygons are the simplest example.'],
  ['Canonical form', 'The special function attached to a positive geometry. For the amplituhedron it is the amplitude itself.'],
  ['Cyclic polytope', 'The convex hull of points on the moment curve (t, t², t³, …). For k=1 the amplituhedron is exactly a cyclic polytope.'],
  ['Locality & unitarity', 'Interactions happen at points in space-time; probabilities add to 1. In the amplituhedron both emerge from positivity.'],
  ['Fitness-Beats-Truth', 'Hoffman and colleagues’ evolutionary game-theory result that perception tuned for fitness outcompetes perception tuned for truth. An interpretation, debated.']
];
function renderGloss(q = '') {
  q = q.toLowerCase();
  $('#glist').innerHTML = GLOSS.filter(([t, d]) => (t + d).toLowerCase().includes(q)).map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('') || '<p class="muted">No matching terms.</p>';
}
$('#gq').addEventListener('input', e => renderGloss(e.target.value));
renderGloss();

/* ---------- main loop ---------- */
let visible = true;
document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
function loop(t) {
  if (visible) {
    drawStars(t);
    drawPolytope(reduce ? 9000 : t);
    for (let i = 0; i < 3; i++) barNow[i] += (barTarget[i] - barNow[i]) * .12;
    drawBars();
    if (wiggle && drag === null) {
      pts.forEach((p, i) => { p.x = base[i].x + Math.sin(t / 700 + i * 1.7) * 18; p.y = base[i].y + Math.cos(t / 900 + i * 2.3) * 18; });
      Y.x = GW * .82 + Math.sin(t / 1100) * 60; Y.y = GH * .2 + Math.cos(t / 1300) * 40;
      if (!cursor) cursor = { x: GW / 2 + 13, y: GH / 2 + 7 };
      drawGeo();
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();
