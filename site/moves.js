/* 3D calisthenics: one jointed figure, every move is a few key poses.
   Contact points (hands, feet) are fixed targets and the elbows and knees are solved from them. */
window.Moves = (() => {
const B = {torso:.52, up:.29, fore:.26, thigh:.43, shin:.42, sh:.19, hip:.10};
const rad = d => d * Math.PI / 180;
// straight body from the ankles at a given angle
const line = (ax, ay, deg, more) => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)), l = B.thigh + B.shin - .005;
  return {p:[ax + l*c, ay + l*s], a:deg, f:[ax, ay], kp:[0,-1,0], ...more} };
const STAND = {p:[0,.925], a:90, h:[.06,.93,.26], f:[0,.08], kp:[1,0,0], ep:[-1,0,.2]};
const HANG = {p:[0,1.245], a:90, h:[0,2.3,.27], f:[-.1,.42], kp:[1,0,0], ep:[0,-1,.6]};
const PIKE = {p:[-.42,.90], a:-42, h:[0,.06,.22], f:[-.72,.10], kp:[1,-.2,0], ep:[-.4,0,1]};
const up = {h:[0,.06,.24], ep:[-1,.2,.8]};
const M = [
 {id:'incline', n:'Incline push-up', g:'Push', lv:1, on:['chest','arms','shoulders'], box:[.1,.45], sec:2.6, dose:'3 × 8–12',
  k:[line(-1.0,.10,42.5,{h:[.1,.51,.24],ep:up.ep}), line(-1.0,.10,25,{h:[.1,.51,.24],ep:up.ep})],
  cue:['Hands under the shoulders on a table or bench','Body straight from head to heels','Chest to the edge, elbows about 45° from the body'], err:'Hips sagging. Squeeze your glutes and pull the ribs down.', next:'Lower the hands: table, bench, then floor.'},
 {id:'pushup', n:'Push-up', g:'Push', lv:2, on:['chest','arms','shoulders','core'], sec:2.6, dose:'3 × 8–15',
  k:[line(-1.275,.10,21.4,up), line(-1.275,.10,3,up)],
  cue:['Hands a little wider than the shoulders','Lower in one piece until the chest nearly touches','Push the floor away and spread the shoulder blades at the top'], err:'Elbows straight out to the sides. Keep them at about 45°.', next:'3 × 15 clean, then diamond and pike push-ups.'},
 {id:'diamond', n:'Diamond push-up', g:'Push', lv:3, on:['arms','chest'], sec:2.8, dose:'3 × 6–12',
  k:[line(-1.275,.10,21.4,{h:[0,.06,.05],ep:[-1,.3,.5]}), line(-1.275,.10,4,{h:[0,.06,.05],ep:[-1,.3,.5]})],
  cue:['Thumbs and index fingers touch under the chest','Elbows slide back along the ribs','Slow down, strong up'], err:'Hands too far forward. Keep them under the chest.', next:'3 × 12, then start planche leans.'},
 {id:'pike', n:'Pike push-up', g:'Push', lv:3, on:['shoulders','arms'], sec:2.8, dose:'3 × 5–10',
  k:[PIKE, {p:[-.232,.796], a:-60, h:[0,.06,.22], f:[-.72,.10], kp:[1,-.2,0], ep:[-.4,0,1]}],
  cue:['Hips high, legs almost straight','Head travels forward and down, in front of the hands','Press back up to the same high hips'], err:'Turning it into a normal push-up. Keep the hips up.', next:'Put the feet on a box, then handstand push-ups.'},
 {id:'dip', n:'Parallel bar dip', g:'Push', lv:4, on:['chest','arms','shoulders'], bars:1.12, sec:2.8, dose:'3 × 5–12',
  k:[{p:[0,1.17],a:90,h:[0,1.15,.27],f:[-.38,.62],kp:[1,0,0],ep:[-1,0,.2]}, {p:[-.05,.86],a:68,h:[0,1.15,.27],f:[-.5,.36],kp:[1,-.2,0],ep:[-1,0,.2]}],
  cue:['Shoulders down, away from the ears','Lean forward a little and lower until the upper arms are level','Press to straight arms'], err:'Dropping too deep and fast. Stop when the shoulders feel pulled.', next:'3 × 12, then the muscle-up.'},
 {id:'row', n:'Australian row', g:'Pull', lv:1, on:['back','arms'], bar:1.02, sec:2.6, dose:'3 × 8–12',
  k:[line(-1.2,.08,16.5,{h:[0,1.02,.26],ep:[-.3,-1,.5],kp:[0,1,0],up:1}), line(-1.2,.08,34,{h:[0,1.02,.26],ep:[-.3,-1,.5],kp:[0,1,0],up:1})],
  cue:['Hang under a low bar with a straight body','Pull the chest to the bar, elbows back','Lower slowly to straight arms'], err:'Leading with the hips. The whole body moves as one.', next:'Lower the bar until you are almost flat.'},
 {id:'hang', n:'Dead hang to scapular pull', g:'Pull', lv:1, on:['back','arms'], bar:2.3, sec:2.4, dose:'3 × 20–40 s',
  k:[HANG, {...HANG, p:[-.02,1.31], a:91, f:[-.12,.49]}],
  cue:['Hang with straight arms','Without bending the elbows much, pull the shoulders down','Hold one second, relax slowly'], err:'Bending the arms. This one is for the shoulder blades.', next:'A 40 s hang, then negative pull-ups.'},
 {id:'pullup', n:'Pull-up', g:'Pull', lv:3, on:['back','arms'], bar:2.3, sec:3, dose:'4 × 3–8',
  k:[HANG, {p:[-.16,1.60],a:84,h:[0,2.3,.27],f:[-.32,.79],kp:[1,0,0],ep:[0,-1,.5]}],
  cue:['Start from a full hang','Drive the elbows down to your pockets','Chin over the bar, then lower for 3 seconds'], err:'Kicking and half range. Fewer clean reps are better.', next:'4 × 8, then chest-to-bar and muscle-up.'},
 {id:'squat', n:'Squat', g:'Legs', lv:1, on:['legs','glutes'], sec:2.6, dose:'3 × 15–20',
  k:[STAND, {p:[-.32,.42],a:58,h:[.42,.95,.18],f:[0,.08],kp:[1,.2,.2],ep:[0,-1,.2]}],
  cue:['Feet at shoulder width, toes slightly out','Sit down and back, knees follow the toes','Hips below the knees if your heels stay down'], err:'Heels lifting. Widen the stance or put a book under them for now.', next:'3 × 20, then lunges and pistol squats.'},
 {id:'lunge', n:'Split lunge', g:'Legs', lv:2, on:['legs','glutes'], sec:2.6, dose:'3 × 10 each side',
  k:[{p:[-.05,.76],a:90,h:[.0,.80,.26],f:[.45,.08],f2:[-.55,.14],kp:[.5,1,0],kp2:[.6,-.8,0],ep:[-1,0,.3]}, {p:[-.05,.44],a:88,h:[.0,.46,.26],f:[.45,.08],f2:[-.55,.14],kp:[.5,1,0],kp2:[.6,-.8,0],ep:[-1,0,.3]}],
  cue:['Long step, body upright','Back knee goes straight down, just above the floor','Push through the front heel'], err:'Front knee falling inward. Keep it over the toes.', next:'Back foot on a chair (Bulgarian split squat).'},
 {id:'pistol', n:'Pistol squat', g:'Legs', lv:5, on:['legs','glutes','core'], sec:3.2, dose:'3 × 3–6 each side',
  k:[{...STAND,h:[.5,1.35,.16],f2:[.38,.20],kp2:[1,.4,0]}, {p:[-.22,.31],a:52,h:[.55,.72,.16],f:[0,.08],f2:[.60,.24],kp:[1,.4,0],kp2:[1,.5,0],ep:[0,-1,.2]}],
  cue:['One leg forward, arms forward for balance','Lower slowly, heel stays down','Stand up without rocking'], err:'Falling into the bottom. Sit to a chair first.', next:'Hold it at the bottom for 3 seconds.'},
 {id:'bridge', n:'Glute bridge', g:'Legs', lv:1, on:['glutes','legs'], sec:2.4, dose:'3 × 15',
  k:[{p:[-.09,.12],a:0,h:[-.05,.05,.3],f:[-.5,.08],kp:[0,1,0],ep:[0,.3,1],up:1}, {p:[.004,.42],a:-35,h:[-.05,.05,.3],f:[-.5,.08],kp:[0,1,0],ep:[0,.3,1],up:1}],
  cue:['Lie on your back, heels near the hips','Lift until knees, hips and shoulders make a line','Squeeze for one second'], err:'Arching the lower back. Lift with the glutes.', next:'One leg at a time.'},
 {id:'plank', n:'Forearm plank', g:'Core', lv:1, on:['core','shoulders'], sec:3.4, dose:'3 × 30–60 s', hold:1,
  k:[line(-1.345,.10,11,{h:[.26,.05,.2],ep:[-1,-1,0]}), line(-1.345,.10,11.8,{h:[.26,.05,.2],ep:[-1,-1,0]})],
  cue:['Elbows under the shoulders','Ribs down, glutes tight, long neck','Breathe behind the brace'], err:'Hips up like a tent. Make one straight line.', next:'60 s, then hollow hold.'},
 {id:'hollow', n:'Hollow body hold', g:'Core', lv:2, on:['core'], sec:3.4, dose:'4 × 20–40 s', hold:1,
  k:[{p:[0,.11],a:14,h:[1.0,.42,.16],f:[-.80,.36],kp:[0,1,0],ep:[0,1,.3],up:1},{p:[0,.11],a:16,h:[.99,.48,.16],f:[-.79,.41],kp:[0,1,0],ep:[0,1,.3],up:1}],
  cue:['Press the lower back into the floor','Lift shoulders and legs a little','Arms by the ears, or by the hips if it is too hard'], err:'A gap under the back. Raise the legs or bend the knees.', next:'It is the shape of levers and handstands: own it for 40 s.'},
 {id:'legraise', n:'Hanging leg raise', g:'Core', lv:3, on:['core','arms'], bar:2.3, sec:3, dose:'3 × 6–12',
  k:[HANG, {p:[-.05,1.265],a:84,h:[0,2.3,.27],f:[.78,1.38],kp:[1,1,0],ep:[0,-1,.6]}],
  cue:['Hang still, shoulders active','Lift straight legs to hip height or higher','Lower slowly without swinging'], err:'Using a swing. Bend the knees rather than swing.', next:'Toes to bar.'},
 {id:'lsit', n:'L-sit', g:'Skill', lv:4, on:['core','arms','shoulders'], bars:.27, sec:3.2, dose:'5 × 10–20 s', hold:1,
  k:[{p:[-.06,.30],a:84,h:[0,.30,.27],f:[.42,.10],kp:[.5,1,0],ep:[-1,0,.2]},{p:[-.06,.34],a:84,h:[0,.30,.27],f:[.785,.38],kp:[.5,1,0],ep:[-1,0,.2]}],
  cue:['Push down hard and lock the elbows','Shoulders away from the ears','Tuck first, then one leg, then both'], err:'Shrugging. If you sink, go back to the tuck.', next:'20 s, then V-sit work.'},
 {id:'handstand', n:'Handstand', g:'Skill', lv:4, on:['shoulders','arms','core'], sec:4, dose:'10 min practice', wall:1,
  k:[PIKE, {p:[-.03,1.125],a:-88,h:[0,.06,.22],f:[-.02,1.97],kp:[-1,0,0],ep:[-.4,0,1]}],
  cue:['Fingers spread, press through them to balance','Push tall through the shoulders','Ribs in, legs together, look between the hands'], err:'A banana back. Practise with the chest facing the wall.', next:'30 s at the wall, then heel pulls away from it.'},
 {id:'lean', n:'Planche lean', g:'Skill', lv:4, on:['shoulders','core','chest'], sec:3.4, dose:'5 × 10–20 s',
  k:[line(-1.275,.10,21.4,up), line(-1.03,.10,17,up)],
  cue:['Push-up position with straight arms','Walk the shoulders past the wrists','Round the upper back and squeeze the core'], err:'Bent elbows. Lean less, stay locked.', next:'Tuck planche on parallettes.'},
 {id:'tucklever', n:'Tuck front lever', g:'Skill', lv:5, on:['back','core','arms'], bar:2.3, sec:3.6, dose:'5 × 8–15 s',
  k:[{...HANG,f:[.12,.86]}, {p:[.31,1.80],a:180,h:[0,2.3,.24],f:[.38,2.08],kp:[-1,1,0],ep:[0,-1,.6],up:1}],
  cue:['Straight arms, pull the bar towards the hips','Back level with the floor, knees to the chest','Shoulder blades down and back'], err:'Hips dropping. Shorten the hold, keep the shape.', next:'Open the knees, then one leg, then full.'},
 {id:'muscleup', n:'Muscle-up', g:'Skill', lv:6, on:['back','chest','arms','core'], bar:2.3, sec:4.4, dose:'5 × 1–3',
  k:[{...HANG,f:[.18,.42]}, {p:[-.36,1.74],a:72,h:[0,2.3,.25],f:[-.30,.92],kp:[1,0,0],ep:[-.3,-1,.3]}, {p:[-.20,2.02],a:58,h:[0,2.3,.25],f:[-.16,1.20],kp:[1,0,0],ep:[-1,.3,.3]}, {p:[-.06,2.30],a:86,h:[0,2.3,.25],f:[-.14,1.46],kp:[1,0,0],ep:[-1,0,.2]}],
  cue:['Pull high and explosively, to the lower chest','Throw the chest over the bar and turn the wrists','Finish with a straight-bar dip'], err:'One elbow first. Use a band until both turn together.', next:'Slow and strict, without a swing.'},
 // warm-up, conditioning and stretches for the daily hour
 {id:'highknees', n:'High knees', g:'Warm-up', lv:1, on:['legs','core'], sec:1.1, dose:'2 min',
  k:[{p:[0,.95],a:90,h:[.22,1.12,.2],f:[0,.10],f2:[.36,.55],kp:[1,0,0],kp2:[1,.25,0],ep:[0,-1,.3]}, {p:[0,.93],a:90,h:[.2,1.1,.2],f:[0,.09],f2:[0,.09],kp:[1,0,0],kp2:[1,0,0],ep:[0,-1,.3]}, {p:[0,.95],a:90,h:[.22,1.12,.2],f:[.36,.55],f2:[0,.10],kp:[1,.25,0],kp2:[1,0,0],ep:[0,-1,.3]}],
  cue:['Run on the spot on the balls of your feet','Knees up to hip height, one after the other','Arms pump, chest tall, land softly'], err:'Leaning back. Stay tall and bring the knee to you.', next:'Speed it up for the last 30 seconds.'},
 {id:'armcircle', n:'Arm swings and circles', g:'Warm-up', lv:1, on:['shoulders'], sec:2.4, dose:'1 min',
  k:[{...STAND,h:[.05,1.98,.34],ep:[-1,0,.6]}, {...STAND,h:[0,1.45,.76],ep:[-1,0,.6]}, {...STAND,h:[.38,1.02,.32],ep:[-1,0,.6]}],
  cue:['Stand tall, arms long','Swing from overhead, out to the sides, then down in front','Then 10 small circles each way'], err:'Shrugging. Keep the neck long and the ribs down.', next:'Make the circles slowly bigger.'},
 {id:'climber', n:'Mountain climber', g:'Conditioning', lv:2, on:['core','legs','shoulders'], sec:1.3, dose:'40 s on, 20 s off',
  k:[line(-1.275,.10,21.4,{...up,f2:[-.43,.17],kp2:[1,-1,0]}), line(-1.275,.10,21.4,{...up,f2:[-1.275,.10],kp2:[0,-1,0]}), line(-1.275,.10,21.4,{...up,f:[-.43,.17],kp:[1,-1,0],f2:[-1.275,.10],kp2:[0,-1,0]})],
  cue:['Top of a push-up, hands under the shoulders','Drive one knee towards the chest, then switch fast','Hips level with the shoulders'], err:'Hips bouncing up. Slow down until they stay level.', next:'Faster, or cross the knee to the other elbow.'},
 {id:'jumpsquat', n:'Jump squat', g:'Conditioning', lv:2, on:['legs','glutes'], sec:1.8, dose:'3 × 10',
  k:[{p:[-.30,.46],a:60,h:[.32,.95,.2],f:[0,.08],kp:[1,.2,.2],ep:[0,-1,.2]}, {...STAND,h:[.1,.95,.26]}, {p:[0,1.13],a:90,h:[0,1.55,.4],f:[.02,.30],kp:[1,0,0],ep:[-1,0,.3]}],
  cue:['Squat to just above parallel','Jump straight up, arms drive up','Land soft and quiet, knees over the toes, straight into the next rep'], err:'Landing stiff-legged. Absorb it like a spring.', next:'Hold a 2-second pause at the bottom.'},
 {id:'burpee', n:'Burpee', g:'Conditioning', lv:3, on:['legs','chest','core','arms'], sec:3.4, dose:'4 × 8',
  k:[{p:[0,1.13],a:90,h:[0,1.6,.36],f:[.02,.30],kp:[1,0,0],ep:[-1,0,.3]}, STAND, {p:[-.28,.42],a:28,h:[.42,.06,.22],f:[0,.08],kp:[1,.2,.2],ep:[-1,0,.3]}, line(-1.275,.10,21.4,up)],
  cue:['Squat and put the hands on the floor','Jump the feet back to a straight plank','Jump the feet in, stand, then jump with the arms up'], err:'Sagging hips in the plank. Keep it tight.', next:'Add a push-up at the bottom.'},
 {id:'fold', n:'Standing forward fold', g:'Stretch', lv:1, on:['legs','back'], sec:4, dose:'45 s', hold:1,
  k:[{p:[-.1,.93],a:-62,h:[.16,.16,.16],f:[0,.08],kp:[1,0,0],ep:[0,-1,.3]}, {p:[-.12,.93],a:-74,h:[.1,.1,.14],f:[0,.08],kp:[1,0,0],ep:[0,-1,.3]}],
  cue:['Feet hip width, soft knees','Fold from the hips and let the head hang','Breathe out and sink a little more each breath'], err:'Bouncing. Stay still and breathe.', next:'Straighten the knees as the hamstrings loosen.'},
 {id:'hipflexor', n:'Kneeling hip flexor stretch', g:'Stretch', lv:1, on:['legs','glutes'], sec:4, dose:'45 s each side', hold:1,
  k:[{p:[-.08,.46],a:90,h:[.12,.52,.24],f:[.45,.08],f2:[-.55,.14],kp:[.5,1,0],kp2:[.6,-.8,0],ep:[-1,0,.3]}, {p:[.04,.44],a:92,h:[.18,.50,.24],f:[.45,.08],f2:[-.55,.14],kp:[.5,1,0],kp2:[.6,-.8,0],ep:[-1,0,.3]}],
  cue:['Kneel in a lunge, back knee on a soft surface','Squeeze the back glute and tuck the pelvis under','Shift forward until the front of the back hip stretches'], err:'Arching the lower back. Tuck and squeeze first.', next:'Reach the same-side arm overhead.'},
 {id:'cobra', n:'Cobra stretch', g:'Stretch', lv:1, on:['core','back'], sec:4, dose:'45 s', hold:1,
  k:[{p:[0,.11],a:14,h:[.38,.05,.24],f:[-.84,.05],kp:[0,-1,0],ep:[-1,0,.3]}, {p:[0,.11],a:30,h:[.38,.05,.24],f:[-.84,.05],kp:[0,-1,0],ep:[-1,0,.3]}],
  cue:['Lie face down, hands under the shoulders','Press up slowly, hips stay on the floor','Shoulders down, look forward, breathe'], err:'Pinching the lower back. Come up only as far as is comfortable.', next:'Straighten the arms a little more over the weeks.'},
 {id:'deepsquat', n:'Deep squat hold', g:'Stretch', lv:1, on:['legs','glutes'], sec:4, dose:'1 min', hold:1,
  k:[{p:[-.2,.30],a:72,h:[.28,.70,.06],f:[0,.08],kp:[1,.2,.3],ep:[0,-1,.6]}, {p:[-.18,.28],a:76,h:[.28,.72,.06],f:[0,.08],kp:[1,.2,.3],ep:[0,-1,.6]}],
  cue:['Feet a little wider than the hips, toes out','Sit all the way down, heels on the floor','Elbows push the knees out, chest up'], err:'Heels lifting. Hold onto a door frame or raise the heels on a book.', next:'Hold 2 minutes and rock gently side to side.'}
];
const mix = (a, b, t) => a.map((v, i) => v + ((b[i] ?? v) - v) * t);
function pose(m, u) { // u 0..1 forward through the key poses
  const n = m.k.length - 1, x = Math.min(n - 1e-6, u * n), i = Math.floor(x), t = x - i, A = m.k[i], C = m.k[i + 1], z = v => v.length < 3 ? [...v, 0] : v;
  const g = k => mix(z(A[k]), z(C[k]), t);
  return {p:g('p'), a:A.a + (C.a - A.a) * t, h:g('h'), f:g('f'), f2:A.f2 ? mix(z(A.f2), z(C.f2), t) : null, kp:g('kp'), kp2:A.kp2 ? mix(z(A.kp2), z(C.kp2), t) : null, ep:g('ep'), face:C.up && m.k[0].up ? 1 : 0};
}
class Stage {
  constructor(el) {
    const T = window.THREE; this.el = el; this.playing = true; this.speed = 1; this.t = 0; this.yaw = .75; this.pitch = .18; this.ok = false;
    try { this.r = new T.WebGLRenderer({antialias:true, alpha:true}); } catch (e) { return }
    this.ok = true; this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); el.appendChild(this.r.domElement);
    this.r.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
    this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(32, 1, .1, 30);
    this.s.add(new T.HemisphereLight(0xffffff, 0x0d1311, .95)); const d = new T.DirectionalLight(0xffffff, .75); d.position.set(2, 4, 3); this.s.add(d);
    const mat = c => new T.MeshStandardMaterial({color:c, roughness:.62, metalness:.05});
    this.skin = mat(0x6f8c80); this.hot = mat(0xff7f5e); this.dark = mat(0x3b4d45); this.glass = new T.MeshBasicMaterial({color:0x777777, transparent:true, opacity:.16, depthWrite:false});
    const floor = new T.Mesh(new T.CircleGeometry(1.9, 48), new T.MeshStandardMaterial({color:0x101a17, roughness:1})); floor.rotation.x = -Math.PI / 2; this.s.add(floor);
    const ring = new T.Mesh(new T.RingGeometry(1.86, 1.9, 48), new T.MeshBasicMaterial({color:0x2f6f55})); ring.rotation.x = -Math.PI / 2; ring.position.y = .002; this.s.add(ring);
    this.body = {}; const cap = (name, r1, r2) => { const g = new T.Group(); g.add(new T.Mesh(new T.CylinderGeometry(r2, r1, 1, 18, 1), this.skin)); const a = new T.Mesh(new T.SphereGeometry(r1, 18, 12), this.skin), b = new T.Mesh(new T.SphereGeometry(r2, 18, 12), this.skin); g.add(a, b); this.s.add(g); this.body[name] = g; };
    for (const s of ['R', 'L']) { cap('up' + s, .052, .043); cap('fore' + s, .042, .032); cap('thigh' + s, .078, .056); cap('shin' + s, .054, .037); cap('foot' + s, .038, .03); cap('hand' + s, .034, .028); cap('delt' + s, .062, .058); cap('glute' + s, .088, .08); }
    cap('core', .105, .12); cap('chest', .125, .135); cap('back', .10, .11); cap('neck', .045, .045);
    this.head = new T.Mesh(new T.SphereGeometry(.105, 24, 18), this.skin); this.head.scale.set(.92, 1.15, .95); this.s.add(this.head);
    this.props = new T.Group(); this.s.add(this.props);
    let drag = null; const c = this.r.domElement;
    c.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing' });
    c.addEventListener('pointermove', e => { if (!drag) return; this.yaw -= (e.clientX - drag[0]) * .01; this.pitch = Math.max(-.05, Math.min(1.2, this.pitch + (e.clientY - drag[1]) * .006)); drag = [e.clientX, e.clientY]; this.draw() });
    const end = () => { drag = null; c.style.cursor = 'grab' }; c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); this.size();
    let last = performance.now(); const loop = now => { if (!el.isConnected) { this.stop(); return } this.raf = requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now; if (this.playing && this.m && !document.hidden) { this.t += dt * this.speed; this.draw() } }; this.raf = requestAnimationFrame(loop);
  }
  stop() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.r.dispose() }
  size() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.draw() }
  set(m) { this.m = m; this.t = 0; const T = window.THREE, P = this.props; while (P.children.length) P.remove(P.children[0]);
    const box = (w, h, d, x, y, z, mat) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mat || this.dark); b.position.set(x, y, z); P.add(b) };
    const rod = (len, x, y, z, ax) => { const c = new T.Mesh(new T.CylinderGeometry(.018, .018, len, 14), this.dark); c.position.set(x, y, z); if (ax === 'z') c.rotation.x = Math.PI / 2; if (ax === 'x') c.rotation.z = Math.PI / 2; P.add(c) };
    if (m.bar) { rod(1.5, 0, m.bar, 0, 'z'); rod(m.bar, 0, m.bar / 2, .75); rod(m.bar, 0, m.bar / 2, -.75) }
    if (m.bars) for (const z of [.27, -.27]) { const l = m.bars > .6 ? 1.1 : .4; rod(l, 0, m.bars, z, 'x'); rod(m.bars, l / 2 - .03, m.bars / 2, z); rod(m.bars, -l / 2 + .03, m.bars / 2, z) }
    if (m.box) box(.5, m.box[1], .9, m.box[0] + .12, m.box[1] / 2, 0);
    if (m.wall) box(.03, 2.1, 1.2, .24, 1.05, 0, this.glass);
    const parts = {chest:['chest'], back:['back', 'chest'], core:['core'], shoulders:['deltR', 'deltL'], arms:['upR', 'upL', 'foreR', 'foreL'], legs:['thighR', 'thighL', 'shinR', 'shinL'], glutes:['gluteR', 'gluteL']};
    const hot = new Set(m.on.flatMap(k => parts[k])); for (const k in this.body) this.body[k].children.forEach(c => c.material = hot.has(k) ? this.hot : this.skin);
    let lo = 9, hi = 0, x0 = 9, x1 = -9; for (const k of m.k) for (const q of [k.p, k.h, k.f, [k.p[0] + .8 * Math.cos(rad(k.a)), k.p[1] + .8 * Math.sin(rad(k.a))]]) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]) }
    this.mid = [(x0 + x1) / 2, (Math.min(lo, .0) + hi) / 2 + .03]; this.span = [x1 - x0, hi]; P.position.x = 0; this.draw() }
  phase() { if (this.fixed != null) return this.fixed; const u = (this.t / this.m.sec) % 1; const e = v => v * v * (3 - 2 * v); return this.m.hold ? .5 - .5 * Math.cos(u * 2 * Math.PI) : u < .42 ? e(u / .42) : u < .52 ? 1 : u < .92 ? 1 - e((u - .52) / .4) : 0 }
  seg(name, a, b) { const T = window.THREE, g = this.body[name], A = new T.Vector3(...a), D = new T.Vector3(...b).sub(A), l = Math.max(.001, D.length()); g.position.copy(A); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), D.normalize()); const [c, s0, s1] = g.children; c.scale.y = l; c.position.y = l / 2; s1.position.y = l }
  ik(r, t, a, b, pole) { const T = window.THREE, R = new T.Vector3(...r), D = new T.Vector3(...t).sub(R), l = Math.min(D.length(), a + b - .001), n = D.normalize(), x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)); const q = new T.Vector3(...pole); q.addScaledVector(n, -q.dot(n)); if (q.lengthSq() < 1e-6) q.set(0, 0, 1); q.normalize();
    const mid = R.clone().addScaledVector(n, x).addScaledVector(q, h), end = R.clone().addScaledVector(n, l); return [mid.toArray(), end.toArray()] }
  draw() { if (!this.m || !this.ok) return; const q = pose(this.m, this.phase()), c = Math.cos(rad(q.a)), s = Math.sin(rad(q.a)), P = q.p, S = [P[0] + B.torso * c, P[1] + B.torso * s, 0];
    const front = q.face ? [-s, c] : [s, -c]; // chest side of the spine
    for (const [k, z] of [['R', 1], ['L', -1]]) { const sh = [S[0], S[1], z * B.sh], hp = [P[0], P[1], z * B.hip], ft = k === 'L' && q.f2 ? q.f2 : q.f, kp = k === 'L' && q.kp2 ? q.kp2 : q.kp;
      const [el, wr] = this.ik(sh, [q.h[0], q.h[1], z * q.h[2]], B.up, B.fore, [q.ep[0], q.ep[1], z * q.ep[2]]); this.seg('up' + k, sh, el); this.seg('fore' + k, el, wr);
      const hd = [wr[0] - el[0], wr[1] - el[1], wr[2] - el[2]], floor = wr[1] < .1; this.seg('hand' + k, wr, floor ? [wr[0] + .08, wr[1] - .02, wr[2]] : [wr[0] + hd[0] * .2, wr[1] + hd[1] * .2, wr[2] + hd[2] * .2]);
      const [kn, an] = this.ik(hp, [ft[0], ft[1], z * (B.hip + .01)], B.thigh, B.shin, [kp[0], kp[1], z * (kp[2] || 0)]); this.seg('thigh' + k, hp, kn); this.seg('shin' + k, kn, an);
      const sx = an[0] - kn[0], sy = an[1] - kn[1], L = Math.hypot(sx, sy) || 1; let fx, fy; if (an[1] < .2 && Math.abs(sy) > .6 * L) { fx = .15; fy = an[1] > .11 ? -.09 : -.035 } else if (an[1] < .16) { fx = q.face ? -.03 : .03; fy = q.face ? .15 : -.07 } else { const f = q.a < -45 ? .9 : .5; fx = sx / L * .14 * f + (q.a < -45 ? 0 : -sy / L * .10); fy = sy / L * .14 * f + (q.a < -45 ? 0 : sx / L * .10) } this.seg('foot' + k, an, [an[0] + fx, an[1] + fy, an[2]]);
      this.seg('delt' + k, sh, [sh[0] - c * .03, sh[1] - s * .03, sh[2] * .92]); this.seg('glute' + k, [hp[0] - front[0] * .03, hp[1] - front[1] * .03, hp[2] * .8], [hp[0] + c * .05 - front[0] * .03, hp[1] + s * .05 - front[1] * .03, hp[2] * .8]) }
    const at = (d, f) => [P[0] + c * d + front[0] * f, P[1] + s * d + front[1] * f, 0]; this.seg('core', at(.04, 0), at(.26, .01)); this.seg('chest', at(.30, .015), at(.45, .02)); this.seg('back', at(.30, -.05), at(.46, -.045)); this.seg('neck', at(.5, 0), at(.62, .01)); const H = at(.72, .03); this.head.position.set(...H); this.head.quaternion.setFromUnitVectors(new window.THREE.Vector3(0, 1, 0), new window.THREE.Vector3(c, s, 0));
    const a = this.cam.aspect, need = Math.max(this.span[1] + .45, (this.span[0] + .7) / Math.min(a, 1.7)), dist = need / 2 / Math.tan(rad(16)) + .6, cp = Math.cos(this.pitch); this.cam.position.set(this.mid[0] + dist * cp * Math.sin(this.yaw), this.mid[1] + dist * Math.sin(this.pitch) + .05, dist * cp * Math.cos(this.yaw)); this.cam.lookAt(this.mid[0], this.mid[1], 0); this.r.render(this.s, this.cam) }
}
const VID = {"incline":"cfns5VDVVvk","pushup":"IODxDxX7oi4","diamond":"kGhDnFwMY3E","pike":"XckEEwa1BPI","dip":"133lrcsQKC8","row":"5W8F6MzZ8Rk","hang":"-ZIpSoTRsuE","pullup":"eGo4IYlbE5g","squat":"8uoaYwS6iFM","lunge":"la0pLPq-3A8","pistol":"vq5-vdgJc0I","bridge":"X_IGw8U_e38","plank":"6LqqeBtFn9M","hollow":"Xk-JcNj6lfY","legraise":"2n4UqRIJyk4","lsit":"HxDP7SqggpI","handstand":"QezdZIqmd1k","lean":"wKV5zVJTYBo","tucklever":"lkGhntOoLNk","muscleup":"_eQ2gw_Gg5Y","highknees":"QPfOZ0e30xg","armcircle":"UVMEnIaY8aU","climber":"cnyTQDSE884","jumpsquat":"tZjZxrAeVjg","burpee":"qLBImHhCXSw","fold":"goN4rWbQUn4","hipflexor":"34SlL-PPCWQ","cobra":"JDcdhTuycOI","deepsquat":"IHApHfNA2Ag"}; M.forEach(m => m.vid = VID[m.id]);
return {list:M, Stage};
})();
