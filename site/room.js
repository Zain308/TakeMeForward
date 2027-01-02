/* The room: the 3D front door of the site.
   A lived-in developer bedroom: wood floor, a desk setup with a monitor that types your real next problem,
   a laptop, a lamp and an LED glow, a bookshelf, a cork board, a training mat, a bed with fairy lights.
   The window shows a city that follows the real clock (night, dawn, day, dusk), and its light falls
   through the window onto the floor. The character wakes at your wake time, follows the day's plan and
   walks where you click. The PC flies you into the problem workspace; the shelf, board and mat open
   their pages until they get their own 3D views. */
window.Room = function (A) {
let T3, R, scene, cam, root, cur, fx, me, parts, raf = 0, last = 0, clockT = 0, on = false, built = false, busy = false;
const phone = () => matchMedia('(max-width: 760px)').matches, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
// ---------- places ----------
const HUB = [0.4, 0.4];
const ST = {
  pc:{name:'PC', what:'Problems', at:[-0.6, -1.9], face:Math.PI, pose:'sit', tag:[-0.6, 1.9, -3.1], go:() => fly()},
  shelf:{name:'Bookshelf', what:'Learn', at:[-2.75, -0.6], face:-Math.PI / 2, pose:'read', tag:[-3.75, 2.55, -0.6], go:() => { location.hash = 'learn' }},
  board:{name:'Board', what:'GSoC', at:[-2.8, 1.5], face:-Math.PI / 2, pose:'point', tag:[-3.95, 2.35, 1.5], go:() => { location.hash = 'gsoc' }},
  mat:{name:'Mat', what:'Body', at:[1.8, 1.3], face:0.5, pose:'train', tag:[1.8, 0.55, 1.3], go:() => { location.hash = 'body' }},
  bed:{name:'Bed', what:'Sleep', at:[1.85, -1.75], face:Math.PI / 2, pose:'stand', tag:[3.15, 1.35, -2.6], go:null}};
// which place each kind of block belongs to
const where = b => !b ? 'pc' : /english/i.test(b.t) ? 'shelf' : b.k === 'sleep' ? 'bed' : b.k === 'body' ? 'mat' : ['study', 'dc', 'dev', 'gsoc', 'exam', 'work'].includes(b.k) ? 'pc' : 'free';
// ---------- building blocks ----------
let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const lin = c => new T3.Color(c).convertSRGBToLinear();
function M(c, o = {}) { const m = new T3.MeshStandardMaterial({roughness:.78, metalness:0, envMapIntensity:.55, ...o}); m.color = lin(c); if (o.emissive) m.emissive = lin(o.emissive); return m }
const GC = {};
const bx = (w, h, d) => GC['b' + [w, h, d]] ||= new T3.BoxGeometry(w, h, d);
// a box with rounded edges; flat = the big face is on top (so a texture lies on it in metres)
function rg(w, h, d, r, flat) { const k = 'r' + [w, h, d, r, !!flat]; if (GC[k]) return GC[k]; const W = flat ? w : w, H = flat ? d : h, D = flat ? h : d;
  r = Math.max(.002, Math.min(r, W / 2 - .001, H / 2 - .001, D / 2 - .001)); const e = 1e-5, rr = r - e, s = new T3.Shape();
  s.absarc(e, e, e, -Math.PI / 2, -Math.PI, true); s.absarc(e, H - rr * 2, e, Math.PI, Math.PI / 2, true); s.absarc(W - rr * 2, H - rr * 2, e, Math.PI / 2, 0, true); s.absarc(W - rr * 2, e, e, 0, -Math.PI / 2, true);
  const g = new T3.ExtrudeGeometry(s, {depth:D - r * 2, bevelEnabled:true, bevelSegments:3, steps:1, bevelSize:rr, bevelThickness:r, curveSegments:3}); g.center(); if (flat) g.rotateX(-Math.PI / 2); return GC[k] = g }
const mk = (geo, m) => { const o = new T3.Mesh(geo, typeof m === 'string' ? M(m) : m); o.castShadow = o.receiveShadow = true; cur.add(o); return o };
function B(w, h, d, m, x, y, z, r = 0, flat) { const o = mk(r ? rg(w, h, d, r, flat) : bx(w, h, d), m); o.position.set(x, y, z); return o }
function C(rt, rb, h, m, x, y, z, n = 18, open) { const o = mk(new T3.CylinderGeometry(rt, rb, h, n, 1, !!open), m); o.position.set(x, y, z); return o }
function S(r, m, x, y, z, n = 14) { const o = mk(new T3.SphereGeometry(r, n, Math.max(6, n * .7 | 0)), m); o.position.set(x, y, z); return o }
function pl(w, h, m, x, y, z, ry = 0, rx = 0) { const o = new T3.Mesh(new T3.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; cur.add(o); return o }
const G = {};
function grp(k) { const g = new T3.Group(); g.userData.st = k; root.add(g); G[k] = g; cur = g; return g }
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]) } t.userData = {c, draw}; return t }
const redraw = t => { const c = t.userData.c; t.userData.draw(c.getContext('2d'), c.width, c.height); t.needsUpdate = true };
const basic = (map, o = {}) => new T3.MeshBasicMaterial({map, toneMapped:false, ...o});
// ---------- time of day ----------
const hour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 };
const mix = (a, b, f) => '#' + new T3.Color(a).lerp(new T3.Color(b), f).getHexString();
function phase() { const h = hour(); let d = 0, warm = 0;
  if (h >= 4.5 && h < 6.5) { d = (h - 4.5) / 2; warm = 1 - Math.abs(d - .6) * 1.4 } else if (h >= 6.5 && h < 17) d = 1; else if (h >= 17 && h < 20) { d = 1 - (h - 17) / 3; warm = 1 - Math.abs(d - .55) * 1.6 }
  warm = Math.max(0, Math.min(1, warm));
  const top = warm > .2 ? mix('#1c2a66', '#3c3f8f', d) : mix('#050a1e', '#3f86e0', d), low = warm > .2 ? mix('#c06a78', '#ffa46e', warm) : mix('#17244f', '#cfe5ff', d);
  return {d, warm, top, low, city:1 - d * .9, sunCol:d < .15 ? '#86a6ff' : warm > .3 ? '#ffb07a' : '#fff0d8', sunI:d < .15 ? .38 : .45 + d * 2.1, hemi:.1 + d * .75, amb:.03 + d * .2, lamp:1.7 - d * 1.35, mon:1 - d * .5, led:1.1 - d * .7, bedL:(1 - d) * .8, fairy:.25 + (1 - d) * .9, exp:1.05 + (1 - d) * .1, env:.3 + d * .7} }
let PH = null;
// ---------- pictures drawn on canvases ----------
function drawFloor(g, w, h) { sd = 5; g.fillStyle = '#4a3222'; g.fillRect(0, 0, w, h); const rows = 16, ph = h / rows;
  for (let r = 0; r < rows; r++) { let x = -rnd() * 300; const y = r * ph;
    while (x < w) { const pw = 240 + rnd() * 300; g.fillStyle = `hsl(${25 + rnd() * 4},${34 + rnd() * 8}%,${23 + rnd() * 5}%)`; g.fillRect(x, y, pw, ph);
      for (let i = 0; i < 7; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '35,18,8' : '255,215,170'},${.05 + rnd() * .09})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const yy = y + 4 + rnd() * (ph - 8); g.moveTo(x, yy); g.bezierCurveTo(x + pw * .3, yy + (rnd() - .5) * 7, x + pw * .7, yy + (rnd() - .5) * 7, x + pw, yy + (rnd() - .5) * 5); g.stroke() }
      if (rnd() < .3) { g.fillStyle = 'rgba(40,20,8,.25)'; g.beginPath(); g.ellipse(x + rnd() * pw, y + ph / 2, 9, 4, 0, 0, 7); g.fill() }
      g.fillStyle = 'rgba(18,9,4,.6)'; g.fillRect(x, y, 3, ph); x += pw }
    g.fillStyle = 'rgba(18,9,4,.65)'; g.fillRect(0, y, w, 2.5) } }
function drawPaint(base) { return (g, w, h) => { sd = 9; g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.04)'; g.fillRect(rnd() * w, rnd() * h, 2, 2) } } }
function drawWood(base, lines = 26) { return (g, w, h) => { sd = 3; g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < lines; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '30,15,5' : '255,225,190'},${.06 + rnd() * .1})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x / 90 + i) * 6 + (rnd() - .5) * 3); g.stroke() } } }
function drawRug(g, w, h) { const c = w / 2; g.clearRect(0, 0, w, h); g.fillStyle = '#22325e'; g.beginPath(); g.arc(c, c, c - 2, 0, 7); g.fill();
  const ring = (r, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke() };
  ring(c - 18, 10, '#d9cdb5'); ring(c - 34, 3, '#d9cdb5'); ring(c * .55, 6, '#e0a95a'); ring(c * .3, 3, '#d9cdb5');
  g.fillStyle = '#d9cdb5'; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = c * .76; g.save(); g.translate(c + Math.cos(a) * r, c + Math.sin(a) * r); g.rotate(a); g.fillRect(-10, -10, 20, 20); g.restore() }
  g.fillStyle = '#3f6fbf'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? c * .18 : c * .27; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r) } g.fill();
  sd = 4; for (let i = 0; i < 9000; i++) { const a = rnd() * 7, r = rnd() * (c - 4); g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(c + Math.cos(a) * r, c + Math.sin(a) * r, 2, 2) } }
function drawDuvet(g, w, h) { g.fillStyle = '#3c5c9e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 3; for (let x = -h; x < w; x += 42) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke() } sd = 8; for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(rnd() * w, rnd() * h, 2, 2) } }
function drawCork(g, w, h) { sd = 6; g.fillStyle = '#a57d54'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(70,40,15,.35)' : 'rgba(255,220,170,.25)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 2) } }
function drawPoster(g, w, h) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1a3d'); gr.addColorStop(1, '#22488a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; sd = 2; for (let i = 0; i < 40; i++) { g.globalAlpha = .3 + rnd() * .6; g.fillRect(rnd() * w, rnd() * h * .45, 2, 2) } g.globalAlpha = 1;
  g.fillStyle = '#2d5aa8'; g.beginPath(); g.moveTo(0, h * .78); g.lineTo(w * .3, h * .5); g.lineTo(w * .5, h * .62); g.lineTo(w * .72, h * .3); g.lineTo(w, h * .62); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#e8eefc'; g.beginPath(); g.moveTo(w * .64, h * .38); g.lineTo(w * .72, h * .3); g.lineTo(w * .8, h * .38); g.lineTo(w * .74, h * .36); g.lineTo(w * .7, h * .39); g.fill();
  g.strokeStyle = '#ffc857'; g.lineWidth = 4; g.setLineDash([8, 9]); g.beginPath(); g.moveTo(w * .12, h * .92); g.lineTo(w * .42, h * .78); g.lineTo(w * .3, h * .66); g.lineTo(w * .56, h * .56); g.lineTo(w * .5, h * .46); g.lineTo(w * .72, h * .31); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#ffc857'; g.fillRect(w * .72, h * .2, 3, h * .11); g.beginPath(); g.moveTo(w * .72 + 3, h * .2); g.lineTo(w * .84, h * .225); g.lineTo(w * .72 + 3, h * .25); g.fill();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = `800 ${w * .095}px Sora, Inter, sans-serif`; g.fillText('TAKE ME', w / 2, h * .12); g.fillText('FORWARD', w / 2, h * .21);
  g.font = `500 ${w * .045}px Inter, sans-serif`; g.fillStyle = '#cfe0ff'; g.fillText('one step every day', w / 2, h * .97) }
const note = (word, col) => (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 0, w, 10); g.fillStyle = '#1d2540'; g.font = `700 ${h * .2}px Inter, sans-serif`; g.fillText(word, 10, h * .36); g.fillStyle = 'rgba(29,37,64,.35)'; for (let i = 0; i < 3; i++) g.fillRect(10, h * (.52 + i * .15), w * (.75 - i * .15), 4) };
function drawSky(g, w, h) { const p = PH, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, p.top); gr.addColorStop(1, p.low); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (p.d < .6) { sd = 1; g.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { g.globalAlpha = (1 - p.d / .6) * (.25 + rnd() * .7); g.fillRect(rnd() * w, rnd() * h * .6, 1.5, 1.5) } g.globalAlpha = 1 }
  if (p.d < .35) { const x = w * .7, y = h * .22, gl = g.createRadialGradient(x, y, 0, x, y, 70); gl.addColorStop(0, 'rgba(220,230,255,.45)'); gl.addColorStop(1, 'rgba(220,230,255,0)'); g.fillStyle = gl; g.fillRect(x - 70, y - 70, 140, 140); g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.fillStyle = p.top; g.beginPath(); g.arc(x + 7, y - 5, 15, 0, 7); g.fill() }
  if (p.d > .5) { g.fillStyle = 'rgba(255,255,255,.75)'; [[.2, .2, 1], [.55, .12, .8], [.8, .3, .7]].forEach(([x, y, s]) => { for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(w * x + (i - 2) * 22 * s, h * y + Math.abs(i - 2) * 5, 26 * s, 14 * s, 0, 0, 7); g.fill() } }) }
  if (p.warm > .2) { const gl = g.createRadialGradient(w * .35, h * .95, 0, w * .35, h * .95, w * .5); gl.addColorStop(0, `rgba(255,190,120,${p.warm * .7})`); gl.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h) } }
const drawCity = (far) => (g, w, h) => { const p = PH; g.clearRect(0, 0, w, h); sd = far ? 21 : 33; let x = -10;
  const body = far ? mix('#16234a', '#93a9cf', p.d) : mix('#0b1431', '#6a80ad', p.d);
  while (x < w) { const bw = (far ? 30 : 46) + rnd() * (far ? 40 : 70), bh = h * ((far ? .35 : .22) + rnd() * (far ? .45 : .4)), top = h - bh; g.fillStyle = body; g.fillRect(x, top, bw - (far ? 2 : 4), bh);
    if (rnd() < .3) g.fillRect(x + bw * .3, top - 14, bw * .35, 14); if (rnd() < .25) { g.fillRect(x + bw * .45, top - 34, 2, 34); if (p.city > .4) { g.fillStyle = '#ff5a5a'; g.fillRect(x + bw * .45 - 1, top - 36, 4, 4) } }
    const ww = far ? 3 : 5, wh = far ? 4 : 7, gx = far ? 7 : 11, gy = far ? 9 : 14;
    for (let yy = top + 8; yy < h - 6; yy += gy) for (let xx = x + 5; xx < x + bw - 10; xx += gx) { const lit = rnd(); if (lit < p.city * .55) { g.fillStyle = lit < .08 ? '#9fd4ff' : '#ffd58a'; g.globalAlpha = .55 + rnd() * .45 } else { g.fillStyle = p.d > .5 ? 'rgba(210,225,255,.5)' : 'rgba(0,0,0,.25)'; g.globalAlpha = 1 } g.fillRect(xx, yy, ww, wh) } g.globalAlpha = 1;
    x += bw } };
function drawClock(g, w, h) { g.fillStyle = '#05080f'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5b5b'; g.shadowColor = '#ff5b5b'; g.shadowBlur = 10; g.font = 'bold 46px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(A.wake(), w / 2, h / 2 + 2); g.shadowBlur = 0 }
function drawFace(g, w, h) { const c = w / 2; g.fillStyle = '#f1f3f8'; g.beginPath(); g.arc(c, c, c - 2, 0, 7); g.fill(); g.strokeStyle = '#1d2540';
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r1 = c - 12, r2 = i % 5 ? c - 20 : c - 32; g.lineWidth = i % 5 ? 2 : 6; g.beginPath(); g.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.lineTo(c + Math.sin(a) * r2, c - Math.cos(a) * r2); g.stroke() }
  g.fillStyle = '#1d2540'; g.font = '600 22px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('TMF', c, c + 46) }
function drawKeys(g, w, h) { g.fillStyle = '#10141f'; g.fillRect(0, 0, w, h); const cols = 15, rows = 5, kw = w / cols, kh = h / rows;
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { if (r === 4 && i > 3 && i < 11) { if (i === 4) { g.fillStyle = '#2a3247'; g.fillRect(i * kw + 2, r * kh + 2, kw * 7 - 4, kh - 4) } continue } g.fillStyle = (r + i) % 7 === 0 ? '#384364' : '#2a3247'; g.fillRect(i * kw + 2, r * kh + 2, kw - 4, kh - 4); g.fillStyle = 'rgba(140,110,255,.35)'; g.fillRect(i * kw + 2, r * kh + kh - 4, kw - 4, 2) } }
function drawNotes(g, w, h) { g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2a55'; g.fillRect(0, 0, w, 26); g.fillStyle = '#fff'; g.font = '600 14px Inter, sans-serif'; g.fillText('Study notes', 10, 18);
  g.fillStyle = '#1d2540'; g.font = '700 16px Inter, sans-serif'; g.fillText('Hashing', 12, 50); g.fillStyle = '#8c97b3'; for (let i = 0; i < 6; i++) g.fillRect(12, 62 + i * 14, w * (.8 - (i % 3) * .15), 5);
  g.fillStyle = '#e6ecfa'; g.fillRect(12, 150, w - 24, 60); g.fillStyle = '#3f6fbf'; for (let i = 0; i < 7; i++) { const bh = 10 + (i * 37 % 40); g.fillRect(22 + i * 30, 204 - bh, 18, bh) } }
// the monitor: your real next problem, with the solution being typed
const CODE = ['class Solution:', '    def solve(self, nums):', '        seen = {}', '        for i, x in enumerate(nums):', '            if x in seen:', '                return [seen[x], i]', '            seen[x] = i', '        return []'];
const KWS = new Set(['class', 'def', 'for', 'in', 'if', 'return']), BIS = new Set(['enumerate', 'self', 'Solution']);
let typed = 0, doneT = 0, nextIt = null, scrDirty = 0;
function drawScreen(g, w, h) { const s = w / 1024, f = n => n * s; g.fillStyle = '#0a1122'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#131d38'; g.fillRect(0, 0, w, f(46)); [['#ff6b6b', 20], ['#ffc857', 42], ['#3ddc97', 64]].forEach(([c, x]) => { g.fillStyle = c; g.beginPath(); g.arc(f(x), f(23), f(7), 0, 7); g.fill() });
  const title = nextIt ? `${nextIt.num ? nextIt.num + '. ' : ''}${nextIt.t}` : 'Your next problem'; g.fillStyle = '#e8eeff'; g.font = `600 ${f(21)}px Inter, sans-serif`; g.textBaseline = 'middle'; g.fillText(title.length > 44 ? title.slice(0, 43) + '…' : title, f(92), f(23));
  if (nextIt?.d) { const dn = {E:'Easy', M:'Medium', H:'Hard'}[nextIt.d] || nextIt.d, c = {Easy:'#3ddc97', Medium:'#ffc857', Hard:'#ff6b6b'}[dn] || '#7cc0ff'; g.fillStyle = c; g.font = `600 ${f(17)}px Inter, sans-serif`; g.fillText(dn, w - f(110), f(23)) }
  const pw = w * .34; g.fillStyle = '#0f1830'; g.fillRect(0, f(46), pw, h); g.fillStyle = '#7cc0ff'; g.font = `600 ${f(18)}px Inter, sans-serif`; g.fillText('Description', f(20), f(78));
  g.fillStyle = '#4a5a82'; for (let i = 0; i < 9; i++) g.fillRect(f(20), f(104 + i * 22), pw * (.85 - (i % 4) * .12), f(8));
  g.fillStyle = '#16213f'; g.fillRect(f(20), f(320), pw - f(40), f(120)); g.fillStyle = '#5d6e98'; for (let i = 0; i < 4; i++) g.fillRect(f(34), f(342 + i * 24), pw * (.6 - i * .08), f(8));
  const x0 = pw + f(70), lh = f(34); g.font = `${f(22)}px "JetBrains Mono", Consolas, monospace`; let left = Math.floor(typed), cx = 0, cy = 0;
  CODE.forEach((ln, i) => { const y = f(86) + i * lh; g.fillStyle = '#3c4a70'; g.textAlign = 'right'; g.fillText(String(i + 1), pw + f(44), y); g.textAlign = 'left'; const txt = ln.slice(0, Math.max(0, left)); left -= ln.length + 1;
    let x = x0, prev = ''; (txt.match(/\s+|[A-Za-z_]\w*|\d+|[^\sA-Za-z_\d]/g) || []).forEach(t => { g.fillStyle = KWS.has(t) ? '#b9a3ff' : BIS.has(t) ? '#7cc0ff' : prev === 'def' ? '#ffd47a' : /^\d/.test(t) ? '#ffab91' : /^\w/.test(t) ? '#dbe6ff' : '#9fb0d6'; g.fillText(t, x, y); x += g.measureText(t).width; if (t.trim()) prev = t });
    if (txt.length && (left < 0 || i === CODE.length - 1)) { cx = x; cy = y } });
  if (cy && Math.floor(clockT * 2) % 2 === 0) { g.fillStyle = '#e8eeff'; g.fillRect(cx + 2, cy - f(12), f(3), f(24)) }
  const all = CODE.join('\n').length; g.fillStyle = '#111a33'; g.fillRect(pw, h - f(60), w - pw, f(60)); g.font = `600 ${f(19)}px Inter, sans-serif`;
  if (typed >= all) { g.fillStyle = '#3ddc97'; g.fillText('✓  All tests pass', pw + f(30), h - f(30)) } else { g.fillStyle = '#6f83ad'; g.fillText('Writing the solution…', pw + f(30), h - f(30)) } g.textBaseline = 'alphabetic' }
// soft round glow for lamps, the monitor and lights
let glowT, blobT; const glowTex = () => canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w) });
function glow(col, size, x, y, z, op = .6) { const s = new T3.Sprite(new T3.SpriteMaterial({map:glowT, color:lin(col), blending:T3.AdditiveBlending, transparent:true, depthWrite:false, opacity:op})); s.scale.set(size, size, 1); s.position.set(x, y, z); fx.add(s); return s }
// ---------- the room ----------
const envM = []; let blanket, skyT, farT, nearT, scrT, clkT, lapT, screen, lamp, monL, led, ledG, lampG, bedL, bedG, fairyL, fairy = [], win, key, hemi, amb, clockM, hands = [], phoneS, nsGlass, dust, steam = [], fans = [], marker, ring, ripple, monG;
function build() {
  scene = new T3.Scene(); scene.background = lin('#060c1c'); root = new T3.Group(); scene.add(root); fx = new T3.Group(); scene.add(fx); cur = root;
  glowT = glowTex(); blobT = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w) });
  scene.environment = env(); PH = phase();
  // lights
  amb = new T3.AmbientLight(lin('#8ea4e0'), .12); hemi = new T3.HemisphereLight(lin('#a9c2ff'), lin('#2a2036'), .35); scene.add(amb, hemi);
  win = new T3.DirectionalLight(0xffffff, 1); win.position.set(1.6, 4.6, -8.5); win.target.position.set(.9, 0, -1.4); win.castShadow = true; win.shadow.mapSize.set(phone() ? 1024 : 2048, phone() ? 1024 : 2048);
  Object.assign(win.shadow.camera, {left:-5, right:5, top:5, bottom:-5, near:1, far:20}); win.shadow.bias = -.0004; win.shadow.normalBias = .03; scene.add(win, win.target);
  key = new T3.DirectionalLight(lin('#c8d6ff'), .4); key.position.set(6, 8.5, 7); key.castShadow = !phone(); key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left:-6, right:6, top:6, bottom:-6, near:1, far:30}); key.shadow.bias = -.0004; key.shadow.normalBias = .03; scene.add(key);
  // floor: oak planks, the slab's edges dark like a cut-away model
  const edge = M('#0d1428', {roughness:.9}), floorT = canvasTex(1024, 1024, drawFloor, [2.4, 2.1]);
  const fl = mk(bx(8, .2, 7), [edge, edge, M('#ffffff', {map:floorT, roughness:.5, envMapIntensity:.7}), edge, edge, edge]); fl.position.set(0, -.1, 0); fl.userData.floor = true;
  // walls: painted navy; the back wall has a real opening for the window
  const paint = canvasTex(256, 256, drawPaint('#2b3b63'), [4, 2]), wallM = M('#ffffff', {map:paint, roughness:.92, envMapIntensity:.3}), topM = M('#0b1224', {roughness:.9});
  const wall = (w, h, d, x, y, z, face) => { const ms = [wallM, wallM, topM, wallM, wallM, wallM]; const o = mk(bx(w, h, d), ms); o.position.set(x, y, z); return o };
  wall(3.96, 3.2, .2, -2.03, 1.6, -3.6); wall(1.87, 3.2, .2, 3.065, 1.6, -3.6); wall(2.17, 1.04, .2, 1.05, .52, -3.6); wall(2.17, .74, .2, 1.05, 2.83, -3.6); wall(.2, 3.2, 7.2, -4.1, 1.6, -.1);
  const skirt = M('#cfd6e6', {roughness:.6}); B(8, .12, .03, skirt, 0, .06, -3.485); B(.03, .12, 7, skirt, -3.985, .06, 0);
  // the city behind the window (three layers, so it has depth)
  skyT = canvasTex(512, 340, drawSky); farT = canvasTex(1024, 512, drawCity(true)); nearT = canvasTex(1024, 512, drawCity(false));
  pl(4.8, 3.15, basic(skyT), .9, .975, -5.2); pl(4.2, 2.7, basic(farT, {transparent:true}), 1, .85, -4.7); pl(3.6, 2.3, basic(nearT, {transparent:true}), 1, .75, -4.2);
  // window frame, glass, sill, curtains
  const frame = M('#e9edf5', {roughness:.45}); [[1.05, 2.43, 2.17, .07], [1.05, 1.07, 2.17, .07]].forEach(([x, y, w, h]) => B(w, h, .1, frame, x, y, -3.52)); [-.0, 2.1].forEach(x => B(.07, 1.43, .1, frame, x, 1.75, -3.52)); B(.045, 1.36, .07, frame, 1.05, 1.75, -3.52); B(2.08, .04, .06, frame, 1.05, 1.75, -3.53);
  B(2.35, .05, .26, frame, 1.05, 1.02, -3.4, .01);
  const glass = pl(2.05, 1.32, new T3.MeshStandardMaterial({color:0xffffff, roughness:.05, metalness:.1, transparent:true, opacity:.1, envMapIntensity:1.2}), 1.05, 1.75, -3.55); glass.receiveShadow = false;
  C(.015, .015, 2.95, M('#2a2f3d', {metalness:.6, roughness:.35}), 1.05, 2.62, -3.38, 8).rotation.z = Math.PI / 2;
  const cloth = M('#b8c4dc', {roughness:.95, side:T3.DoubleSide}); [[-.2, 1], [2.3, -1]].forEach(([x]) => { const geo = new T3.PlaneGeometry(.5, 1.75, 16, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 38) * .035); geo.computeVertexNormals(); const c = mk(geo, cloth); c.position.set(x, 1.72, -3.36) });
  // the acoustic wood wall behind the desk, with an LED strip
  const slatM = M('#5a3d2a', {map:canvasTex(256, 256, drawWood('#6a472f', 14), [1, 2]), roughness:.6}); for (let x = -2.0; x <= -.3; x += .11) B(.06, 2.5, .04, slatM, x, 1.37, -3.47);
  B(1.8, .02, .02, M('#201a33'), -1.15, 2.64, -3.44);
  // a framed poster and a wall clock
  cur = root; B(.78, 1.02, .04, M('#151a26', {roughness:.4}), -3.1, 1.85, -3.48, .008); pl(.7, .94, M('#ffffff', {map:canvasTex(360, 480, drawPoster), roughness:.5}), -3.1, 1.85, -3.455);
  C(.23, .23, .04, M('#1b2030', {roughness:.4, metalness:.3}), 3.15, 2.42, -3.47, 32).rotation.x = Math.PI / 2; pl(.42, .42, M('#ffffff', {map:canvasTex(256, 256, drawFace), roughness:.4}), 3.15, 2.42, -3.445);
  [[.1, .012, '#1d2540'], [.15, .008, '#1d2540'], [.17, .004, '#e04848']].forEach(([l, w, c]) => { const h = new T3.Group(); h.position.set(3.15, 2.42, -3.44); const m = new T3.Mesh(bx(w, l, .006), M(c)); m.position.y = l / 2 - .02; h.add(m); root.add(h); hands.push(h) });
  // rug (counts as floor for clicks)
  const rug = pl(2.7, 2.7, M('#ffffff', {map:canvasTex(512, 512, drawRug), roughness:.98, transparent:true, alphaTest:.5, envMapIntensity:.2}), .3, .012, -.05, 0, -Math.PI / 2); rug.userData.floor = true;
  buildDesk(); buildShelf(); buildBoard(); buildMat(); buildBed(); cur = root;
  // a big plant in the front corner
  C(.2, .16, .38, M('#d9dfeb', {roughness:.5}), -3.5, .19, 2.8, 20); C(.19, .19, .02, M('#3a2a1e'), -3.5, .37, 2.8, 20);
  const leafT = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#2f9e6c'; g.beginPath(); g.moveTo(w / 2, 4); g.bezierCurveTo(w, h * .3, w * .9, h * .8, w / 2, h - 4); g.bezierCurveTo(w * .1, h * .8, 0, h * .3, w / 2, 4); g.fill(); g.strokeStyle = '#1f7a50'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 8); g.lineTo(w / 2, h - 8); g.stroke(); g.fillStyle = 'rgba(0,0,0,0)'; g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(w * .2, h * (.3 + i * .12), 10, 3, .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(w * .8, h * (.3 + i * .12), 10, 3, -.3, 0, 7); g.fill() } g.globalCompositeOperation = 'source-over' });
  const leafM = M('#ffffff', {map:leafT, alphaTest:.5, side:T3.DoubleSide, roughness:.6}); sd = 17;
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + rnd(), hgt = .55 + rnd() * .55, l = mk(new T3.PlaneGeometry(.42, .5), leafM); l.position.set(-3.5 + Math.cos(a) * .22, .38 + hgt, 2.8 + Math.sin(a) * .22); l.rotation.set(-.9 + rnd() * .5, -a + Math.PI / 2, 0, 'YXZ');
    const st = C(.008, .008, hgt, M('#2b7a50'), -3.5 + Math.cos(a) * .1, .38 + hgt / 2, 2.8 + Math.sin(a) * .1, 5); st.rotation.set(Math.sin(a) * .3, 0, -Math.cos(a) * .3) }
  // dust in the window light
  const dg = new T3.BufferGeometry(), dp = new Float32Array(240 * 3); sd = 29; for (let i = 0; i < 240; i++) { dp[i * 3] = .1 + rnd() * 2; dp[i * 3 + 1] = .2 + rnd() * 2.2; dp[i * 3 + 2] = -3.3 + rnd() * 2.4 } dg.setAttribute('position', new T3.BufferAttribute(dp, 3));
  dust = new T3.Points(dg, new T3.PointsMaterial({color:lin('#ffe9c4'), size:.012, transparent:true, opacity:.3, depthWrite:false, blending:T3.AdditiveBlending})); dust.userData.base = dp.slice(); fx.add(dust);
  // game markers: the quest gem over where the plan wants you, a ring where you hover, a ripple where you click
  marker = new T3.Group(); const gem = new T3.Mesh(new T3.OctahedronGeometry(.09, 0), new T3.MeshStandardMaterial({color:lin('#ffc857'), emissive:lin('#ffb020'), emissiveIntensity:1.2, roughness:.3, flatShading:true})); marker.add(gem); const mg = new T3.Sprite(new T3.SpriteMaterial({map:glowT, color:lin('#ffc857'), blending:T3.AdditiveBlending, transparent:true, depthWrite:false, opacity:.7})); mg.scale.set(.5, .5, 1); marker.add(mg); marker.visible = false; fx.add(marker);
  const ringM = new T3.MeshBasicMaterial({color:lin('#4ea8ff'), transparent:true, opacity:.75, depthWrite:false, toneMapped:false}); ring = new T3.Mesh(new T3.RingGeometry(.42, .5, 48), ringM); ring.rotation.x = -Math.PI / 2; ring.visible = false; fx.add(ring);
  ripple = new T3.Mesh(new T3.RingGeometry(.15, .19, 40), ringM.clone()); ripple.rotation.x = -Math.PI / 2; ripple.visible = false; ripple.userData.t = 1; fx.add(ripple);
  me = person(); scene.add(me); scene.traverse(o => { const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach(m => { if (m.envMapIntensity !== undefined && !envM.includes(m)) { m.userData.env0 = m.envMapIntensity; envM.push(m) } }) }); built = true }
function env() { const es = new T3.Scene(), add = (c, w, h, x, y, z, ry = 0, rx = 0) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({color:c, side:T3.DoubleSide})); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); es.add(m) };
  es.background = new T3.Color('#1b2545'); add('#e8f0ff', 3, 2, 1, 2, -5); add('#ffd9a8', 1.5, 1.5, 0, 5, 0, 0, Math.PI / 2); add('#5b6fd8', 3, 2, -5, 2, 0, Math.PI / 2); add('#2a3a66', 6, 3, 0, 1, 5); add('#3a2a22', 10, 10, 0, -2, 0, 0, Math.PI / 2);
  const pm = new T3.PMREMGenerator(R), t = pm.fromScene(es, .04).texture; pm.dispose(); return t }
function buildDesk() { grp('pc');
  const wood = M('#ffffff', {map:canvasTex(512, 512, drawWood('#7a5336'), [1, 1]), roughness:.45, envMapIntensity:.6}), steel = M('#1a1d26', {roughness:.35, metalness:.7});
  B(2.3, .05, .9, wood, -.6, .76, -2.95, .015, true);
  [-1.65, .45].forEach(x => { B(.05, .72, .05, steel, x, .37, -3.3); B(.05, .72, .05, steel, x, .37, -2.6); B(.05, .04, .76, steel, x, .06, -2.95); B(.05, .04, .76, steel, x, .72, -2.95) }); B(2.1, .06, .03, steel, -.6, .7, -3.35);
  B(1.05, .006, .44, M('#1a2136', {roughness:.95}), -.6, .79, -2.76, .003, true);
  // monitor
  const blk = M('#0d1018', {roughness:.35, metalness:.3}); B(.32, .02, .2, blk, -.6, .795, -3.16, .01, true); B(.05, .36, .04, blk, -.6, .97, -3.24, .01); monG = B(1.02, .6, .035, blk, -.6, 1.36, -3.2, .012);
  scrT = canvasTex(phone() ? 512 : 1024, phone() ? 288 : 576, drawScreen); screen = pl(.96, .54, basic(scrT, {color:lin('#ffffff')}), -.6, 1.36, -3.18); screen.userData.glow = true;
  // LED strip on the desk's back edge and its glow on the wood wall
  const strip = B(1.9, .012, .012, new T3.MeshBasicMaterial({color:lin('#8f6bff'), toneMapped:false}), -.6, .79, -3.39); strip.userData.glow = true; strip.castShadow = false;
  ledG = glow('#7b5cff', 2.6, -.75, 1.1, -3.38, .5); led = new T3.PointLight(lin('#7f5cff'), 1, 3, 2); led.position.set(-.7, .95, -3.3); scene.add(led);
  monL = new T3.PointLight(lin('#79a6ff'), .9, 2.6, 2); monL.position.set(-.6, 1.35, -2.75); scene.add(monL);
  // keyboard, mouse, laptop, mug, plant
  B(.46, .022, .15, M('#151a26', {roughness:.5}), -.62, .803, -2.74, .008); pl(.44, .13, M('#ffffff', {map:canvasTex(300, 100, drawKeys), roughness:.6}), -.62, .8155, -2.74, 0, -Math.PI / 2);
  B(.06, .028, .1, M('#151a26', {roughness:.4}), -.22, .806, -2.72, .014);
  const lap = new T3.Group(); lap.position.set(-1.38, .79, -2.88); lap.rotation.y = .4; cur.add(lap); const alu = M('#b9c0cc', {roughness:.3, metalness:.6}); cur = lap;
  B(.36, .016, .25, alu, 0, .008, 0, .006, true); const lid = new T3.Group(); lid.position.set(0, .016, -.12); lid.rotation.x = -.25; lap.add(lid); cur = lid; B(.36, .24, .012, alu, 0, .12, 0, .005);
  lapT = canvasTex(256, 256, drawNotes); const ls = pl(.33, .21, basic(lapT), 0, .12, .0075); ls.userData.glow = true; cur = G.pc;
  C(.045, .04, .1, M('#eef1f6', {roughness:.3}), .18, .84, -2.62, 20); const hd = mk(new T3.TorusGeometry(.03, .008, 8, 16, Math.PI), M('#eef1f6', {roughness:.3})); hd.position.set(.225, .84, -2.62); hd.rotation.z = -Math.PI / 2; C(.04, .04, .005, M('#3b2416', {roughness:.2}), .18, .885, -2.62, 20);
  C(.05, .04, .07, M('#d3c3ad'), .43, .825, -3.28, 14); for (let i = 0; i < 6; i++) { const l = S(.03, M('#4fb58a', {flatShading:true}), .43 + Math.cos(i) * .025, .875 + (i % 2) * .02, -3.28 + Math.sin(i) * .025, 6); l.scale.set(1, 1.5, 1) }
  // desk lamp
  const lm = M('#20242f', {roughness:.4, metalness:.5}); C(.07, .08, .025, lm, .32, .8, -3.2, 20); const a1 = C(.012, .012, .42, lm, .28, 1.0, -3.18, 8); a1.rotation.z = .22; const a2 = C(.012, .012, .32, lm, .14, 1.22, -3.08, 8); a2.rotation.set(-.5, 0, 1.15);
  const sh = C(.025, .085, .12, M('#20242f', {roughness:.4, metalness:.5, side:T3.DoubleSide}), .02, 1.24, -2.98, 20, true); sh.rotation.set(.3, 0, -.6);
  const bulb = S(.03, new T3.MeshBasicMaterial({color:lin('#ffe3b0'), toneMapped:false}), .0, 1.2, -2.96, 10); bulb.userData.glow = true; bulb.castShadow = false;
  lampG = glow('#ffc27a', .7, .0, 1.2, -2.96, .8); lamp = new T3.SpotLight(lin('#ffc98a'), 1.5, 4, .85, .6, 2); lamp.position.set(.0, 1.22, -2.96); lamp.target.position.set(-.35, .78, -2.7); scene.add(lamp, lamp.target);
  // steam from the mug
  for (let i = 0; i < 3; i++) { const s = glow('#ffffff', .07, .18, .9, -2.62, .0); s.material.blending = T3.NormalBlending; s.userData.t = i / 3; steam.push(s) }
  // PC tower on the floor with glowing fans
  const tw = B(.24, .52, .48, M('#12151e', {roughness:.35, metalness:.4}), .82, .27, -3.08, .015); B(.005, .44, .4, new T3.MeshStandardMaterial({color:lin('#0c0f18'), roughness:.05, transparent:true, opacity:.55, metalness:.2}), .945, .27, -3.08);
  B(.18, .4, .02, new T3.MeshBasicMaterial({color:lin('#2b1d5e'), toneMapped:false}), .82, .27, -3.28).userData.glow = true;
  [.42, .27, .12].forEach((y, i) => { const f = new T3.Group(); f.position.set(.82, y, -2.835); cur.add(f); const rc = new T3.Mesh(new T3.TorusGeometry(.055, .008, 6, 24), new T3.MeshBasicMaterial({color:lin(i === 1 ? '#52d6ff' : '#8f6bff'), toneMapped:false})); rc.userData.glow = true; f.add(rc);
    const bl = new T3.Mesh(bx(.1, .014, .004), M('#2a2f3e')); f.add(bl); const b2 = bl.clone(); b2.rotation.z = Math.PI / 2; f.add(b2); fans.push(f) });
  glow('#6f8bff', .6, .82, .27, -2.8, .35);
  // chair
  const fab = M('#2c3550', {roughness:.9}), dark = M('#12151e', {roughness:.5, metalness:.4}), ch = new T3.Group(); ch.position.set(-.6, 0, -1.95); cur.add(ch); cur = ch;
  B(.52, .08, .5, fab, 0, .47, 0, .035); B(.5, .72, .09, fab, 0, .92, .26, .04).rotation.x = -.12; B(.3, .14, .08, fab, 0, 1.36, .31, .035).rotation.x = -.12;
  [-1, 1].forEach(s => { B(.05, .2, .05, dark, s * .27, .58, .05); B(.07, .03, .26, dark, s * .27, .69, .02, .012) });
  C(.025, .025, .36, dark, 0, .26, 0, 10); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, l = B(.3, .03, .04, dark, Math.cos(a) * .15, .06, Math.sin(a) * .15); l.rotation.y = -a; S(.03, dark, Math.cos(a) * .29, .03, Math.sin(a) * .29, 8) }
  cur = G.pc;
  // a backpack leaning on the desk
  B(.3, .38, .16, M('#34507f', {roughness:.9}), -1.95, .19, -2.55, .06).rotation.y = .3; B(.22, .14, .04, M('#2a4068', {roughness:.9}), -1.93, .14, -2.46, .02).rotation.y = .3 }
function buildShelf() { grp('shelf');
  const w = M('#ffffff', {map:canvasTex(256, 256, drawWood('#8a6444', 18), [1, 1]), roughness:.55}), x = -3.78;
  B(.42, 2.2, .04, w, x, 1.1, -1.3, .008); B(.42, 2.2, .04, w, x, 1.1, .1, .008); B(.02, 2.2, 1.4, M('#5d4330'), -3.98, 1.1, -.6);
  const lv = [.04, .52, 1.0, 1.48, 1.96, 2.2]; lv.forEach(y => B(.42, .035, 1.36, w, x, y, -.6, .006));
  const cols = ['#3b5b92', '#b44b4b', '#e2c27d', '#2f7a63', '#6c4f8a', '#d9d2c5', '#1f2a44', '#c7763d', '#4d8fb0', '#8d3f5a']; sd = 41;
  for (let s = 0; s < 4; s++) { let z = -1.26; const base = lv[s] + .018;
    while (z < -.05) { if (s === 1 && z > -.55 && z < -.2) { [0, 1, 2].forEach(i => B(.26, .045, .3, M(cols[(s + i * 3) % 10], {roughness:.6}), x + .02, base + .023 + i * .046, -.38 + i * .01, .006)); z = -.15; continue }
      if (s === 2 && z > -.4 && z < -.3) { C(.04, .05, .03, M('#d9b24c', {metalness:.8, roughness:.3}), x, base + .015, -.2, 12); C(.012, .012, .09, M('#d9b24c', {metalness:.8, roughness:.3}), x, base + .075, -.2, 8); S(.045, M('#e7c25a', {metalness:.8, roughness:.25}), x, base + .15, -.2, 12); z = -.08; continue }
      const bw = .045 + rnd() * .04, bh = .28 + rnd() * .14, bd = .22 + rnd() * .06, c = cols[Math.floor(rnd() * 10)], b = B(bd, bh, bw, M(c, {roughness:.55}), x + .04 - (bd - .22) / 2, base + bh / 2, z + bw / 2, .005);
      B(bd * .0 + .004, .02, bw * .8, M('#e9dfc8', {roughness:.5}), x + .04 - (bd - .22) / 2 + bd / 2, base + bh * .78, z + bw / 2);
      if (rnd() < .08) { b.rotation.x = .16; b.position.z += .02 } z += bw + .006 } }
  C(.08, .065, .12, M('#e5e0d6', {roughness:.5}), x, 2.28, -1.0, 14); sd = 51; for (let i = 0; i < 8; i++) { const l = S(.05, M('#3aa472', {flatShading:true}), x + (rnd() - .5) * .12, 2.38 + rnd() * .1, -1.0 + (rnd() - .5) * .14, 6); l.scale.set(1, .6, 1.4) }
  B(.24, .16, .3, M('#c9b48f', {roughness:.9}), x, 2.3, -.3, .01) }
function buildBoard() { grp('board');
  B(.06, 1.06, 1.56, M('#6a4a32', {roughness:.5}), -3.97, 1.6, 1.5, .01); pl(1.46, .96, M('#ffffff', {map:canvasTex(256, 256, drawCork, [2, 1.3]), roughness:.95}), -3.935, 1.6, 1.5, Math.PI / 2);
  const notes = [['GSoC', '#ffc857', 1.0, 1.85], ['Issue', '#7fe6b8', 1.4, 1.9], ['PR #1', '#ff9e9e', 1.85, 1.82], ['Docs', '#7cc0ff', 1.1, 1.42], ['Demo', '#e9eef8', 1.6, 1.38], ['Mentor', '#ffd3a8', 2.0, 1.4]], pins = [];
  notes.forEach(([w, c, z, y], i) => { const n = pl(.26, .22, M('#ffffff', {map:canvasTex(128, 108, note(w, c)), roughness:.8}), -3.93, y, z, Math.PI / 2); n.rotation.z = (i % 3 - 1) * .06; const p = S(.014, M(['#e04848', '#2f6fd8', '#3ddc97'][i % 3], {roughness:.3}), -3.915, y + .09, z, 8); pins.push(p.position.clone()) });
  const lg = new T3.BufferGeometry().setFromPoints(pins.slice(0, 3).concat([pins[5], pins[4], pins[3]]).map(p => p.clone().add(new T3.Vector3(.004, 0, 0)))); cur.add(new T3.Line(lg, new T3.LineBasicMaterial({color:lin('#e04848')}))) }
function buildMat() { grp('mat');
  B(1.9, .02, .78, M("#1f8c6a", {roughness:.85}), 1.8, .012, 1.3, .008, true); B(1.78, .004, .66, M("#25a27a", {roughness:.85}), 1.8, .024, 1.3, .002, true);
  const tw = C(.07, .07, .78, M('#e8e1d6', {roughness:1}), .82, .07, 1.3, 16); tw.rotation.x = Math.PI / 2;
  const iron = M('#22252e', {roughness:.35, metalness:.7}); [[1.0, 1.95], [1.2, 2.05]].forEach(([x, z]) => { const d = new T3.Group(); d.position.set(x, .05, z); d.rotation.y = .4; cur.add(d); const pc = cur; cur = d; C(.012, .012, .26, M('#9aa3b5', {metalness:.8, roughness:.3}), 0, 0, 0, 8).rotation.z = Math.PI / 2; [-.1, .1].forEach(o => C(.05, .05, .05, iron, o, 0, 0, 6).rotation.z = Math.PI / 2); cur = pc });
  C(.055, .055, .24, M('#4ea8ff', {roughness:.25, metalness:.1}), 2.95, .13, .75, 20); C(.04, .05, .03, M('#e9eef8'), 2.95, .265, .75, 16); C(.02, .02, .03, M('#1d2540'), 2.95, .295, .75, 10) }
function buildBed() { grp('bed');
  const wood = M('#ffffff', {map:canvasTex(256, 256, drawWood('#5a3f2c', 16), [1, 1]), roughness:.55});
  B(1.38, .28, 2.28, wood, 3.15, .18, -2.42, .03); B(1.26, .22, 2.14, M('#eef1f6', {roughness:.9}), 3.15, .42, -2.45, .06);
  const duv = M('#ffffff', {map:canvasTex(512, 512, drawDuvet, [1, 1]), roughness:.95}); B(1.34, .1, 1.5, duv, 3.15, .54, -1.98, .05, true); B(1.32, .07, .2, M('#f4f1ea', {roughness:.95}), 3.15, .57, -2.78, .035);
  blanket = B(1.3, .1, 1.2, duv, 3.15, .76, -2.32, .05, true); blanket.visible = false;
  B(.66, .13, .36, M('#f7f8fb', {roughness:.95}), 3.15, .6, -3.16, .065); B(.6, .34, .12, M('#c9d3e8', {roughness:.95}), 3.15, .74, -3.38, .06).rotation.x = -.25;
  B(1.46, .95, .1, M('#3a4a72', {roughness:.95}), 3.15, .78, -3.45, .04); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) S(.015, M('#2a375a'), 2.75 + i * .4, .72 + j * .3, -3.395, 8);
  // nightstand: alarm clock, water, phone, a small lamp
  B(.5, .52, .45, wood, 2.05, .27, -3.15, .02); B(.44, .006, .02, M('#3a2a1e'), 2.05, .3, -2.925); S(.015, M('#d9b24c', {metalness:.8, roughness:.3}), 2.05, .4, -2.92, 8);
  clkT = canvasTex(128, 64, drawClock); B(.24, .13, .08, M('#161d30', {roughness:.4}), 1.98, .6, -3.02, .02); clockM = pl(.2, .1, basic(clkT), 1.98, .6, -2.978); clockM.userData.glow = true;
  nsGlass = new T3.Group(); nsGlass.position.set(2.2, .53, -3.02); cur.add(nsGlass); const gp = cur; cur = nsGlass; C(.032, .028, .12, new T3.MeshStandardMaterial({color:0xffffff, transparent:true, opacity:.28, roughness:.05, envMapIntensity:1.5}), 0, .06, 0, 16).castShadow = false; C(.028, .025, .08, new T3.MeshStandardMaterial({color:lin('#8fd0ff'), transparent:true, opacity:.5, roughness:.1}), 0, .042, 0, 16); cur = gp;
  B(.075, .008, .15, M('#0d1018', {roughness:.3}), 1.9, .535, -3.25, .004, true); phoneS = pl(.065, .135, new T3.MeshBasicMaterial({color:lin('#79a6ff'), toneMapped:false}), 1.9, .5405, -3.25, 0, -Math.PI / 2); phoneS.visible = false; phoneS.userData.glow = true;
  C(.05, .06, .02, M('#d9b24c', {metalness:.7, roughness:.3}), 2.18, .54, -3.3, 14); C(.008, .008, .16, M('#d9b24c', {metalness:.7, roughness:.3}), 2.18, .62, -3.3, 6); C(.06, .09, .1, M('#f2e6cf', {roughness:.9, side:T3.DoubleSide, emissive:'#ffcf8a', emissiveIntensity:.0}), 2.18, .73, -3.3, 16, true).userData.shade = true;
  bedG = glow('#ffcf8a', .5, 2.18, .72, -3.3, .6); bedL = new T3.PointLight(lin('#ffc98a'), .6, 2.5, 2); bedL.position.set(2.18, .78, -3.2); scene.add(bedL);
  // fairy lights over the headboard
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14, x = 2.45 + t * 1.4, y = 1.78 - Math.sin(t * Math.PI) * .2 - Math.sin(t * Math.PI * 2) * .03; pts.push(new T3.Vector3(x, y, -3.47)) }
  cur.add(new T3.Line(new T3.BufferGeometry().setFromPoints(pts), new T3.LineBasicMaterial({color:lin('#3a3325')})));
  pts.forEach((p, i) => { if (i % 1) return; const b = S(.016, new T3.MeshBasicMaterial({color:lin('#ffd58a'), toneMapped:false}), p.x, p.y - .02, p.z + .01, 8); b.castShadow = false; b.userData.glow = true; fairy.push({b, g:glow('#ffc870', .16, p.x, p.y - .02, p.z + .03, .7), i}) });
  fairyL = new T3.PointLight(lin('#ffc870'), .5, 2.4, 2); fairyL.position.set(3.15, 1.6, -3.1); scene.add(fairyL);
  // slippers by the bed
  [[2.3, -1.2], [2.3, -1.38]].forEach(([x, z]) => B(.24, .04, .1, M('#cfd8ea', {roughness:1}), x, .02, z, .02)) }
// ---------- the character ----------
function person() {
  const g = new T3.Group(), skin = M('#c98b64', {roughness:.6}), hood = M('#3b6fd6', {roughness:.92}), hood2 = M('#2f5cb8', {roughness:.92}), pants = M('#252c42', {roughness:.92}), shoe = M('#eef2fa', {roughness:.6}), sole = M('#2a2f3e'), hair = M('#1b1410', {roughness:.75}), eyeM = M('#0f1115', {roughness:.25});
  const add = (geo, m, parent, x, y, z) => { const o = new T3.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o };
  const limb = (len, r, m, parent, x, y) => { const p = new T3.Group(); p.position.set(x, y, 0); add(new T3.CylinderGeometry(r, r * .88, len, 12), m, p, 0, -len / 2, 0); add(new T3.SphereGeometry(r, 12, 8), m, p, 0, 0, 0); parent.add(p); return p };
  const body = new T3.Group(); g.add(body); const hips = new T3.Group(); hips.position.y = .9; body.add(hips);
  const torso = add(rg(.44, .56, .27, .11), hood, hips, 0, .3, 0); add(rg(.28, .11, .03, .014), hood2, hips, 0, .15, .135);
  [-.05, .05].forEach(x => add(new T3.CylinderGeometry(.006, .006, .13, 5), M('#eef2fa'), hips, x, .47, .14)); add(rg(.34, .17, .13, .06), hood2, hips, 0, .58, -.12); add(new T3.CylinderGeometry(.18, .16, .06, 14), pants, hips, 0, .02, 0);
  add(new T3.CylinderGeometry(.055, .06, .08, 10), skin, hips, 0, .6, 0);
  const head = new T3.Group(); head.position.y = .64; hips.add(head);
  const hd = add(new T3.SphereGeometry(.165, 24, 18), skin, head, 0, .16, 0); hd.scale.set(1, 1.06, 1);
  const hr = add(new T3.SphereGeometry(.175, 20, 14, 0, Math.PI * 2, 0, Math.PI * .56), hair, head, 0, .17, -.012); hr.rotation.x = -.28;
  add(rg(.27, .06, .09, .03), hair, head, 0, .29, .09).rotation.x = .3;
  [-1, 1].forEach(s => add(new T3.SphereGeometry(.035, 10, 8), skin, head, s * .163, .15, 0));
  const eyes = [-1, 1].map(s => add(new T3.SphereGeometry(.021, 10, 8), eyeM, head, s * .06, .17, .148));
  [-1, 1].forEach(s => add(rg(.055, .013, .012, .005), hair, head, s * .06, .21, .153).rotation.z = -s * .08);
  add(new T3.SphereGeometry(.02, 8, 6), M('#b97d58', {roughness:.6}), head, 0, .125, .163);
  const band = new T3.Mesh(new T3.TorusGeometry(.168, .022, 6, 20), M('#ff6b6b')); band.rotation.x = Math.PI / 2; band.position.y = .22; band.visible = false; head.add(band);
  const legs = [-1, 1].map(s => { const th = limb(.44, .085, pants, hips, s * .105, 0), kn = limb(.41, .072, pants, th, 0, -.44); add(new T3.CylinderGeometry(.078, .078, .04, 12), pants, kn, 0, -.4, 0);
    add(rg(.12, .08, .25, .035), shoe, kn, 0, -.44, .05); add(rg(.125, .025, .26, .01), sole, kn, 0, -.475, .05); return {th, kn} });
  const arms = [-1, 1].map(s => { const sh = limb(.29, .062, hood, hips, s * .275, .52), el = limb(.27, .054, hood, sh, 0, -.29); sh.rotation.z = s * .07; add(new T3.CylinderGeometry(.058, .058, .04, 10), hood2, el, 0, -.25, 0);
    const hn = add(new T3.SphereGeometry(.05, 10, 8), skin, el, 0, -.3, 0); hn.scale.set(.9, 1.15, .8); return {sh, el} });
  const book = add(rg(.2, .26, .035, .008), M('#b44b4b', {roughness:.6}), arms[1].el, -.27, -.33, .07); book.rotation.x = -1.2; book.visible = false;
  const cup = new T3.Group(); cup.position.set(0, -.34, .03); arms[1].el.add(cup); add(new T3.CylinderGeometry(.032, .028, .12, 14), new T3.MeshStandardMaterial({color:0xffffff, transparent:true, opacity:.35, roughness:.05}), cup, 0, 0, 0); cup.visible = false;
  const blob = new T3.Mesh(new T3.PlaneGeometry(.8, .8), new T3.MeshBasicMaterial({map:blobT, transparent:true, depthWrite:false})); blob.rotation.x = -Math.PI / 2; blob.position.y = .015; g.add(blob);
  parts = {body, hips, head, torso, legs, arms, band, eyes, book, cup, blob, pose:{}};
  return g }
const POSES = {stand:{y:.9}, walk:{y:.9}, sit:{y:.52, th:-1.5, kn:1.5, sh:-1.1, el:-.5}, read:{y:.9, sh:-.75, el:-1.25}, point:{y:.9, shR:-2.3}, drink:{y:.9, shR:-2.5, elR:-1.3}, train:{y:.9}, lie:{y:.62}, free:{y:.9}};
let state = 'stand', path = [], after = null, face = 0, wakeRun = null, blinkT = 3;
function setPose(dt, t) { const P = parts, p = POSES[state] || POSES.stand, k = 1 - Math.exp(-dt * 9), c = P.pose;
  const tgt = {y:p.y, thL:p.th || 0, thR:p.th || 0, knL:p.kn || 0, knR:p.kn || 0, shL:p.sh || 0, shR:p.shR ?? p.sh ?? 0, elL:p.el || 0, elR:p.elR ?? p.el ?? 0, lie:state === 'lie' ? -Math.PI / 2 : 0, lean:0};
  if (state === 'walk') { const s = Math.sin(t * 10); tgt.thL = s * .55; tgt.thR = -s * .55; tgt.knL = Math.max(0, -s) * .8; tgt.knR = Math.max(0, s) * .8; tgt.shL = -s * .45; tgt.shR = s * .45; tgt.elL = tgt.elR = -.3; tgt.y = .9 + Math.abs(Math.cos(t * 10)) * .03; tgt.lean = .08 }
  if (state === 'sit') { tgt.elL = -.5 + Math.sin(t * 14) * .07; tgt.elR = -.5 + Math.cos(t * 13) * .07; tgt.lean = .1 }
  if (state === 'train') { const s = (1 - Math.cos(t * 2.6)) / 2; tgt.thL = tgt.thR = -1.25 * s; tgt.knL = tgt.knR = 1.9 * s; tgt.y = .9 - .36 * s; tgt.shL = tgt.shR = -1.45 * s; tgt.lean = .25 * s }
  if (state === 'stand' || state === 'free' || state === 'read' || state === 'point' || state === 'drink') tgt.y = .9 + Math.sin(t * 2) * .006;
  for (const n in tgt) c[n] = c[n] === undefined ? tgt[n] : c[n] + (tgt[n] - c[n]) * (state === 'walk' || state === 'train' || state === 'sit' ? Math.min(1, k * 2.5) : k);
  P.hips.position.y = c.y; P.hips.rotation.x = c.lean; P.legs[0].th.rotation.x = c.thL; P.legs[1].th.rotation.x = c.thR; P.legs[0].kn.rotation.x = c.knL; P.legs[1].kn.rotation.x = c.knR;
  P.arms[0].sh.rotation.x = c.shL; P.arms[1].sh.rotation.x = c.shR; P.arms[0].el.rotation.x = c.elL; P.arms[1].el.rotation.x = c.elR; P.body.rotation.x = c.lie; P.body.position.y = .58 * c.lie / (-Math.PI / 2);
  P.head.rotation.x = state === 'sit' ? .1 + Math.sin(t * .7) * .04 : state === 'read' ? .4 : state === 'lie' ? 0 : Math.sin(t * .5) * .03; P.head.rotation.y = state === 'stand' || state === 'free' ? Math.sin(t * .4) * .25 : 0;
  P.torso.scale.set(1, 1 + Math.sin(t * 2.2) * .012, 1 + Math.sin(t * 2.2) * .02);
  P.book.visible = state === 'read'; P.cup.visible = state === 'drink'; if (nsGlass) nsGlass.visible = state !== 'drink'; P.blob.visible = state !== 'lie'; if (blanket) blanket.visible = state === 'lie';
  blinkT -= dt; const bl = blinkT < 0 && blinkT > -.12; P.eyes.forEach(e => e.scale.y = bl ? .1 : 1); if (blinkT < -.12) blinkT = 2 + Math.random() * 4 }
function walkTo(pts, then) { path = pts.map(([x, z]) => new T3.Vector3(x, 0, z)); after = then; state = 'walk' }
function route(to) { const p = me.position, d = Math.hypot(p.x - to[0], p.z - to[1]); return d < 1.6 ? [to] : [HUB, to] }
let here = '';
function goTo(k, act) { const s = ST[k]; if (!s) return; if (here === k && state !== 'walk') { if (act && s.go) s.go(); return }
  here = ''; walkTo(route(s.at), () => { here = k; face = s.face; state = s.pose; if (act && s.go) setTimeout(() => on && s.go(), 350) }) }
function step(dt) { if (state !== 'walk' || !path.length) return; const p = me.position, t = path[0], dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz), v = 2.2 * dt;
  face = Math.atan2(dx, dz); if (d <= v) { p.copy(t); path.shift(); if (!path.length) { state = 'stand'; const f = after; after = null; f && f() } } else { p.x += dx / d * v; p.z += dz / d * v } }
const turn = dt => { let a = face - me.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); me.rotation.y += a * Math.min(1, dt * 10) };
// ---------- camera ----------
let cv = null; const V = (x, y, z) => new T3.Vector3(x, y, z);
const overview = () => { const a = R ? R.domElement.clientWidth / Math.max(1, R.domElement.clientHeight) : 1.6, f = a < 1 ? .86 / Math.max(.45, a) : 1; return {p:V(5.6 * f, 5.4 * f, 7.4 * f).add(V(-0.6, 0, 0)), l:V(-.35, .9, -.6)} };
function camTo(p, l, d, then) { cv = {p0:cam.position.clone(), l0:cv ? cv.l.clone() : overview().l, p, l, t:0, d:still() ? .01 : d, then} }
function camStep(dt) { if (!cv) return; if (cv.t < 1) { cv.t = Math.min(1, cv.t + dt / cv.d); const e = cv.t < .5 ? 4 * cv.t ** 3 : 1 - (-2 * cv.t + 2) ** 3 / 2; cam.position.lerpVectors(cv.p0, cv.p, e); cam.lookAt(V(0, 0, 0).lerpVectors(cv.l0, cv.l, e)); if (cv.t >= 1) { const f = cv.then; cv.then = null; f && f() } return }
  // a slow drift while idle, so the room feels alive
  if (!busy && !wakeRun && !still()) { cam.position.set(cv.p.x + Math.sin(clockT * .13) * .18, cv.p.y + Math.sin(clockT * .17) * .06, cv.p.z + Math.cos(clockT * .11) * .12); cam.lookAt(cv.l) } }
const MON = {get p() { return V(-.6, 1.38, -2.5) }, get l() { return V(-.6, 1.36, -3.18) }};
function fly() { if (busy) return; busy = true; camTo(MON.p, MON.l, .9, () => { $('rmfade').classList.add('on'); setTimeout(() => { busy = false; location.hash = A.next().slice(1) }, 180) }) }
// ---------- the wake-up scene ----------
const wkKey = () => 'room-wake-' + A.today();
function screenOn(v) { screen.material.color.copy(lin(v ? '#ffffff' : '#141a28')); monL.visible = v }
function wake() { let seen = false; try { seen = localStorage.getItem(wkKey()) } catch (e) {} if (seen || still()) return false;
  try { localStorage.setItem(wkKey(), '1') } catch (e) {}
  me.position.set(3.15, 0, -1.75); me.rotation.y = face = 0; state = 'lie'; here = 'bed'; screenOn(false); typed = 0;
  cam.position.set(4.3, 2.2, .7); cv = {p0:cam.position.clone(), l0:V(3.0, .6, -2.5), p:cam.position.clone(), l:V(3.0, .6, -2.5), t:1, d:1}; cam.lookAt(cv.l);
  $('rmskip').hidden = false; $('rmcap').textContent = `${A.wake()}. The alarm rings.`; let t = 0; const S = [
    [1.8, () => { $('rmcap').textContent = 'Up. No snooze.'; state = 'stand'; me.position.set(2.1, 0, -1.9); face = -Math.PI / 2 }],
    [2.6, () => { walkTo([[1.95, -2.55]], () => { face = Math.PI; state = 'drink'; $('rmcap').textContent = 'A glass of water first.' }) }],
    [4.6, () => { state = 'stand'; walkTo([[.6, -1.3], ST.pc.at], () => { face = Math.PI; state = 'sit'; here = 'pc'; screenOn(true); $('rmcap').textContent = 'At the PC. The game starts.' }) }],
    [8.6, () => done()]];
  const o = overview(); camTo(o.p, o.l, 7.5);
  const done = () => { wakeRun = null; $('rmskip').hidden = true; $('rmcap').textContent = ''; if (state !== 'sit') { path = []; me.position.set(ST.pc.at[0], 0, ST.pc.at[1]); me.rotation.y = face = Math.PI; state = 'sit'; here = 'pc'; screenOn(true) } const v = overview(); camTo(v.p, v.l, .6); follow(true) };
  wakeRun = {tick:dt => { t += dt; while (S.length && t >= S[0][0]) S.shift()[1]() }, done}; return true }
// ---------- following the plan ----------
let lastBlock = '', manual = 0, questK = '';
function follow(force) { const b = A.now(); hud(b); questK = where(b); const key = b ? b.t + b.k : ''; if (wakeRun || busy) return; if (!force && (key === lastBlock || Date.now() - manual < 180000)) return; lastBlock = key;
  const k = questK; if (k === 'free') { if (here !== 'free') { here = ''; walkTo(route([1.3, -2.55]), () => { here = 'free'; face = Math.PI; state = 'free' }) } } else if (k !== here) goTo(k, false) }
function hud(b) { const L = A.level(), el = $('rmnow'); if (!el) return;
  el.innerHTML = `<span class="meta">Right now, ${A.esc(b?.clock || '')}${b?.day >= 1 && b.day <= 365 ? `, day ${b.day} of 365` : ''}</span><b>${A.esc(b?.t || 'Your day')}</b><span>${b ? `${A.esc(b.left)} left${b.next ? `. Next at ${A.esc(b.next)}` : ''}` : ''}</span><span class="rmst">Level ${L.lv} · ${L.xp} XP · ${A.streak()} ${A.streak() === 1 ? 'day' : 'days'} in a row · ${A.solved()} solved</span>` }
// ---------- labels over the places ----------
function labels() { const W = R.domElement.clientWidth, H = R.domElement.clientHeight;
  for (const k in ST) { const el = document.querySelector(`.rmtag[data-st="${k}"]`); if (!el) continue; const v = V(...ST[k].tag).project(cam); el.style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px) translate(-50%,-100%)`; el.hidden = v.z > 1 || !!wakeRun || busy; el.classList.toggle('q', k === questK) } }
// ---------- clicks and hover ----------
const rc = () => pick.rc ||= new T3.Raycaster();
function pick(e) { const r = R.domElement.getBoundingClientRect(), m = new T3.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), ray = rc(); ray.setFromCamera(m, cam);
  const hit = ray.intersectObjects(root.children, true).find(h => h.object.visible && !(h.object.material?.transparent && h.object.material.opacity < .3)); if (!hit) return null;
  for (let o = hit.object; o && o !== root; o = o.parent) { if (o.userData.st) return o.userData.st; if (o.userData.floor) { const p = hit.point; return Math.abs(p.x) < 3.6 && p.z > -2.2 && p.z < 3.2 ? {x:p.x, z:p.z} : null } } return null }
let hot = '';
function highlight(k) { if (k === hot) return; const set = (key, v) => { G[key]?.traverse(o => { const m = o.material; if (!o.isMesh || o.userData.glow || !m?.emissive) return; const u = m.userData; if (u.e0 === undefined) { u.e0 = m.emissive.getHex(); u.ei = m.emissiveIntensity } m.emissive.setHex(v ? 0x10254d : u.e0); m.emissiveIntensity = v ? 1 : u.ei }) };
  set(hot, false); hot = k; set(k, true); document.querySelectorAll('.rmtag').forEach(t => t.classList.toggle('hot', t.dataset.st === k)) }
function onClick(e) { if (wakeRun || busy) return; const k = pick(e); if (!k) return; manual = Date.now(); if (typeof k === 'string') return goTo(k, !!ST[k].go);
  ripple.position.set(k.x, .02, k.z); ripple.userData.t = 0; ripple.visible = true; here = ''; walkTo(route([k.x, k.z]), () => { state = 'free' }) }
let mvq = null; function onMove(e) { if (phone()) return; if (!mvq) requestAnimationFrame(() => { const k = pick(mvq), s = typeof k === 'string'; mvq = null; R.domElement.style.cursor = k ? 'pointer' : ''; highlight(s && !wakeRun ? k : '') }); mvq = e }
// ---------- loop ----------
let scrAcc = 0;
function frame(ms) { raf = requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.1, (ms - (last || ms)) / 1000); last = ms; clockT += dt;
  if (wakeRun) wakeRun.tick(dt); step(dt); turn(dt); setPose(dt, clockT); camStep(dt);
  const ring0 = state === 'lie'; clockM.visible = !ring0 || Math.floor(clockT * 2) % 2 === 0; phoneS.visible = ring0 && Math.floor(clockT * 3) % 2 === 0;
  // the monitor types the solution while he sits at the PC
  scrAcc += dt; if (state === 'sit' && here === 'pc') { const all = CODE.join('\n').length; if (typed < all) typed = Math.min(all, typed + dt * 16); else if ((doneT += dt) > 4) { typed = 0; doneT = 0 } }
  if (scrAcc > .18) { scrAcc = 0; redraw(scrT) }
  // the wall clock shows the real time
  const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, mi = d.getMinutes() + s / 60, hr = d.getHours() % 12 + mi / 60; hands[0].rotation.z = -hr / 12 * Math.PI * 2; hands[1].rotation.z = -mi / 60 * Math.PI * 2; hands[2].rotation.z = -s / 60 * Math.PI * 2;
  fans.forEach((f, i) => f.rotation.z += dt * (6 + i));
  fairy.forEach(f => { const v = .75 + Math.sin(clockT * 2 + f.i * 1.7) * .25; f.g.material.opacity = v * PH.fairy * .8 });
  steam.forEach(s => { s.userData.t = (s.userData.t + dt * .35) % 1; const t = s.userData.t; s.position.set(.18 + Math.sin(t * 6 + s.id) * .015, .9 + t * .22, -2.62); s.scale.setScalar(.05 + t * .09); s.material.opacity = Math.sin(t * Math.PI) * .22 });
  const dp = dust.geometry.attributes.position, b0 = dust.userData.base; for (let i = 0; i < dp.count; i++) { dp.array[i * 3] = b0[i * 3] + Math.sin(clockT * .3 + i) * .06; dp.array[i * 3 + 1] = b0[i * 3 + 1] + Math.sin(clockT * .2 + i * 1.3) * .08 } dp.needsUpdate = true;
  if (questK && ST[questK] && !wakeRun && !busy) { const q = ST[questK].tag; marker.visible = true; marker.position.set(q[0], q[1] - .12 + Math.sin(clockT * 2.4) * .04, q[2]); marker.children[0].rotation.y += dt * 1.6 } else marker.visible = false;
  if (hot && ST[hot]) { ring.visible = true; ring.position.set(ST[hot].at[0], .02, ST[hot].at[1]); ring.scale.setScalar(1 + Math.sin(clockT * 5) * .05) } else ring.visible = false;
  if (ripple.visible) { const t = ripple.userData.t = ripple.userData.t + dt * 1.8; ripple.scale.setScalar(1 + t * 2.5); ripple.material.opacity = Math.max(0, .8 * (1 - t)); if (t >= 1) ripple.visible = false }
  R.render(scene, cam); labels() }
function light() { PH = phase(); const p = PH; [skyT, farT, nearT].forEach(redraw);
  win.color.copy(lin(p.sunCol)); win.intensity = p.sunI; hemi.intensity = p.hemi; amb.intensity = p.amb; key.intensity = .1 + p.d * .22; envM.forEach(m => m.envMapIntensity = m.userData.env0 * p.env);
  lamp.intensity = p.lamp; lampG.material.opacity = .25 + (1 - p.d) * .6; monL.intensity = p.mon; led.intensity = p.led; ledG.material.opacity = .15 + (1 - p.d) * .45;
  bedL.intensity = p.bedL; bedG.material.opacity = (1 - p.d) * .6; fairyL.intensity = p.fairy * .5; dust.material.opacity = .08 + p.d * .22; R.toneMappingExposure = p.exp; scene.background.copy(lin(mix('#050a18', '#0b1530', p.d))) }
let tick = 0;
function size() { const c = $('rmc'); if (!c || !R) return; const w = c.clientWidth, h = c.clientHeight; R.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.fov = w < h ? 60 : 42; cam.updateProjectionMatrix(); if (!cv || cv.t >= 1) { const o = overview(); if (!wakeRun && !busy) { cam.position.copy(o.p); cam.lookAt(o.l); cv = {...o, p0:o.p, l0:o.l, t:1, d:1, l:o.l} } } }
let ro;
async function show(prev) {
  on = true; document.body.classList.add('room');
  A.main.innerHTML = `<div class="rm" id="rm"><div class="rmc" id="rmc"></div>${Object.entries(ST).map(([k, s]) => `<button class="rmtag" data-st="${k}" hidden><b>${s.name}</b><span>${s.what}</span></button>`).join('')}
    <div class="rmhud"><div class="rmnow" id="rmnow"></div><div class="rmtop"><a class="btn sm" href="#today">Today's list</a><button class="sm" id="rmmenu" aria-label="All pages">Menu</button></div></div>
    <p class="rmcap" id="rmcap" role="status"></p><button class="sm rmskip" id="rmskip" hidden>Skip</button>
    <div class="rmbar" role="group" aria-label="Go to">${[['pc', 'Solve the next problem'], ['shelf', 'Learn'], ['board', 'GSoC'], ['mat', 'Train']].map(([k, n], i) => `<button class="${i ? '' : 'y'}" data-go="${k}">${n}</button>`).join('')}</div><div class="rmfade${prev?.startsWith('p-') ? ' on' : ''}" id="rmfade"></div></div>`;
  $('rmmenu').onclick = () => A.menu(true); $('rmskip').onclick = () => wakeRun && wakeRun.done();
  A.main.querySelectorAll('[data-go],.rmtag').forEach(b => b.onclick = () => { if (wakeRun || busy) return; manual = Date.now(); const k = b.dataset.go || b.dataset.st; goTo(k, !!ST[k].go) });
  A.main.querySelectorAll('.rmtag').forEach(b => { b.onmouseenter = () => !wakeRun && highlight(b.dataset.st); b.onmouseleave = () => highlight('') });
  try { await A.three(); T3 = window.THREE; if (!R) { R = new T3.WebGLRenderer({antialias:!phone() || devicePixelRatio < 2, powerPreference:'high-performance'}); R.setPixelRatio(Math.min(devicePixelRatio, phone() ? 1.5 : 2)); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; cam = new T3.PerspectiveCamera(42, 1.6, .1, 60) } if (!built) build() } catch (e) { console.error(e); on = false; document.body.classList.remove('room'); A.fallback(); return }
  if (!on) return; try { nextIt = A.nextItem?.() || null } catch (e) { nextIt = null } $('rmc').append(R.domElement); R.domElement.addEventListener('click', onClick); R.domElement.addEventListener('pointermove', onMove);
  ro?.disconnect(); ro = new ResizeObserver(size); ro.observe($('rmc')); size(); light(); busy = false; hot = ''; redraw(scrT);
  if (!wake()) { if (prev?.startsWith('p-')) { cam.position.copy(MON.p); cam.lookAt(MON.l); cv = {p0:MON.p, l0:MON.l, p:MON.p, l:MON.l, t:1, d:1}; const o = overview(); requestAnimationFrame(() => { $('rmfade')?.classList.remove('on'); camTo(o.p, o.l, 1.1) }) }
    if (!here) { me.position.set(ST.pc.at[0], 0, ST.pc.at[1]); me.rotation.y = face = Math.PI; state = 'sit'; here = 'pc'; screenOn(true) } follow(true) }
  cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(frame); clearInterval(tick); tick = setInterval(() => { if (on) { light(); follow(false) } }, 30000) }
function hide() { if (!on) return; on = false; document.body.classList.remove('room'); cancelAnimationFrame(raf); clearInterval(tick); ro?.disconnect(); if (wakeRun) wakeRun.done(); busy = false }
return {show, hide, get on() { return on }} };
