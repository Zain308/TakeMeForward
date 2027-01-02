/* The room: the 3D front door of the site.
   A low-poly bedroom at night or dawn (the window follows the real clock), a character who wakes at
   your wake time, follows the day's plan, and walks where you click. The PC flies you into the
   problem workspace; the shelf, board and mat open their pages until they get their own 3D views. */
window.Room = function (A) {
let T3, R, scene, cam, root, me, parts, raf = 0, last = 0, clockT = 0, on = false, built = false, busy = false;
const phone = () => matchMedia('(max-width: 760px)').matches, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
// ---------- places ----------
const HUB = [0.4, 0.4];
const ST = {
  pc:{name:'PC', what:'Problems', at:[-0.6, -1.9], face:Math.PI, pose:'sit', tag:[-0.6, 1.75, -3.05], go:() => fly()},
  shelf:{name:'Bookshelf', what:'Learn', at:[-2.75, -0.6], face:-Math.PI / 2, pose:'read', tag:[-3.7, 2.35, -0.6], go:() => { location.hash = 'learn' }},
  board:{name:'Board', what:'GSoC', at:[-2.8, 1.5], face:-Math.PI / 2, pose:'point', tag:[-3.9, 2.45, 1.5], go:() => { location.hash = 'gsoc' }},
  mat:{name:'Mat', what:'Body', at:[1.8, 1.3], face:0.5, pose:'train', tag:[1.8, 0.5, 1.3], go:() => { location.hash = 'body' }},
  bed:{name:'Bed', what:'Sleep', at:[1.85, -1.75], face:Math.PI / 2, pose:'stand', tag:[3.1, 1.2, -2.4], go:null}};
// which place each kind of block belongs to
const where = b => !b ? 'pc' : /english/i.test(b.t) ? 'shelf' : b.k === 'sleep' ? 'bed' : b.k === 'body' ? 'mat' : ['study', 'dc', 'dev', 'gsoc', 'exam', 'work'].includes(b.k) ? 'pc' : 'free';
// ---------- drawing helpers ----------
const mat = (c, o = {}) => new T3.MeshStandardMaterial({color:c, roughness:.85, metalness:0, flatShading:true, ...o});
function box(w, h, d, c, x, y, z, o) { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), typeof c === 'object' ? c : mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; root.add(m); return m }
function cyl(r1, r2, h, c, x, y, z, n = 10) { const m = new T3.Mesh(new T3.CylinderGeometry(r1, r2, h, n), mat(c)); m.position.set(x, y, z); m.castShadow = true; root.add(m); return m }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.userData = {c, draw}; return t }
const redraw = t => { const c = t.userData.c; t.userData.draw(c.getContext('2d'), c.width, c.height); t.needsUpdate = true };
// ---------- time of day ----------
const hour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 };
function sky() { const h = hour();
  if (h >= 4.5 && h < 6.5) { const f = (h - 4.5) / 2; return {top:'#1b2a5e', low:f < .5 ? '#a0527a' : '#ff9a6a', lit:1 - f, sun:.2 + f * .5, amb:.32 + f * .25} }
  if (h >= 6.5 && h < 17) return {top:'#4f93e6', low:'#cfe5ff', lit:0, sun:1, amb:.62};
  if (h >= 17 && h < 19.5) return {top:'#2e2f6e', low:'#ff8a65', lit:.5, sun:.45, amb:.42};
  return {top:'#070c22', low:'#18264f', lit:1, sun:0, amb:.28} }
function drawSky(g, w, h) { const s = sky(), gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, s.top); gr.addColorStop(1, s.low); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (s.lit > .6) { g.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) { const x = (i * 97) % w, y = (i * 53) % (h * .5); g.globalAlpha = .3 + (i % 5) / 8; g.fillRect(x, y, 1.6, 1.6) } g.globalAlpha = 1 }
  let x = 0, k = 0; while (x < w) { const bw = 24 + (k * 37) % 46, bh = h * (.25 + ((k * 61) % 50) / 100); g.fillStyle = s.sun > .8 ? '#6f86b3' : '#0c1533'; g.fillRect(x, h - bh, bw - 3, bh);
    if (s.lit > .2) { g.fillStyle = '#ffd47a'; for (let yy = h - bh + 8; yy < h - 6; yy += 11) for (let xx = x + 4; xx < x + bw - 8; xx += 8) if ((xx * 7 + yy * 13 + k) % 5 < 2) { g.globalAlpha = s.lit * .9; g.fillRect(xx, yy, 3, 5) } g.globalAlpha = 1 }
    x += bw; k++ } }
function drawScreen(g, w, h) { g.fillStyle = '#0b1733'; g.fillRect(0, 0, w, h); const col = ['#b9a3ff', '#7cc0ff', '#7fe6b8', '#ffd47a', '#dbe6ff'];
  for (let i = 0; i < 14; i++) { const ind = [0, 1, 1, 2, 2, 3, 2, 1, 1, 2, 0, 1, 1, 0][i] * 18; g.fillStyle = col[i % 5]; g.fillRect(16 + ind, 14 + i * 17, 40 + (i * 53) % 150, 7) } }
function drawClock(g, w, h) { g.fillStyle = '#05080f'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff6b6b'; g.font = 'bold 44px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(A.wake(), w / 2, h / 2 + 2) }
// ---------- the room ----------
let skyT, scrT, clkT, screen, lamp, sun, amb, hemi, clockM;
function build() {
  scene = new T3.Scene(); scene.background = new T3.Color('#070e20'); root = new T3.Group(); scene.add(root);
  amb = new T3.AmbientLight('#8fa6e0', .3); scene.add(amb); hemi = new T3.HemisphereLight('#9fc2ff', '#1a1430', .35); scene.add(hemi);
  sun = new T3.DirectionalLight('#ffe2b8', .6); sun.position.set(2.5, 5, -6); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);
  const key = new T3.DirectionalLight('#c9d8ff', .35); key.position.set(5, 8, 6); key.castShadow = !phone(); key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, {left:-6, right:6, top:6, bottom:-6}); scene.add(key);
  lamp = new T3.PointLight('#ffcf8a', 1, 5, 2); lamp.position.set(0.25, 1.55, -2.85); scene.add(lamp);
  // floor and two walls, like a diorama
  box(8, .2, 7, '#1b2543', 0, -.1, 0); box(8, 3.2, .2, '#1a2a55', 0, 1.6, -3.6); box(.2, 3.2, 7, '#15234a', -4.1, 1.6, 0);
  box(8, .12, .06, '#22386a', 0, .06, -3.48); box(.06, .12, 7, '#22386a', -3.98, .06, 0);
  box(3.4, .02, 2.4, '#243d70', .3, .01, -.1); box(3.1, .025, 2.1, '#2c4a86', .3, .013, -.1);
  // window with the city behind it
  skyT = canvasTex(512, 320, drawSky); const sk = new T3.Mesh(new T3.PlaneGeometry(2, 1.35), new T3.MeshBasicMaterial({map:skyT})); sk.position.set(1.05, 1.75, -3.49); root.add(sk);
  [[1.05, 2.46, 2.16, .09], [1.05, 1.04, 2.16, .09]].forEach(([x, y, w, h]) => box(w, h, .12, '#dfe7f7', x, y, -3.45)); [[-0.03], [2.13], [1.05]].forEach(([x]) => box(x === 1.05 ? .05 : .09, 1.45, .12, '#dfe7f7', x, 1.75, -3.45));
  box(2.3, .06, .3, '#dfe7f7', 1.05, 1.0, -3.35);
  // desk, chair, PC
  box(2.3, .07, .95, '#5a4636', -.6, .76, -2.95); [[-1.65, -3.35], [.45, -3.35], [-1.65, -2.55], [.45, -2.55]].forEach(([x, z]) => box(.07, .74, .07, '#3b2e25', x, .37, z));
  box(.62, .04, .5, '#2b3a63', -1.35, .8, -2.75); box(.16, .02, .22, '#e9eef8', -.05, .8, -2.7);
  box(.08, .3, .08, '#1c2333', -.6, .94, -3.15); box(.36, .03, .22, '#1c2333', -.6, .8, -3.15); box(1.0, .6, .05, '#11172a', -.6, 1.36, -3.17);
  scrT = canvasTex(256, 256, drawScreen); screen = new T3.Mesh(new T3.PlaneGeometry(.92, .52), new T3.MeshBasicMaterial({map:scrT, color:'#2a3550'})); screen.position.set(-.6, 1.36, -3.14); root.add(screen);
  box(.2, .45, .45, '#161d30', .15, 1.0, -3.15); cyl(.02, .02, .4, '#2b2f3a', .25, 1.0, -2.9, 6); box(.18, .06, .12, '#ffcf8a', .25, 1.2, -2.85, {emissive:'#ffcf8a', emissiveIntensity:.6});
  box(.52, .07, .5, '#2d3e6e', -.6, .47, -1.95); box(.52, .6, .07, '#2d3e6e', -.6, .8, -1.68); cyl(.03, .03, .42, '#1c2333', -.6, .23, -1.95, 6); box(.5, .03, .06, '#1c2333', -.6, .03, -1.95);
  // bookshelf
  box(.42, 2.2, 1.4, '#4a3a2e', -3.78, 1.1, -.6); for (let s = 0; s < 4; s++) { box(.38, .04, 1.32, '#5a4636', -3.74, .35 + s * .5, -.6); let z = -1.22;
    for (let b = 0; b < 9; b++) { const w = .08 + ((s * 9 + b) * 7 % 5) / 100, hh = .3 + ((s * 5 + b * 3) % 6) / 50; if (z + w > .0) break; box(.26, hh, w, ['#4ea8ff', '#3ddc97', '#ffc857', '#ff6b6b', '#a78bfa', '#7cc6d6', '#e9eef8'][(s * 3 + b) % 7], -3.72, .37 + s * .5 + hh / 2, z + w / 2); z += w + .015 } }
  // cork board with notes
  box(.05, 1.0, 1.5, '#8a6b48', -3.98, 1.6, 1.5); [['#ffc857', 1.2], ['#7fe6b8', 1.55], ['#ff9e9e', 1.9], ['#7cc0ff', 1.3], ['#e9eef8', 1.75]].forEach(([c, z], i) => box(.02, .22, .2, c, -3.94, 1.78 - (i % 2) * .34, z));
  // mat, bottle, plant
  box(1.9, .03, .8, '#3ddc97', 1.8, .02, 1.3); box(1.7, .032, .6, '#2fb87e', 1.8, .021, 1.3); cyl(.06, .06, .28, '#4ea8ff', 2.95, .14, .75); cyl(.035, .035, .06, '#e9eef8', 2.95, .31, .75);
  cyl(.18, .14, .35, '#c9d4ec', -3.5, .18, 2.8); [[0, .62, 0, .3], [.15, .5, .1, .2], [-.12, .52, -.08, .22]].forEach(([x, y, z, r]) => { const m = new T3.Mesh(new T3.IcosahedronGeometry(r, 0), mat('#2fb87e')); m.position.set(-3.5 + x, y, 2.8 + z); m.castShadow = true; root.add(m) });
  // bed and nightstand with the alarm clock
  box(1.3, .35, 2.2, '#3b2e25', 3.15, .2, -2.45); box(1.24, .2, 2.1, '#e9eef8', 3.15, .47, -2.45); box(1.26, .22, 1.3, '#2c4a86', 3.15, .5, -2.0); box(.7, .12, .4, '#c9d4ec', 3.15, .62, -3.2); box(1.3, .8, .08, '#3b2e25', 3.15, .6, -3.52);
  box(.5, .55, .45, '#4a3a2e', 2.05, .28, -3.15); clkT = canvasTex(128, 64, drawClock); clockM = new T3.Mesh(new T3.PlaneGeometry(.2, .1), new T3.MeshBasicMaterial({map:clkT})); clockM.position.set(2.0, .66, -2.96); root.add(clockM); box(.24, .14, .08, '#161d30', 2.0, .63, -3.0); cyl(.04, .04, .2, '#4ea8ff', 2.2, .65, -3.1);
  me = person(); scene.add(me); built = true }
// ---------- the character ----------
function person() {
  const g = new T3.Group(), skin = mat('#c98d66'), hood = mat('#2f6fd8'), pants = mat('#1d2540'), shoe = mat('#e9eef8'), hair = mat('#17120f');
  const seg = (len, r, m, parent, x, y) => { const p = new T3.Group(); p.position.set(x, y, 0); const s = new T3.Mesh(new T3.CylinderGeometry(r, r * .9, len, 8), m); s.position.y = -len / 2; s.castShadow = true; p.add(s); parent.add(p); return p };
  const body = new T3.Group(); g.add(body); const hips = new T3.Group(); hips.position.y = .9; body.add(hips);
  const torso = new T3.Mesh(new T3.BoxGeometry(.46, .62, .27), hood); torso.position.y = .32; torso.castShadow = true; hips.add(torso);
  const pocket = new T3.Mesh(new T3.BoxGeometry(.3, .12, .02), mat('#2861c2')); pocket.position.set(0, .18, .14); hips.add(pocket);
  const head = new T3.Group(); head.position.y = .7; hips.add(head);
  const hd = new T3.Mesh(new T3.SphereGeometry(.15, 12, 10), skin); hd.position.y = .13; hd.castShadow = true; head.add(hd);
  const hr = new T3.Mesh(new T3.SphereGeometry(.158, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), hair); hr.position.set(0, .15, -.01); head.add(hr);
  const hoodM = new T3.Mesh(new T3.TorusGeometry(.13, .05, 6, 12), hood); hoodM.rotation.x = Math.PI / 2; hoodM.position.y = .0; head.add(hoodM);
  const band = new T3.Mesh(new T3.TorusGeometry(.152, .025, 6, 16), mat('#ff6b6b')); band.rotation.x = Math.PI / 2; band.position.y = .2; band.visible = false; head.add(band);
  const legs = [-1, 1].map(s => { const th = seg(.45, .085, pants, hips, s * .11, 0), kn = seg(.42, .075, pants, th, 0, -.45); const f = new T3.Mesh(new T3.BoxGeometry(.12, .08, .24), shoe); f.position.set(0, -.44, .05); kn.add(f); return {th, kn} });
  const arms = [-1, 1].map(s => { const sh = seg(.3, .06, hood, hips, s * .29, .57), el = seg(.28, .05, hood, sh, 0, -.3); const hn = new T3.Mesh(new T3.SphereGeometry(.055, 8, 6), skin); hn.position.y = -.3; el.add(hn); return {sh, el} });
  parts = {body, hips, head, legs, arms, band, pose:{}};
  return g }
const POSES = {stand:{y:.9}, walk:{y:.9}, sit:{y:.52, th:-1.5, kn:1.5, sh:-1.1, el:-.5}, read:{y:.9, sh:-.9, el:-1.1}, point:{y:.9, shR:-2.3}, drink:{y:.9, shR:-2.4, elR:-1.2}, train:{y:.9}, lie:{y:.62}, free:{y:.9}};
let state = 'stand', tState = 0, path = [], after = null, face = 0, wakeRun = null;
function setPose(dt, t) { const P = parts, p = POSES[state] || POSES.stand, k = 1 - Math.exp(-dt * 9), c = P.pose;
  const tgt = {y:p.y, thL:p.th || 0, thR:p.th || 0, knL:p.kn || 0, knR:p.kn || 0, shL:p.sh || 0, shR:p.shR ?? p.sh ?? 0, elL:p.el || 0, elR:p.elR ?? p.el ?? 0, lie:state === 'lie' ? -Math.PI / 2 : 0};
  if (state === 'walk') { const s = Math.sin(t * 9); tgt.thL = s * .55; tgt.thR = -s * .55; tgt.knL = Math.max(0, -s) * .7; tgt.knR = Math.max(0, s) * .7; tgt.shL = -s * .45; tgt.shR = s * .45; tgt.elL = tgt.elR = -.25 }
  if (state === 'sit') { tgt.elL = -.5 + Math.sin(t * 14) * .06; tgt.elR = -.5 + Math.cos(t * 13) * .06 }
  if (state === 'train') { const s = (1 - Math.cos(t * 2.6)) / 2; tgt.thL = tgt.thR = -1.25 * s; tgt.knL = tgt.knR = 1.9 * s; tgt.y = .9 - .36 * s; tgt.shL = tgt.shR = -1.45 * s }
  if (state === 'stand' || state === 'free') tgt.y = .9 + Math.sin(t * 2) * .006;
  for (const n in tgt) c[n] = c[n] === undefined ? tgt[n] : c[n] + (tgt[n] - c[n]) * (state === 'walk' || state === 'train' || state === 'sit' ? Math.min(1, k * 2.5) : k);
  P.hips.position.y = c.y; P.legs[0].th.rotation.x = c.thL; P.legs[1].th.rotation.x = c.thR; P.legs[0].kn.rotation.x = c.knL; P.legs[1].kn.rotation.x = c.knR;
  P.arms[0].sh.rotation.x = c.shL; P.arms[1].sh.rotation.x = c.shR; P.arms[0].el.rotation.x = c.elL; P.arms[1].el.rotation.x = c.elR; P.body.rotation.x = c.lie; P.body.position.y = .58 * c.lie / (-Math.PI / 2);
  P.head.rotation.x = state === 'sit' ? .12 : state === 'read' ? .35 : 0 }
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
const overview = () => { const a = R ? R.domElement.clientWidth / Math.max(1, R.domElement.clientHeight) : 1.6, f = a < 1 ? .93 / Math.max(.45, a) : 1; return {p:V(5.6 * f, 5.4 * f, 7.4 * f).add(V(-0.6, 0, 0)), l:V(-.35, .9, -.6)} };
function camTo(p, l, d, then) { cv = {p0:cam.position.clone(), l0:cv ? cv.l.clone() : overview().l, p, l, t:0, d:still() ? .01 : d, then} }
function camStep(dt) { if (!cv) return; cv.t = Math.min(1, cv.t + dt / cv.d); const e = cv.t < .5 ? 4 * cv.t ** 3 : 1 - (-2 * cv.t + 2) ** 3 / 2; cam.position.lerpVectors(cv.p0, cv.p, e); cam.lookAt(V(0, 0, 0).lerpVectors(cv.l0, cv.l, e)); if (cv.t >= 1) { const f = cv.then; cv.then = null; f && f() } }
const MON = {get p() { return V(-.6, 1.38, -2.45) }, get l() { return V(-.6, 1.36, -3.14) }};
function fly() { if (busy) return; busy = true; camTo(MON.p, MON.l, .9, () => { $('rmfade').classList.add('on'); setTimeout(() => { busy = false; location.hash = A.next().slice(1) }, 180) }) }
// ---------- the wake-up scene ----------
const wkKey = () => 'room-wake-' + A.today();
function wake() { let seen = false; try { seen = localStorage.getItem(wkKey()) } catch (e) {} if (seen || still()) return false;
  try { localStorage.setItem(wkKey(), '1') } catch (e) {}
  me.position.set(3.15, 0, -1.75); me.rotation.y = face = 0; state = 'lie'; here = 'bed'; screen.material.color.set('#2a3550');
  cam.position.set(4.2, 2.3, .9); cv = {p0:cam.position.clone(), l0:V(3.1, .6, -2.5), p:cam.position.clone(), l:V(3.1, .6, -2.5), t:1, d:1}; cam.lookAt(cv.l);
  $('rmskip').hidden = false; $('rmcap').textContent = `${A.wake()}. The alarm rings.`; let t = 0; const S = [
    [1.8, () => { $('rmcap').textContent = 'Up. No snooze.'; state = 'stand'; me.position.set(2.1, 0, -1.9); face = -Math.PI / 2 }],
    [2.6, () => { walkTo([[1.95, -2.55]], () => { face = Math.PI; state = 'drink'; $('rmcap').textContent = 'A glass of water first.' }) }],
    [4.6, () => { state = 'stand'; walkTo([[.6, -1.3], ST.pc.at], () => { face = Math.PI; state = 'sit'; here = 'pc'; screen.material.color.set('#ffffff'); $('rmcap').textContent = 'At the PC. The game starts.' }) }],
    [8.6, () => done()]];
  const o = overview(); camTo(o.p, o.l, 7.5);
  const done = () => { wakeRun = null; $('rmskip').hidden = true; $('rmcap').textContent = ''; if (state !== 'sit') { path = []; me.position.set(ST.pc.at[0], 0, ST.pc.at[1]); me.rotation.y = face = Math.PI; state = 'sit'; here = 'pc'; screen.material.color.set('#ffffff') } const v = overview(); camTo(v.p, v.l, .6); follow(true) };
  wakeRun = {tick:dt => { t += dt; while (S.length && t >= S[0][0]) S.shift()[1]() }, done}; return true }
// ---------- following the plan ----------
let lastBlock = '', manual = 0;
function follow(force) { const b = A.now(); hud(b); const key = b ? b.t + b.k : ''; if (wakeRun || busy) return; if (!force && (key === lastBlock || Date.now() - manual < 180000)) return; lastBlock = key;
  const k = where(b); if (k === 'free') { if (here !== 'free') { here = ''; walkTo(route([.9, -1.6]), () => { here = 'free'; face = Math.PI; state = 'free' }) } } else if (k !== here) goTo(k, false) }
function hud(b) { const L = A.level(), el = $('rmnow'); if (!el) return;
  el.innerHTML = `<span class="meta">Right now, ${A.esc(b?.clock || '')}${b?.day >= 1 && b.day <= 365 ? `, day ${b.day} of 365` : ''}</span><b>${A.esc(b?.t || 'Your day')}</b><span>${b ? `${A.esc(b.left)} left${b.next ? `. Next at ${A.esc(b.next)}` : ''}` : ''}</span><span class="rmst">Level ${L.lv} · ${L.xp} XP · ${A.streak()} ${A.streak() === 1 ? 'day' : 'days'} in a row · ${A.solved()} solved</span>` }
// ---------- labels over the places ----------
function labels() { const W = R.domElement.clientWidth, H = R.domElement.clientHeight;
  for (const k in ST) { const el = document.querySelector(`.rmtag[data-st="${k}"]`); if (!el) continue; const v = V(...ST[k].tag).project(cam); el.style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px) translate(-50%,-100%)`; el.hidden = v.z > 1 } }
// ---------- clicks ----------
const ray = () => new T3.Raycaster();
function pick(e) { const r = R.domElement.getBoundingClientRect(), m = new T3.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), rc = ray(); rc.setFromCamera(m, cam);
  const hit = rc.intersectObjects(root.children, false)[0]; if (!hit) return null; const p = hit.point;
  const near = (x, z, rx, rz) => Math.abs(p.x - x) < rx && Math.abs(p.z - z) < rz;
  if (near(-.6, -2.9, 1.3, .9) && p.y > .3) return 'pc'; if (near(-3.75, -.6, .5, .8) && p.y > .1) return 'shelf'; if (near(-3.95, 1.5, .3, .8) && p.y > 1) return 'board';
  if (near(1.8, 1.3, 1, .45) || near(2.95, .75, .15, .15)) return 'mat'; if (near(3.15, -2.45, .7, 1.15)) return 'bed';
  if (p.y < .05 && Math.abs(p.x) < 3.6 && p.z > -2.2 && p.z < 3.2) return {x:p.x, z:p.z}; return null }
function onClick(e) { if (wakeRun || busy) return; const k = pick(e); if (!k) return; manual = Date.now(); if (typeof k === 'string') return goTo(k, !!ST[k].go); here = ''; walkTo(route([k.x, k.z]), () => { state = 'free' }) }
function onMove(e) { if (phone()) return; const k = pick(e), s = typeof k === 'string'; R.domElement.style.cursor = k ? 'pointer' : ''; document.querySelectorAll('.rmtag').forEach(t => t.classList.toggle('hot', s && t.dataset.st === k)) }
// ---------- loop ----------
function frame(ms) { raf = requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.1, (ms - (last || ms)) / 1000); last = ms; clockT += dt;
  if (wakeRun) wakeRun.tick(dt); step(dt); turn(dt); setPose(dt, clockT); camStep(dt);
  if (state === 'lie' && clockM) clockM.visible = Math.floor(clockT * 2) % 2 === 0; else if (clockM) clockM.visible = true;
  R.render(scene, cam); labels() }
function light() { const s = sky(); redraw(skyT); amb.intensity = s.amb; hemi.intensity = .2 + s.amb * .4; sun.intensity = s.sun * .9; lamp.intensity = s.sun > .8 ? .15 : 1.2 }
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
  try { await A.three(); T3 = window.THREE; if (!R) { R = new T3.WebGLRenderer({antialias:!phone(), powerPreference:'high-performance'}); R.setPixelRatio(Math.min(devicePixelRatio, phone() ? 1.5 : 2)); R.shadowMap.enabled = !phone(); R.shadowMap.type = T3.PCFSoftShadowMap; cam = new T3.PerspectiveCamera(42, 1.6, .1, 60) } if (!built) build() } catch (e) { console.error(e); on = false; document.body.classList.remove('room'); A.fallback(); return }
  if (!on) return; $('rmc').append(R.domElement); R.domElement.addEventListener('click', onClick); R.domElement.addEventListener('pointermove', onMove);
  ro?.disconnect(); ro = new ResizeObserver(size); ro.observe($('rmc')); size(); light(); busy = false;
  if (!wake()) { if (prev?.startsWith('p-')) { cam.position.copy(MON.p); cam.lookAt(MON.l); cv = {p0:MON.p, l0:MON.l, p:MON.p, l:MON.l, t:1, d:1}; const o = overview(); requestAnimationFrame(() => { $('rmfade')?.classList.remove('on'); camTo(o.p, o.l, 1.1) }) }
    if (!here) { me.position.set(ST.pc.at[0], 0, ST.pc.at[1]); me.rotation.y = face = Math.PI; state = 'sit'; here = 'pc'; screen.material.color.set('#ffffff') } follow(true) }
  cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(frame); clearInterval(tick); tick = setInterval(() => { if (on) { light(); follow(false) } }, 30000) }
function hide() { if (!on) return; on = false; document.body.classList.remove('room'); cancelAnimationFrame(raf); clearInterval(tick); ro?.disconnect(); if (wakeRun) wakeRun.done(); busy = false }
return {show, hide, get on() { return on }} };
