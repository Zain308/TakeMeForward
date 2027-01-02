'use strict';
/* Day, Year and Future me.
   Day: all 1440 minutes of a date as blocks on a 24-hour wheel, with a live "now", a check-in and habits.
   Year: 365 days from the start date, in 4 phases, 12 months and 52 weeks, filled from the real problem queue.
   Future me: where the plan takes you on any day, next to where your own logged pace is going. */
window.Life = A => {
const {esc} = A;
const pad = n => String(n).padStart(2, '0');
const hm = m => { m = ((m % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}:${pad(m % 60)}` };
const toM = s => { const [h, n] = String(s || '0:0').split(':').map(Number); return ((h || 0) * 60 + (n || 0)) % 1440 };
const dur = d => d >= 60 ? `${Math.floor(d / 60)} h${d % 60 ? ' ' + d % 60 + ' min' : ''}` : d + ' min';
const nowM = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() };
const C = () => A.S.cfg;
const REDUCE = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- the parts of a human day ----------
const CAT = {sleep:['Sleep', '#26384d'], exam:['Exams', '#f0a04b'], dev:['DevWeekends', '#8fd16a'], gsoc:['GSoC', '#a78bfa'], dc:['DataCamp', '#d7e36a'], own:['Your time', '#4a5a7a'], study:['Study', '#3ddc97'], body:['Body', '#4ea8ff'], food:['Food', '#ffc857'], care:['Self care', '#7cc6d6'], work:['Classes', '#3a4f7c'], mind:['Mind', '#b9a6f0'], people:['People', '#f29bb3'], pray:['Prayer', '#e9e1c9']};
const onC = k => { const h = CAT[k][1], v = i => parseInt(h.slice(i, i + 2), 16); return v(1) * .299 + v(3) * .587 + v(5) * .114 > 140 ? '#0a1428' : '#f4f7ff' };
// minutes after the study routine ends, length, part, name, what to do, which ones change by weekday
const AFTER = [
 [0, 60, 'body', 'Exercise', '', 'move'],
 [60, 20, 'care', 'Shower and get ready', 'Lay out what you need for the day. Bag packed, bottle filled.', 'shower'],
 [80, 25, 'food', 'Breakfast', 'Protein first: eggs, yogurt, daal or chana, plus a fruit and a glass of water.'],
 [105, 15, 'care', 'Morning daylight', 'Outside in daylight, phone in the pocket. It sets your body clock for tonight.'],
 [120, 240, 'work', 'Classes', 'Sit near the front, notes by hand, one question per class. Phone in your bag.', 'work'],
 [360, 45, 'food', 'Lunch and a walk', 'Half the plate vegetables, a quarter protein, a quarter rice or roti. Walk 10 minutes after.'],
 [405, 195, 'work', 'Classes, then assignments', 'Finish today\'s assignment before you leave campus. Water every hour.', 'work'],
 [600, 20, 'care', 'Reset', 'Snack and water, then a 15-minute nap or a short walk. No scrolling.'],
 [620, 30, 'mind', 'Read', '20 pages of a real book, away from screens.', 'read'],
 [650, 60, 'people', 'Family and friends', 'Talk, help at home, call someone you miss. Screens away.'],
 [710, 30, 'food', 'Dinner', 'Light and early, at least 2 hours before bed.'],
 [740, 40, 'study', 'Engineering lesson', 'Today\'s lesson from Learn and its task. Moved here so the morning has room for English.'],
 [780, 20, 'people', 'Free time', 'Games, a show, friends. Guilt-free, then screens off.'],
 [800, 15, 'mind', 'Close the loop', 'Check in below, write 3 lines in a journal, pick tomorrow\'s first problem.', 'close'],
 [815, 40, 'care', 'Wind down', 'Screens off. Stretch 10 minutes, wash, put out clothes and water for the morning.']];
const SLEEP_AT = 855;
// date ranges: exam weeks, then DevWeekends and GSoC (after the 7:00 shower everything else gives way)
const EXAM = ['2027-01-01', '2027-01-11'];
const phaseOf = d => !d || d < EXAM[0] ? 'uni' : d <= EXAM[1] ? 'exam' : 'gsoc';
const AFTER_P = {
 exam:[[0, 60, 'body', 'Exercise', '', 'move'], [60, 15, 'care', 'Shower', '', 'shower'], [75, 705, 'exam', 'Exam preparation', 'Exams until 11 January.', '']],
 gsoc:[[0, 60, 'body', 'Exercise', '', 'move'], [60, 15, 'care', 'Shower', '', 'shower'], [75, 225, 'dev', 'DevWeekends', 'Cover the DevWeekends work.', ''], [300, 600, 'gsoc', 'GSoC', 'Google Summer of Code: your contribution work.', 'gsoc'], [900, 15, 'care', 'Wind down', 'Screens off, wash, put out water and clothes for the morning.', '']]};
const SLEEP_P = {gsoc:915};
// cold finish to the shower: 30 s from 1 January, 15 s more each week, up to 2 minutes
const COLD0 = '2027-01-01';
const coldS = d => Math.min(120, 30 + 15 * Math.max(0, Math.floor((A.toD(d) - A.toD(COLD0)) / 6048e5)));
function coldText(d) { const s = coldS(d), sun = A.toD(d).getDay() === 0, t = sun ? Math.min(180, s * 2) : s, f = x => x >= 60 ? (x % 60 ? Math.floor(x / 60) + ' min ' + x % 60 + ' s' : x / 60 + ' min') : x + ' s';
  return sun ? `Rest day, so the cold can be longer: warm first, then ${f(t)} cold. Dress warmly straight after.` : `Warm shower, then end with ${f(t)} cold: legs and arms first, chest, head last. Breathe out slowly. Warm water after training protects muscle growth; the short cold finish wakes you up. Skip the cold if you are ill or have a heart problem.` }
const REST = {0:['Long walk', '45 minutes outside. No headphones for the first 10.'], 2:['Easy cardio and mobility', 'Brisk walk or easy jog for 30 minutes at a pace where you can still talk. Then 10 minutes of hips, shoulders and wrists.'], 4:['Easy cardio and mobility', 'Brisk walk or easy jog for 30 minutes. Then 10 minutes of hips, shoulders and wrists.'], 6:['Skill practice', 'Wall handstand and dead hangs for 20 minutes, then a 20-minute walk.']};
const PRAY = [['Fajr', '05:30', 20], ['Dhuhr', '12:30', 15], ['Asr', '15:50', 15], ['Maghrib', '17:35', 15], ['Isha', '19:00', 15]];
// habits, and the month of the year each one joins the stack
const HAB = [['bed', 'In bed on time', 1], ['phone', 'No phone in the first hour', 1], ['read', 'Read 20 pages', 1], ['pray', 'Prayed on time', 1], ['water', 'All my glasses of water (Body page)', 1], ['light', '10 minutes of daylight', 2], ['protein', 'Protein at every meal', 3], ['walk', '8,000 steps', 4], ['journal', '3 lines in a journal', 5], ['nosugar', 'No sugary drinks or junk food', 6], ['people', 'Real time with family or friends', 7], ['teach', 'Explained one thing I learned to someone', 8], ['money', 'Wrote down what I spent', 9]];
const MOOD = ['Low', 'Meh', 'Okay', 'Good', 'Great'];
const PHASE = [
 ['Foundation', 'Habits that hold, Python and shell, and the first ladder topics.', 'Sleep on time every night, train 3 times a week, ladder topics 1 to 5: arrays to prefix sums.'],
 ['Strength', 'First tools and services you ship yourself.', 'First 5 pull-ups, a tool and a service on GitHub, ladder topics 6 to 10: sorting to backtracking.'],
 ['Build', 'Real systems: design, RAG, Kubernetes, open source.', 'A RAG system over your notes, a service on Kubernetes, a merged pull request, ladder topics 11 to 16: trees to union find.'],
 ['Launch', 'Your capstone agent, interviews, and real users.', 'Capstone live with 10 users, mock interview days, the ladder through dynamic programming, tries and bits.']];
const PROJ = [
 'Set up: GitHub, VS Code, Python and your notes repo. Push every day.',
 'Small scripts: a file renamer and a CSV report in Python, with tests.',
 'Boss Solo run: 3 unseen easy problems in 45 minutes.',
 'Boss Ship a tool: a command-line tool on GitHub with a README and 10 tests.',
 'Boss First service: your notes API with a database, Docker and a green CI run. Boss Pressure: 2 medium problems in 50 minutes, aloud.',
 'Boss Architect: design a URL shortener aloud in 35 minutes, then build it.',
 'Boss Smart system: RAG over your own notes, 80% right on 30 questions.',
 'Boss On call: your service on Kubernetes with monitoring, broken and rolled back in 5 minutes.',
 'Boss Trusted: a pull request merged in an open-source project you do not own.',
 'Capstone: build your AI agent with LangGraph, MCP and tests.',
 'Boss The full loop: a mock interview day every week.',
 'Boss Beast: your capstone is live and 10 real people have used it. Then write next year\'s plan.'];
const BOSSM = {1:3, 2:4, 3:5, 4:5, 5:6, 6:7, 7:8, 8:9, 9:11, 10:12}; // boss number → month it is planned for
const BODY = [['Base', 'Clean push-ups 3 × 15, a 60-second plank, slow negative pull-ups.'], ['Strength', 'First 5 strict pull-ups, 10 dips, pistol squat to a box.'], ['Control', '10 pull-ups, a 10-second L-sit, 30 seconds of wall handstand.'], ['Skills', 'Tuck front lever, freestanding handstand tries, muscle-up drills.']];

// ---------- dates ----------
const start = () => C().start || '2027-01-11';
const dayN = d => A.gap(start(), d) + 1;
const endD = () => A.plus(start(), 364);
const monthOf = d => { const a = A.toD(start()), b = A.toD(d); return Math.max(1, Math.min(12, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1)) };
const prayOn = () => C().pray?.on ?? true;
const prayT = () => PRAY.map((p, i) => [p[0], C().pray?.t?.[i] || p[1], p[2]]);

// ---------- one day ----------
function base(date = A.today()) { const ph = phaseOf(date);
  const c = C().life; if (Array.isArray(c) && c.length && (C().lifev === 2 || c.some(b => /english/i.test(b.t || '')))) return c.map(b => ({s:toM(b.s), d:Math.max(1, Math.min(1440, +b.d || 0)), t:String(b.t || ''), x:String(b.x || ''), k:CAT[b.k] ? b.k : 'care', v:b.v || ''}));
  const W = toM(A.wake()), st = A.steps(), out = st.map(([m, a, c], j) => ({s:(W + +m) % 1440, d:Math.max(5, (st[j + 1]?.[0] ?? +m + 5) - m), t:a, x:c, k:'study', v:''}));
  const E = W + (+st.at(-1)?.[0] || 180) + 5; (AFTER_P[ph] || AFTER).forEach(([o, d, k, t, x, v]) => out.push({s:(E + o) % 1440, d, k, t, x, v:v || ''}));
  if (ph === 'gsoc' && A.datacamp?.slot(date)) { const g = out.find(b => b.v === 'gsoc'); if (g) g.d -= 60; out.push({s:(E + 840) % 1440, d:60, k:'dc', t:'DataCamp', x:'One AI engineer course, coding every exercise yourself.', v:'dc'}) }
  if (ph === 'exam' && A.datacamp?.slot(date)) { const o = (E + 780) % 1440, dc = (E + 840) % 1440, o2 = (E + 900) % 1440; out.push({s:o, d:60, k:'own', t:'Your own time', x:'Yours to plan.', v:''}, {s:dc, d:60, k:'dc', t:'DataCamp', x:'One AI engineer course, coding every exercise yourself.', v:'dc'}, {s:o2, d:(W - o2 + 1440) % 1440 || 1440, k:'own', t:'Your own time', x:'Yours to plan, until the 3:00 start.', v:''}); return out }
  if (ph === 'exam') { const o = (E + 780) % 1440; out.push({s:o, d:(W - o + 1440) % 1440 || 1440, k:'own', t:'Your own time', x:'Yours to plan, until the 3:00 start.', v:''}); return out }
  if (ph === 'gsoc') out.push({s:(E + 450) % 1440, d:20, k:'care', t:'Power nap (optional)', x:'After lunch, 20 minutes with an alarm. Lie down, eyes closed. Longer than 25 minutes leaves you groggy.', v:'', a:1});
  const sl = (E + (SLEEP_P[ph] ?? SLEEP_AT)) % 1440; out.push({s:sl, d:(W - sl + 1440) % 1440 || 1440, k:'sleep', t:'Sleep', x:'Dark, cool and quiet room. Phone charging outside the bed.', v:''}); return out }
function dress(b, date) {
  const wd = A.toD(date).getDay(), r = {...b};
  if (b.v === 'move') { const w = {1:'A', 3:'B', 5:'C'}[wd];
    if (A.workout) Object.assign(r, A.workout.dayText(date));
    else if (w) { r.t = 'Workout ' + w } else { const [t, x] = REST[wd] || REST[2]; r.t = t; r.x = x } }
  if (date === A.today() && A.mode?.() === 'L') { const sl = A.S.log[date]?.q?.sl;
    if (/^problem 2$/i.test(b.t)) Object.assign(r, {t:'Review, light day', x:'Re-solve one due problem from memory instead of a new one. A tired brain learns less from a new hard problem.'});
    if (b.v === 'move' && sl !== undefined && sl < 6) Object.assign(r, {t:'Mobility, light day', x:'You slept little, so no hard training: 15 minutes of easy mobility and a walk in daylight.'});
    if (b.v === 'close') r.x = 'Check in, then go to bed on time. Tonight matters more than anything else on the list.' }
  if (b.v === 'shower') r.x = coldText(date);
  if (b.v === 'gsoc' && A.gsoc) Object.assign(r, A.gsoc.dayText(date));
  if (b.v === 'dc' && A.datacamp) Object.assign(r, A.datacamp.dayText(date));
  if (b.v === 'read') { const n = A.libNow?.(); if (n) r.x = `${n.t}, ${n.by}. Then do its task: ${n.task}` }
  if (b.v === 'work' && wd === 6) Object.assign(r, {t:'Build your project', x:PROJ[monthOf(date) - 1]});
  if (b.v === 'work' && wd === 0) Object.assign(r, {t:'Rest and family', x:'Errands, family, a game, a nap. Rest is part of the plan, not a break from it.', k:'people'});
  if (b.v === 'close' && wd === 0) Object.assign(r, {t:'Weekly review', x:'Open the Year page. Score the week out of 10, pick next week\'s one focus, write it in your journal.', d:Math.max(b.d, 30)});
  return r }
function day(date) { const out = base(date).map(b => dress(b, date)); if (prayOn()) prayT().forEach(([n, t, d]) => out.push({s:toM(t), d, k:'pray', t:n, x:'Stop what you are doing, pray, then come back to the same task.', v:'', a:1})); (A.contests?.(date) || []).forEach(c => out.push({...c, k:'study', v:'', a:1})); return out.sort((a, b) => a.s - b.s || b.d - a.d) }
const inside = (b, m) => (m - b.s + 1440) % 1440 < b.d;
function nowOf(list, m) { const cur = list.filter(b => inside(b, m)).sort((a, b) => a.d - b.d)[0] || null, next = list.filter(b => b !== cur && b.s !== m).sort((a, b) => (a.s - m + 1440) % 1440 - (b.s - m + 1440) % 1440)[0] || null; return {cur, next} }
function cover(list) { const own = new Array(1440).fill(null); list.filter(b => !b.a).forEach(b => { for (let i = 0; i < b.d; i++) own[(b.s + i) % 1440] ||= b.k }); const by = {}; own.forEach(k => { by[k || 'free'] = (by[k || 'free'] || 0) + 1 }); list.filter(b => b.a).forEach(b => by.pray = (by.pray || 0) + b.d); return by }
const bkey = b => b.s + '-' + b.t.slice(0, 12);

// ---------- what is scheduled on a date ----------
let schedCache = null;
function sched() {
  const T = A.today(), key = [T, A.ver?.() ?? Date.now()].join(); if (schedCache?.key === key) return schedCache.m;
  const m = new Map(), q = A.queue(), les = A.LS.order.filter(i => !A.learn().l[i]), cl = q.filter(i => A.coreTopic.has(i)).length; let k = 0;
  for (let d = 0; d < 400; d++) { const n = d === 0 ? Math.max(0, A.goal() - A.doneToday().length) : k < cl ? A.pace() : 3; m.set(A.plus(T, d), {p:(d === 0 ? A.doneToday() : []).concat(q.slice(k, k + n)), l:les[d] ? [les[d]] : []}); k += n }
  for (const i of A.allIds()) { const d = A.S.t[i]; if (A.S.p[i] && d && d < T) (m.get(d) || m.set(d, {p:[], l:[]}).get(d)).p.push(i) }
  for (const [i, d] of Object.entries(A.learn().l)) if (d < T && A.LES.has(i)) (m.get(d) || m.set(d, {p:[], l:[]}).get(d)).l.push(i);
  schedCache = {key, m}; return m }
const on = d => sched().get(d) || {p:[], l:[]};

// ---------- wheel ----------
const ang = m => m / 1440 * Math.PI * 2 - Math.PI / 2, pt = (m, r) => [200 + r * Math.cos(ang(m)), 200 + r * Math.sin(ang(m))];
function arc(s, d, r0, r1) { d = Math.min(d, 1439.9); const [a, b] = pt(s, r1), [c, e] = pt(s + d, r1), [f, g] = pt(s + d, r0), [h, i] = pt(s, r0), L = d > 720 ? 1 : 0; return `M${a},${b}A${r1},${r1} 0 ${L} 1 ${c},${e}L${f},${g}A${r0},${r0} 0 ${L} 0 ${h},${i}Z` }
function wheel(list, m, live) {
  let s = `<circle cx="200" cy="200" r="178" fill="#ffffff0a" stroke="#262626"/>`;
  list.filter(b => !b.a).forEach(b => { s += `<path d="${arc(b.s, b.d, 118, 170)}" fill="${CAT[b.k][1]}" stroke="#0a1428" stroke-width="2"><title>${hm(b.s)} ${esc(b.t)}, ${dur(b.d)}</title></path>`; if (b.d >= 90) { const [x, y] = pt(b.s + b.d / 2, 144); s += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="600" fill="${onC(b.k)}">${{care:'Care', work:'Classes'}[b.k] || CAT[b.k][0]}</text>` } });
  list.filter(b => b.a).forEach(b => { s += `<path d="${arc(b.s, b.d, 174, 186)}" fill="${CAT.pray[1]}"><title>${hm(b.s)} ${esc(b.t)}</title></path>` });
  for (let h = 0; h < 24; h += 3) { const [x, y] = pt(h * 60, 100); s += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" fill="#a3a3a3">${h}:00</text>` }
  if (live) { const [x, y] = pt(m, 192), [a, b] = pt(m, 64); s += `<line x1="${a}" y1="${b}" x2="${x}" y2="${y}" stroke="#4ea8ff" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="6" fill="#4ea8ff"/>` }
  s += `<text x="200" y="${live ? 211 : 208}" text-anchor="middle" font-size="${live ? 30 : 22}" font-weight="800" fill="#f4f7ff" font-family="Sora,sans-serif">${live ? hm(m) : '24 hours'}</text>`;
  return `<svg viewBox="0 0 400 400" role="img" aria-label="Your day as a 24-hour wheel, midnight at the top">${s}</svg>` }
function nowBox(list, date, live) {
  if (!live) { const by = cover(list); return `<span class="sub">The plan for ${A.nice(date)}</span><h2>${dur(by.study || 0)} of study, ${dur(by.sleep || 0)} of sleep</h2><p>${list.length} blocks. Each one has a time, a length and what to do.</p>` }
  const m = nowM(), {cur, next} = nowOf(list, m); if (!cur) return `<span class="sub">Right now, ${hm(m)}</span><h2>Free time</h2><p>Nothing is planned here.${next ? ` Next at ${hm(next.s)}: <b>${esc(next.t)}</b>` : ''}</p>`;
  const gone = (m - cur.s + 1440) % 1440, left = cur.d - gone;
  return `<span class="sub">Right now, ${hm(m)}</span><h2>${esc(cur.t)}</h2><p>${hm(cur.s)} to ${hm(cur.s + cur.d)}, <b>${dur(left)} left</b></p><div class="bar"><i style="width:${gone / cur.d * 100}%"></i></div><p>${esc(cur.x)}</p>${next ? `<p class="sub">Next at ${hm(next.s)}: <b>${esc(next.t)}</b></p>` : ''}` }

// ---------- check-in ----------
const habits = d => HAB.filter(h => h[2] <= monthOf(d) && (h[0] !== 'pray' || prayOn()));
function checkin(date) {
  const g = A.log(date), q = g.q || {}, h = g.h || {}, hs = habits(date), mo = monthOf(date), n = hs.filter(x => h[x[0]]).length;
  const seg = (f, lab) => `<div class="seg" role="group" aria-label="${lab}">${MOOD.map((w, i) => `<button type="button" data-q="${f}" data-v="${i + 1}" class="${q[f] === i + 1 ? 'on' : ''}">${w}</button>`).join('')}</div>`;
  return `<div class="card"><div class="hd"><h3>Check in, ${A.nice(date)}</h3><span class="sub">${n} of ${hs.length} habits</span></div>
  <div class="cin"><label>Sleep last night (hours)<input type="number" id="q-sl" data-q="sl" min="0" max="16" step=".25" value="${q.sl ?? ''}" placeholder="7.5"></label><label>Steps<input type="number" id="q-st" data-q="st" min="0" max="80000" step="100" value="${q.st ?? ''}" placeholder="8000"></label><label>Weight (kg, optional)<input type="number" id="q-kg" data-q="kg" min="20" max="300" step=".1" value="${q.kg ?? ''}"></label>
  <div><b>Water</b><div class="row"><button type="button" class="sm" data-wa="-1" aria-label="One glass less">−</button><span class="wa">${q.wa || 0} of 8 glasses</span><button type="button" class="sm" data-wa="1" aria-label="One glass more">+</button></div></div></div>
  <p style="margin-top:12px"><b>Mood</b></p>${seg('mo', 'Mood')}<p style="margin-top:12px"><b>Energy</b></p>${seg('en', 'Energy')}
  <ul class="list">${hs.map(([k, t, m]) => `<li class="it${h[k] ? ' done' : ''}"><input type="checkbox" class="ck" data-hab="${k}" ${h[k] ? 'checked' : ''} aria-label="${esc(t)}"><div><b>${esc(t)}</b>${m === mo && mo > 1 ? '<div class="meta">New this month</div>' : ''}</div></li>`).join('')}</ul>
  <p class="sub">One new habit joins each month, and the old ones stay. ${HAB.find(x => x[2] === mo + 1) ? `Next month: ${esc(HAB.find(x => x[2] === mo + 1)[1].toLowerCase())}.` : ''}</p></div>` }
function bindCheck(el, date, redraw) {
  const g = () => A.log(date), save = () => A.push('log-' + date); let t = 0;
  el.querySelectorAll('input[data-q]').forEach(i => i.oninput = () => { const q = g().q ||= {}; if (i.value === '') delete q[i.dataset.q]; else q[i.dataset.q] = +i.value; A.saveLocal(); clearTimeout(t); t = setTimeout(save, 700) });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const q = () => g().q ||= {};
    if (b.dataset.wa) { const v = Math.max(0, Math.min(20, (q().wa || 0) + +b.dataset.wa)); q().wa = v; save(); el.querySelector('.wa').textContent = `${v} of 8 glasses` }
    else if (b.dataset.q) { const f = b.dataset.q, v = +b.dataset.v; if (q()[f] === v) delete q()[f]; else q()[f] = v; save(); b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', q()[f] === +x.dataset.v)) } });
  el.addEventListener('change', e => { const c = e.target; if (c.dataset.hab) { const h = g().h ||= {}; if (c.checked) h[c.dataset.hab] = 1; else delete h[c.dataset.hab]; save(); redraw() } else if (c.dataset.blk) { const b = g().b ||= {}; if (c.checked) b[c.dataset.blk] = 1; else delete b[c.dataset.blk]; save(); redraw() } }) }

// ---------- Day page ----------
let view = null, tick = 0;
function dayPage() {
  const T = A.today(); view ||= T; const D = view, list = day(D), live = D === T, n = dayN(D), g = A.S.log[D] || {}, done = g.b || {}, by = cover(list), mo = monthOf(D), wd = A.toD(D).getDay(), past = D <= T;
  const what = on(D), probs = D === T ? [...A.doneToday(), ...A.queue().slice(0, Math.max(0, A.goal() - A.doneToday().length))] : what.p, les = what.l.map(i => A.LES.get(i)).filter(Boolean), w = {1:'A', 3:'B', 5:'C'}[wd];
  const fol = list.filter(b => done[bkey(b)]).length, sleep = list.find(b => b.k === 'sleep');
  const cats = Object.entries(by).filter(([k]) => k !== 'free' && CAT[k]).sort((a, b) => b[1] - a[1]);
  A.main.innerHTML = `<div id="life"><section class="top band"><div class="wrap"><div class="herohd"><div><h1>${n < 1 ? 'Before day 1' : n > 365 ? 'After the year' : `Day ${n} of 365`}</h1><p>${A.nice(D)}${n >= 1 && n <= 365 ? `, week ${Math.ceil(n / 7)}, month ${mo}: ${PHASE[Math.floor((mo - 1) / 3)][0]}` : `. Your year runs ${A.nice(start())} to ${A.nice(endD())}.`}</p></div><div class="row"><button class="sm" data-go="-1">Previous day</button>${live ? '' : '<button class="sm y" data-go="0">Today</button>'}<button class="sm" data-go="1">Next day</button></div></div>
  <div class="dayw"><div class="wheel" id="wheel">${wheel(list, nowM(), live)}</div><div class="stack"><div class="nowb" id="nowb">${nowBox(list, D, live)}</div><div>${cats.map(([k, v]) => `<div class="hb dk"><span><i class="dot" style="background:${CAT[k][1]}"></i>${CAT[k][0]}</span><div class="bar"><i style="width:${v / 1440 * 100}%;background:${CAT[k][1]}"></i></div><span>${dur(v)}</span></div>`).join('')}${by.free ? `<p class="sub">${dur(by.free)} are not planned. Change your day below to fill them.</p>` : ''}${sleep && sleep.d < 420 ? `<p class="warn">Only ${dur(sleep.d)} of sleep. Aim for 7 to 9 hours: go to bed earlier or wake later.</p>` : ''}</div></div></div></div></section>
  <section class="band"><div class="wrap two"><div><div class="hd"><h2>Minute by minute</h2><span class="sub">${past ? `${fol} of ${list.length} blocks followed` : 'Tick each block as you live it'}</span></div>
  <ol class="tl">${list.map(b => { const k = bkey(b), cur = live && inside(b, nowM()) && !b.a; return `<li class="${cur ? 'cur' : ''}${done[k] ? ' done' : ''}${b.a ? ' an' : ''}" data-s="${b.s}"><time>${hm(b.s)}<small>${dur(b.d)}</small></time><i class="dot" style="background:${CAT[b.k][1]}"></i><div><b>${esc(b.t)}</b><small>${esc(b.x)}</small></div>${past ? `<input type="checkbox" class="ck" data-blk="${esc(k)}" ${done[k] ? 'checked' : ''} aria-label="Followed: ${esc(b.t)}">` : ''}</li>` }).join('')}</ol></div>
  <div class="stack"><div class="card"><h3>On this day</h3>${probs.length ? `<ul class="list">${probs.map(i => A.row(i)).join('')}</ul>` : '<p class="sub">No new problems on this day. Review and rest.</p>'}
  <p style="margin-top:14px"><b>Engineering:</b> ${les.length ? les.map(l => `<a href="#l-${l.id}">${esc(l.t)}</a>`).join(', ') : esc(PROJ[mo - 1])}</p>
  <p><b>Body:</b> ${A.workout ? esc(A.workout.name(D).toLowerCase()) : 'training'}, <a href="#train">guided session</a>. ${D === T ? `<label class="row" style="display:inline-flex"><input type="checkbox" class="ck" data-work="${A.workout ? A.workout.key(D) : 'M'}" ${A.log().w ? 'checked' : ''}> Trained</label>` : ''}</p>
  <p><b>Habit focus this month:</b> ${esc((HAB.filter(h => h[2] <= mo && (h[0] !== 'pray' || prayOn())).at(-1) || HAB[0])[1])}</p>${A.toD(D).getDate() === new Date(A.toD(D).getFullYear(), A.toD(D).getMonth() + 1, 0).getDate() ? `<p><b>Month-end test today:</b> <a href="#future">log your push-ups, pull-ups and plank</a>.</p>` : ''}</div>
  ${past ? checkin(D) : `<div class="card"><h3>Check in</h3><p class="sub">Opens on ${A.nice(D)}.</p></div>`}</div></div></section>
  <section class="band" style="padding-top:0"><div class="wrap"><details class="box" id="edit"><summary>Change my day</summary><div id="edb"></div></details></div></section></div>`;
  const el = A.main.querySelector('#life');
  el.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; view = +b.dataset.go ? A.plus(view, +b.dataset.go) : A.today(); dayPage(); });
  if (past) bindCheck(el, D, () => { const y = scrollY; dayPage(); scrollTo(0, y) });
  el.querySelector('#edit').addEventListener('toggle', e => e.target.open && editor(el.querySelector('#edb')), {once:true});
  clearInterval(tick); if (live) tick = setInterval(() => { if (!el.isConnected || A.today() !== D) return clearInterval(tick); const m = nowM(); el.querySelector('#wheel').innerHTML = wheel(list, m, true); el.querySelector('#nowb').innerHTML = nowBox(list, D, true); el.querySelectorAll('.tl li').forEach(li => { const b = list.find(x => String(x.s) === li.dataset.s && !x.a); li.classList.toggle('cur', !li.classList.contains('an') && !!b && inside(b, m)) }) }, 20000) }

function editor(box) {
  let rows = base().map(b => ({...b, s:hm(b.s).padStart(5, '0')})); const pt0 = prayT().map(p => p[1]), pon = prayOn();
  const draw = () => { box.innerHTML = `<p class="sub">Times are on a 24-hour clock. Until you save, the plan follows your wake-up time and routine in Setup.</p><div id="erows">${rows.map((r, j) => `<div class="erow"><input type="time" id="e-s${j}" value="${esc(r.s)}" data-j="${j}" data-f="s" aria-label="Start"><input type="number" id="e-d${j}" min="1" max="1440" value="${r.d}" data-j="${j}" data-f="d" aria-label="Minutes"><input id="e-t${j}" value="${esc(r.t)}" data-j="${j}" data-f="t" aria-label="Name"><input id="e-x${j}" value="${esc(r.x)}" data-j="${j}" data-f="x" aria-label="What to do"><select id="e-k${j}" data-j="${j}" data-f="k" aria-label="Part of life">${Object.entries(CAT).filter(([k]) => k !== 'pray').map(([k, [n]]) => `<option value="${k}" ${r.k === k ? 'selected' : ''}>${n}</option>`).join('')}</select><button type="button" data-x="${j}" aria-label="Remove block">✕</button></div>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button type="button" id="eadd">Add block</button><button type="button" id="edef">Use the default</button></div>
  <h3 style="margin-top:22px">Prayer times</h3><label class="row" style="margin-top:8px"><input type="checkbox" class="ck" id="p-on" ${pon ? 'checked' : ''}> Show the five prayers on my day</label><div class="row" style="margin-top:8px">${PRAY.map((p, i) => `<label class="row">${p[0]} <input type="time" id="p-${i}" value="${esc(pt0[i])}"></label>`).join('')}</div><p class="sub">Set your own local times, they move through the year.</p>
  <div class="row" style="margin-top:14px"><button class="y" type="button" id="esave">Save my day</button></div>` };
  draw();
  box.oninput = e => { const t = e.target, j = t.dataset.j; if (j === undefined) return; rows[j][t.dataset.f] = t.dataset.f === 'd' ? Math.max(1, +t.value || 1) : t.value };
  box.onclick = e => { const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.x) { rows.splice(+t.dataset.x, 1); draw() }
    else if (t.id === 'eadd') { const l = rows.at(-1); rows.push({s:l ? hm(toM(l.s) + +l.d).padStart(5, '0') : '12:00', d:30, t:'New block', x:'', k:'care', v:''}); draw() }
    else if (t.id === 'edef') { const old = C().life; delete C().life; rows = base().map(b => ({...b, s:hm(b.s).padStart(5, '0')})); if (old) C().life = old; draw() }
    else if (t.id === 'esave') { const old = JSON.parse(JSON.stringify(C())); C().lifev = 2; C().life = rows.filter(r => String(r.t).trim()).map(r => ({s:r.s, d:+r.d, t:r.t, x:r.x, k:r.k, v:r.v || ''})).sort((a, b) => toM(a.s) - toM(b.s)); C().pray = {on:box.querySelector('#p-on').checked, t:PRAY.map((p, i) => box.querySelector('#p-' + i).value || p[1])}; A.push('cfg'); A.toast('Your day is saved', () => { A.S.cfg = old; A.push('cfg'); dayPage() }); dayPage() } } }

// ---------- Year page ----------
let pickD = null;
function yearPage() {
  const T = A.today(), S0 = start(), n = dayN(T), wd0 = A.toD(S0).getDay(); pickD ||= n >= 1 && n <= 365 ? T : S0;
  let cells = '', labels = '', act = 0, miss = 0;
  for (let i = 0; i < 365; i++) { const d = A.plus(S0, i), col = Math.floor((i + wd0) / 7) + 1, row = (i + wd0) % 7 + 2, a = d <= T && A.active(d), q = Math.floor((monthOf(d) - 1) / 3);
    if (d < T) a ? act++ : miss++; else if (d === T && a) act++;
    if (A.toD(d).getDate() === 1 || i === 0) labels += `<span style="grid-column:${col};grid-row:1">${A.MN[A.toD(d).getMonth()]}</span>`;
    cells += `<i data-d="${d}" title="${A.nice(d)}, day ${i + 1}" class="${d === T ? 'now' : ''}${d === pickD ? ' pk' : ''}${a ? ' on' : d < T ? ' miss' : ' q' + q}" style="grid-column:${col};grid-row:${row}"></i>` }
  const months = []; for (let i = 0; i < 365; i++) { const d = A.plus(S0, i), m = monthOf(d); (months[m - 1] ||= []).push(d) }
  A.main.innerHTML = `<div id="life"><section class="top band"><div class="wrap"><div class="herohd"><div><h1>${n < 1 ? `Your year starts ${A.nice(S0)}` : n > 365 ? 'Your year is complete' : `Day ${n} of 365`}</h1><p>${A.nice(S0)} to ${A.nice(endD())}. Every square is a day with its own plan. Tap one to see it.</p></div><div class="figs">${[[act, 'days lived to plan'], [miss, 'days missed'], [A.streak(), 'days in a row'], [Math.max(0, Math.min(365, 365 - n + 1)), 'days left']].map(([a, c]) => `<div class="fig0"><b>${a}</b><span>${c}</span></div>`).join('')}</div></div>
  <div class="bar yb"><i style="width:${Math.max(0, Math.min(100, (n - 1) / 365 * 100))}%"></i></div>
  <div class="scroll"><div class="yr" id="yr" role="img" aria-label="365 days as a grid, one column per week">${labels}${cells}</div></div>
  <div class="row yk"><span><i class="on"></i>Lived to plan</span><span><i class="miss"></i>Missed</span><span><i class="q0"></i>Ahead</span><span><i class="now"></i>Today</span></div></div></section>
  <section class="band"><div class="wrap two"><div class="card" id="pick"></div><div class="card"><h3>Your year starts on</h3><p class="sub">Day 1 of the 365. Problems you solve before it still count.</p><div class="row"><input type="date" id="ystart" value="${S0}" aria-label="Start date"><button id="yset">Save</button></div></div></div></section>
  <section class="band" style="padding-top:0"><div class="wrap"><h2>Four phases</h2><div class="gridc ph">${PHASE.map(([t, a, g], i) => { const cur = Math.floor((monthOf(T) - 1) / 3) === i && n >= 1 && n <= 365; return `<div class="tile ${cur ? 'on' : ''}"><span class="meta">Months ${i * 3 + 1} to ${i * 3 + 3}${cur ? ', you are here' : ''}</span><b>${t}</b><span>${a}</span><span class="meta">By the end: ${g}</span><span class="meta">Body: ${BODY[i][0]}. ${BODY[i][1]}</span></div>` }).join('')}</div>
  <h2 style="margin-top:34px">Twelve months, week by week</h2><p class="sub">Problems and lessons follow your real queue, so the dates move when you go faster or slower.</p><div class="gridc mo">${months.map((ds, i) => mTile(ds, i + 1, T)).join('')}</div></div></section></div>`;
  const el = A.main.querySelector('#life'), show = d => { pickD = d; el.querySelector('#pick').innerHTML = pickCard(d); el.querySelectorAll('#yr i').forEach(x => x.classList.toggle('pk', x.dataset.d === d)) };
  show(pickD); el.querySelector('#yr').onclick = e => { const d = e.target.dataset?.d; if (d) show(d) };
  el.querySelector('#pick').onclick = e => { if (e.target.closest('[data-open]')) { view = pickD; location.hash = 'day' } };
  el.querySelector('#yset').onclick = () => { const v = el.querySelector('#ystart').value; if (!/^\d{4}-\d\d-\d\d$/.test(v)) return A.toast('Pick a date first'); const old = C().start; C().start = v; A.push('cfg'); pickD = null; yearPage(); A.toast('Start date saved', () => { if (old) C().start = old; else delete C().start; A.push('cfg'); pickD = null; yearPage() }) } }
function topics(ids, inOrder) { const c = {}; ids.forEach(i => { const t = A.item(i).topic; c[t] = (c[t] || 0) + 1 }); const e = Object.entries(c); return inOrder ? e : e.sort((a, b) => b[1] - a[1]) }
function mTile(ds, m, T) {
  const p = ds.flatMap(d => on(d).p), l = ds.flatMap(d => on(d).l), tr = [...new Set(l.map(i => A.LES.get(i)?.k.name).filter(Boolean))], tp = topics(p, 1), st = ds.at(-1) < T ? 'done' : ds[0] <= T ? 'now' : '', nh = HAB.filter(h => h[2] === m && (h[0] !== 'pray' || prayOn()));
  const weeks = []; ds.forEach(d => { const w = Math.ceil(dayN(d) / 7); (weeks.find(x => x[0] === w) || (weeks.push([w, []]), weeks.at(-1)))[1].push(d) });
  return `<div class="tile ${st === 'now' ? 'on' : ''}"><span class="meta">Month ${m}, ${A.nice(ds[0])} to ${A.nice(ds.at(-1))}${st === 'now' ? ', now' : st === 'done' ? ', behind you' : ''}</span><b>${A.MN[A.toD(ds[0]).getMonth()]}: ${esc(tp.length ? tp[0][0] + (tp.length > 1 ? ' to ' + tp.at(-1)[0].toLowerCase() : '') : 'Review and projects')}</b>
  <span><b class="k">Problems</b> ${p.length}${tp.length ? ': ' + tp.map(([t, c]) => `${esc(t)} ${c}`).join(', ') : ''}</span><span><b class="k">Engineering</b> ${tr.length ? `${l.length} lessons in ${esc(tr.join(', '))}. ` : ''}${esc(PROJ[m - 1])}</span><span><b class="k">Body</b> ${BODY[Math.floor((m - 1) / 3)][0]} stage, 3 workouts a week</span><span><b class="k">New habit</b> ${nh.length ? esc(nh.map(h => h[1]).join(', ')) : 'none, keep the stack'}</span><span><b class="k">Last day</b> test push-ups, pull-ups, plank and a timed set of 3 problems</span>
  <details><summary>Week by week</summary><ul class="wk">${weeks.map(([w, wd]) => { const wp = wd.flatMap(d => on(d).p), wl = wd.flatMap(d => on(d).l); return `<li><b>Week ${w}</b> <span class="meta">${A.nice(wd[0])}</span><br>${wp.length} problems${wp.length ? ', mostly ' + esc(topics(wp)[0][0].toLowerCase()) : ''}${wl.length ? `, ${wl.length} lessons` : ''}</li>` }).join('')}</ul></details></div>` }
function pickCard(d) {
  const n = dayN(d), w = on(d), m = monthOf(d), wd = A.toD(d).getDay(), wk = {1:'A', 3:'B', 5:'C'}[wd], T = A.today();
  return `<span class="meta">Day ${n}, week ${Math.ceil(n / 7)}, month ${m}: ${PHASE[Math.floor((m - 1) / 3)][0]}</span><h2>${A.nice(d)}${d === T ? ', today' : ''}</h2>
  <p><b>Problems:</b> ${w.p.length ? w.p.map(i => `<a href="${A.href(i)}">${esc(A.item(i).t)}</a>`).join(', ') : d < T ? 'none solved' : 'none new, review day'}</p>
  <p><b>Engineering:</b> ${w.l.length ? w.l.map(i => `<a href="#l-${i}">${esc(A.LES.get(i).t)}</a>`).join(', ') : esc(PROJ[m - 1])}</p>
  <p><b>Body:</b> ${A.workout ? esc(A.workout.name(d)) : 'Training'}, 6:00 to 7:00</p>
  ${d < T ? `<p><b>Lived to plan:</b> ${A.active(d) ? 'yes' : 'no'}</p>` : ''}<button class="y" data-open="1">Open its minute plan</button>` }

// ---------- projections ----------
const ex = (a, b, t, k) => a + (b - a) * (1 - Math.exp(-t / k));
const tests = () => Object.entries(A.S.log).filter(([, g]) => g.t && Object.keys(g.t).length).sort((a, b) => a[0] < b[0] ? -1 : 1);
const firstT = f => { const x = tests().find(([, g]) => g.t[f] !== undefined); return x ? x[1].t[f] : null };
const studyH = () => { const st = A.steps(); return ((+st.at(-1)?.[0] || 180) + 10) / 60 };
let pre = null; const xpPre = () => { if (pre) return pre; pre = [0]; for (const i of A.QUEUE) pre.push(pre.at(-1) + A.XP[A.item(i).d]); return pre };
const coreN = () => A.CORE.length;
const M = {
  probs:{n:'Problems solved', max:1000, plan:t => { const b0 = M.probs.act(A.plus(start(), -1)), c = Math.max(0, coreN() - b0), p = A.pace(), td = c / p; return Math.round(Math.min(A.QUEUE.length, b0 + (t <= td ? t * p : c + (t - td) * 3))) }, act:d => A.allIds().filter(i => A.S.p[i] && A.S.t[i] && A.S.t[i] <= d).length},
  lessons:{n:'Lessons done', max:A.LES.size, plan:t => Math.min(A.LES.size, M.lessons.act(A.plus(start(), -1)) + Math.round(t)), act:d => Object.entries(A.learn().l).filter(([i, x]) => A.LES.has(i) && x <= d).length},
  hours:{n:'Hours of deep study', max:Math.round(365 * studyH()), plan:t => Math.round(t * studyH()), act:d => { const st = A.steps(); let h = 0; for (const [k, g] of Object.entries(A.S.log)) if (k >= start() && k <= d) st.forEach(([m], j) => { if (g.r?.[j]) h += ((st[j + 1]?.[0] ?? +m + 10) - m) / 60 }); return Math.round(h) }},
  push:{n:'Push-ups in one set', max:60, plan:t => Math.round(ex(firstT('pu') ?? 10, 50, t, 110)), act:d => lastT('pu', d)},
  pull:{n:'Pull-ups in one set', max:20, plan:t => { const b = firstT('pl'); return b ? Math.round(ex(b, 16, t, 140)) : t < 45 ? 0 : Math.round(ex(0, 15, t - 45, 140)) }, act:d => lastT('pl', d)},
  plank:{n:'Plank hold (seconds)', max:240, plan:t => Math.round(ex(firstT('pk') ?? 30, 180, t, 100)), act:d => lastT('pk', d)},
  books:{n:'Books read', max:30, plan:t => Math.floor(t / 15), act:d => Math.floor(Object.entries(A.S.log).filter(([k, g]) => k >= start() && k <= d && g.h?.read).length / 15)},
  level:{n:'Level', max:100, plan:t => { const P0 = xpPre(), k = Math.min(P0.length - 1, M.probs.plan(t)), mo = Math.floor(t / 30.42) + 1, bs = Object.values(BOSSM).filter(m => m < mo).length, xp = P0[k] + 25 * M.lessons.plan(t) + 20 * Math.floor(t * 3 / 7) + 2 * A.steps().length * t + 10 * Math.max(0, t - 3) + 200 * bs; return Math.min(100, Math.floor(Math.sqrt(xp / 3))) }, act:d => d >= A.today() ? A.level().lv : null}};
function lastT(f, d) { const x = tests().filter(([k, g]) => k <= d && g.t[f] !== undefined).at(-1); return x ? x[1].t[f] : null }
const tOf = d => Math.max(0, Math.min(365, A.gap(start(), d)));
function pace(k) { const T = A.today(), t = tOf(T); if (t < 7 || M[k].act(T) === null) return null; const back = A.plus(T, -Math.min(28, t)), a = M[k].act(T), b = M[k].act(back); if (b === null) return null; const r = (a - b) / Math.min(28, t); return Math.round(Math.min(M[k].max * 1.5, a + r * (365 - t))) }
const frac = (ids, tr) => { const all = A.LS.tracks.find(x => x.id === tr)?.lessons.length || 1; return ids.filter(i => A.LES.get(i)?.k.id === tr).length / all };
function skills(t, real) {
  const T = A.today(), les = real ? Object.keys(A.learn().l).filter(i => A.LES.has(i)) : A.LS.order.slice(0, Math.round(t)), mo = Math.floor(t / 30.42) + 1;
  const boss = g => real ? !!A.learn().b[g] : BOSSM[g] < mo, core = real ? A.CORE.filter(c => A.S.p[c.i]).length : Math.min(coreN(), M.probs.plan(t)), all = real ? M.probs.act(T) : M.probs.plan(t);
  const val = (k) => real ? (M[k].act(T) ?? (k === 'push' ? 0 : 0)) : M[k].plan(t), body = (Math.min(1, val('push') / 50) + Math.min(1, val('pull') / 15) + Math.min(1, val('plank') / 180)) / 3;
  let mind; if (real) { let s = 0, n = 0; for (let i = 0; i < 30; i++) { const d = A.plus(T, -i); if (d < start()) break; n++; const g = A.S.log[d]; s += g?.h ? Object.keys(g.h).length / Math.max(1, habits(d).length) : 0 } mind = n ? s / n : 0 } else mind = .25 + .6 * (1 - Math.exp(-t / 45));
  const c = x => Math.round(Math.max(0, Math.min(100, x)));
  return [['DSA', c(70 * core / coreN() + 30 * Math.max(0, all - core) / Math.max(1, 1000 - coreN()))], ['Python', c(45 * frac(les, 'python') + 25 * Math.min(1, all / 300) + 15 * boss(2) + 15 * boss(8))], ['AI engineering', c(50 * frac(les, 'ai') + 20 * boss(6) + 30 * boss(10))], ['System design', c(20 * frac(les, 'cs') + 25 * frac(les, 'system') + 15 * frac(les, 'analysis') + 20 * boss(5) + 20 * boss(9))], ['DevOps and shell', c(25 * frac(les, 'shell') + 25 * frac(les, 'devops') + 25 * boss(4) + 25 * boss(7))], ['Body', c(body * 100)], ['Mind and habits', c(mind * 100)]] }

// ---------- pictures for Future me ----------
function figure(b, m, gold, id) {
  const cx = 100, sw = 28 + 22 * b, ww = 21 + 5 * b, ar = 9 + 8 * b, lg = 13 + 7 * b, dr = 8 * (1 - m), sy = 88 + dr, hy = 46 + dr * .7, f = gold ? `url(#g${id})` : '#384b78', dk = gold ? '#2f9f72' : '#22324f';
  const torso = `M${cx - sw},${sy} Q${cx},${sy - 12} ${cx + sw},${sy} Q${cx + sw + 2},${sy + 50} ${cx + ww},${sy + 104} L${cx + ww},210 L${cx - ww},210 L${cx - ww},${sy + 104} Q${cx - sw - 2},${sy + 50} ${cx - sw},${sy}Z`;
  const arm = s => `M${cx + s * (sw - 5)},${sy + 6} Q${cx + s * (sw + 12)},${sy + 58} ${cx + s * (sw + 4)},${sy + 112}`, leg = s => `M${cx + s * ww * .5},204 Q${cx + s * (ww * .55 + 2)},258 ${cx + s * (ww * .5 + 4)},312`;
  return `<svg viewBox="0 0 200 330" role="img" aria-label="${gold ? 'You on the chosen day' : 'You on day 1'}"><defs><linearGradient id="g${id}" x1="0" x2="1"><stop offset="0" stop-color="#9cf2cb"/><stop offset="1" stop-color="#3fbf88"/></linearGradient><radialGradient id="h${id}"><stop offset="0" stop-color="#4ea8ff" stop-opacity=".35"/><stop offset="1" stop-color="#4ea8ff" stop-opacity="0"/></radialGradient><clipPath id="c${id}"><path d="${torso}"/></clipPath></defs>
  ${gold ? `<circle cx="100" cy="150" r="${70 + 70 * m}" fill="url(#h${id})"/>` : ''}<ellipse cx="100" cy="318" rx="${44 + 14 * b}" ry="7" fill="#00000055"/>
  ${[-1, 1].map(s => `<path d="${leg(s)}" stroke="${s > 0 ? dk : f}" stroke-width="${lg}" stroke-linecap="round" fill="none"/>`).join('')}${[-1, 1].map(s => `<path d="${arm(s)}" stroke="${s > 0 ? dk : f}" stroke-width="${ar}" stroke-linecap="round" fill="none"/>`).join('')}
  <path d="${torso}" fill="${f}"/><rect x="${cx}" y="0" width="100" height="330" fill="${dk}" opacity=".45" clip-path="url(#c${id})"/>
  ${b > .3 ? `<path d="M${cx - sw * .7},${sy + 30} Q${cx - sw * .35},${sy + 42} ${cx},${sy + 34} Q${cx + sw * .35},${sy + 42} ${cx + sw * .7},${sy + 30}" stroke="${dk}" stroke-width="2" fill="none" opacity="${b}"/>` : ''}
  <rect x="${cx - 7}" y="${hy + 14}" width="14" height="${sy - hy - 10}" fill="${f}"/><circle cx="${cx}" cy="${hy}" r="20" fill="${f}"/><path d="M${cx},${hy - 20} A20,20 0 0 1 ${cx},${hy + 20}Z" fill="${dk}" opacity=".45"/></svg>` }
function radar(svg, plan, real) {
  const draw = () => { const W = svg.clientWidth, H = svg.clientHeight; if (!W) return; const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - (W < 480 ? 100 : 70), n = plan.length, P = (i, v) => [cx + R * v / 100 * Math.cos(i / n * 2 * Math.PI - Math.PI / 2), cy + R * v / 100 * Math.sin(i / n * 2 * Math.PI - Math.PI / 2)];
    let s = ''; [25, 50, 75, 100].forEach(v => s += `<polygon points="${plan.map((_, i) => P(i, v).join(',')).join(' ')}" fill="none" stroke="#ffffff26"/>`);
    plan.forEach(([l, v], i) => { const [x, y] = P(i, 100), [lx, ly] = P(i, 122); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#ffffff26"/><text x="${lx}" y="${ly + 4}" text-anchor="${Math.abs(lx - cx) < 8 ? 'middle' : lx < cx ? 'end' : 'start'}" font-size="${W < 480 ? 12 : 13}" fill="#9fb0d4">${l} <tspan fill="#f4f7ff" font-weight="700">${v}</tspan></text>` });
    s += `<polygon points="${plan.map(([, v], i) => P(i, v).join(',')).join(' ')}" fill="#3ddc9733" stroke="#3ddc97" stroke-width="2.5"/>`;
    if (real) s += `<polygon points="${real.map(([, v], i) => P(i, Math.max(2, v)).join(',')).join(' ')}" fill="none" stroke="#4ea8ff" stroke-width="2" stroke-dasharray="5 4"/>`;
    svg.innerHTML = s };
  draw(); return draw }
function chart(svg, k, sel) {
  const m = M[k], T = A.today(), tn = tOf(T), real = []; if (A.today() >= start()) for (let t = 0; t <= tn; t += Math.max(1, Math.round(tn / 40))) { const v = m.act(A.plus(start(), t)); if (v !== null) real.push([t, v]) }
  const nowV = m.act(T); if (nowV !== null && A.today() >= start()) real.push([tn, nowV]); const pc = pace(k);
  const draw = () => { const W = svg.clientWidth, H = svg.clientHeight; if (!W) return; const top = Math.max(m.plan(365), ...real.map(r => r[1]), pc || 0, 1) * 1.08, X = t => 6 + t / 365 * (W - 12), Y = v => H - 18 - v / top * (H - 30);
    let s = `<line x1="6" x2="${W - 6}" y1="${H - 18}" y2="${H - 18}" stroke="var(--line)"/>`, d = ''; for (let t = 0; t <= 365; t += 5) d += (t ? 'L' : 'M') + X(t) + ',' + Y(m.plan(t));
    s += `<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
    if (pc !== null) s += `<path d="M${X(tn)},${Y(nowV)}L${X(365)},${Y(pc)}" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>`;
    if (real.length) s += `<path d="${real.map(([t, v], i) => (i ? 'L' : 'M') + X(t) + ',' + Y(v)).join('')}" fill="none" stroke="var(--acc)" stroke-width="2.5"/><circle cx="${X(real.at(-1)[0])}" cy="${Y(real.at(-1)[1])}" r="4" fill="var(--acc)"/>`;
    s += `<line x1="${X(sel)}" x2="${X(sel)}" y1="8" y2="${H - 18}" stroke="var(--line)" stroke-width="1.5"/><circle cx="${X(sel)}" cy="${Y(m.plan(sel))}" r="5" fill="var(--accent)" stroke="var(--bg)" stroke-width="2"/>`;
    s += `<text x="6" y="${H - 3}" font-size="13" fill="var(--mute)">Day 1</text><text x="${W - 6}" y="${H - 3}" font-size="13" fill="var(--mute)" text-anchor="end">Day 365</text>`; svg.innerHTML = s };
  draw(); return draw }

// ---------- Future me page ----------
let sel = null, play = 0;
const MILE = [[30, 'One month', 'The routine feels normal. You wake at the same time without a fight, and the arrays and strings patterns are yours.'], [90, 'Three months', 'Arrays, strings, two pointers, sliding window and prefix sums are done: about 60 patterns you can name on sight. Push-ups and plank have about doubled.'], [180, 'Six months', 'Ten ladder topics done, through stacks, binary search, linked lists and backtracking. You have shipped a tool and a service, and done your first strict pull-ups.'], [270, 'Nine months', 'Trees, heaps, greedy, graphs and union find are done. A RAG system and a Kubernetes deploy are behind you, and a pull request merged in someone else\'s project.'], [365, 'One year', 'About 290 patterns from 25 topics, a live AI agent with real users, a body that trains itself, and habits that run without willpower.']];
function futurePage() {
  const T = A.today(), tn = tOf(T); sel ??= Math.max(30, Math.min(365, tn || 180)); const ks = Object.keys(M);
  A.main.innerHTML = `<div id="life"><section class="top band"><div class="wrap"><div class="herohd"><div><h1>Future me</h1><p>Move the slider to see who you become if you follow the plan. The dashed coral shape is where your own log says you are today.</p></div><div class="row"><button class="sm y" id="fplay">${REDUCE ? 'Jump to day 365' : 'Play the year'}</button></div></div>
  <div class="fut"><div class="figs2"><div><div class="fg" id="f0"></div><p class="fl">Day 1</p></div><div><div class="fg" id="f1"></div><p class="fl" id="fl1"></p></div></div><svg class="rad" id="rad" role="img" aria-label="Skills radar: white is the plan on the chosen day, dashed grey is you today"></svg></div>
  <label class="slab" for="fday">Day <b id="fdn"></b> of 365, <span id="fdd"></span></label><input type="range" id="fday" min="1" max="365" value="${sel}">
  <div class="figs" id="fst"></div></div></section>
  <section class="band"><div class="wrap"><h2>The numbers, plan against you</h2><p class="sub"><span class="key ka"></span> The plan. <span class="key kb"></span> You, from your log. <span class="key kc"></span> Where your last 4 weeks lead by day 365.</p><div class="gridc sm3" id="charts">${ks.map(k => `<div class="tile"><span class="meta">${M[k].n}</span><b id="v-${k}"></b><svg class="ch" id="c-${k}" aria-label="${M[k].n} over the year"></svg><span class="meta" id="p-${k}"></span></div>`).join('')}</div>
  <h2 style="margin-top:34px">What changes, and when</h2><ol class="steps">${MILE.map(([d, t, x]) => `<li class="${tn >= d ? 'done' : ''}"><b>${t}</b><span class="meta">Day ${d}, ${A.nice(A.plus(start(), d - 1))}</span><p>${x}</p></li>`).join('')}</ol>
  <div class="two" style="margin-top:34px"><div class="card"><h2>Log a test</h2><p class="sub">On the last day of each month, or any Sunday. Your first test makes the plan start from your real numbers.</p><form id="tf" class="cin"><label>Push-ups in one set<input type="number" id="t-pu" min="0" max="300" required></label><label>Pull-ups in one set<input type="number" id="t-pl" min="0" max="100" required></label><label>Plank (seconds)<input type="number" id="t-pk" min="0" max="1200" required></label><label>Weight (kg, optional)<input type="number" id="t-kg" min="20" max="300" step=".1"></label><div><button class="y">Save today's test</button></div></form></div>
  <div class="card"><h2>Your tests</h2><ul class="list">${tests().reverse().map(([d, g]) => `<li class="hd"><span><b>${A.nice(d)}</b> <span class="sub">${g.t.pu ?? '–'} push-ups, ${g.t.pl ?? '–'} pull-ups, ${g.t.pk ?? '–'} s plank${g.t.kg ? ', ' + g.t.kg + ' kg' : ''}</span></span><button class="sm" data-tdel="${d}">Remove</button></li>`).join('') || '<li class="sub">No tests yet. Do the first one today: it takes 10 minutes.</li>'}</ul></div></div>
  <p class="sub" style="margin-top:22px">These are estimates for a beginner who follows the plan about 6 days a week. Strength and skill grow fast at first, then slower: your own numbers will differ, and the chart follows them once you log tests. Stop at sharp pain, and see a doctor before hard training if you have an injury or a health condition.</p></div></section></div>`;
  const el = A.main.querySelector('#life'), rs = skills(tn, true), draws = {};
  el.querySelector('#f0').innerHTML = figure(skills(0, false)[5][1] / 100, .25, false, 'a');
  const rad = el.querySelector('#rad'); let rdraw = null;
  const set = t => { sel = t; const sk = skills(t, false), d = A.plus(start(), t - 1); el.querySelector('#f1').innerHTML = figure(sk[5][1] / 100, sk[6][1] / 100, true, 'b'); el.querySelector('#fl1').textContent = `Day ${t}`; el.querySelector('#fdn').textContent = t; el.querySelector('#fdd').textContent = A.nice(d) + (d === T ? ', today' : '');
    el.querySelector('#fst').innerHTML = [['probs', 'problems'], ['level', 'level'], ['push', 'push-ups'], ['pull', 'pull-ups'], ['books', 'books'], ['hours', 'hours of study']].map(([k, l]) => `<div class="fig0"><b>${M[k].plan(t)}</b><span>${l}</span></div>`).join('');
    rdraw = radar(rad, sk, A.today() >= start() ? rs : null);
    ks.forEach(k => { const a = M[k].act(T), pc = pace(k); el.querySelector('#v-' + k).textContent = `${M[k].plan(t)} on day ${t}`; el.querySelector('#p-' + k).textContent = T < start() ? 'Your line starts on day 1.' : a === null ? (k === 'push' || k === 'pull' || k === 'plank' ? 'Log a test to see yours.' : 'Your line starts on day 1.') : `You now: ${a}${pc !== null ? `. At your pace: ${pc} by day 365` : ''}`; draws[k] = chart(el.querySelector('#c-' + k), k, t) }) };
  set(sel);
  const ro = new ResizeObserver(() => { rdraw?.(); Object.values(draws).forEach(f => f()) }); ro.observe(el.querySelector('#charts')); ro.observe(rad);
  el.querySelector('#fday').oninput = e => { cancelAnimationFrame(play); play = 0; set(+e.target.value) };
  el.querySelector('#fplay').onclick = () => { const r = el.querySelector('#fday'); if (REDUCE) { r.value = 365; return set(365) } if (play) { cancelAnimationFrame(play); play = 0; return } let t = 1, last = 0; const step = ts => { if (!el.isConnected) return; if (ts - last > 16) { last = ts; t = Math.min(365, t + 3); r.value = t; set(t) } play = t < 365 ? requestAnimationFrame(step) : 0 }; play = requestAnimationFrame(step) };
  el.querySelector('#tf').onsubmit = e => { e.preventDefault(); const g = A.log(), v = f => el.querySelector('#t-' + f).value; g.t = {pu:+v('pu'), pl:+v('pl'), pk:+v('pk')}; if (v('kg')) g.t.kg = +v('kg'); A.push('log-' + T); A.toast('Test saved'); futurePage() };
  el.addEventListener('click', e => { const b = e.target.closest('[data-tdel]'); if (!b) return; const d = b.dataset.tdel, g = A.S.log[d], old = g.t; delete g.t; A.push('log-' + d); futurePage(); A.toast('Test removed', () => { g.t = old; A.push('log-' + d); futurePage() }) }) }

// ---------- for the home page ----------
function nowCard() { const T = A.today(), list = day(T), m = nowM(), {cur, next} = nowOf(list, m); if (!cur) return ''; const left = cur.d - (m - cur.s + 1440) % 1440;
  return `<a class="card nowc" href="#day"><span class="meta">Right now, ${hm(m)}${dayN(T) >= 1 && dayN(T) <= 365 ? `, day ${dayN(T)} of 365` : ''}</span><b>${esc(cur.t)}</b><span>${dur(left)} left${next ? `. Next at ${hm(next.s)}: ${esc(next.t)}` : ''}</span></a>` }
function exportLife() { return Object.entries(A.S.log).filter(([, g]) => g.q || g.h || g.t || g.b).map(([d, g]) => ({date:d, checkin:g.q || {}, habits:Object.keys(g.h || {}), test:g.t || null, blocks_followed:Object.keys(g.b || {}).length})) }
const bed = () => base().find(b => b.k === 'sleep')?.s ?? (toM(A.wake()) + 1035) % 1440;
function now() { const T = A.today(), m = nowM(), {cur, next} = nowOf(day(T), m); return cur ? {k:cur.k, t:cur.t, m, clock:hm(m), left:dur(cur.d - (m - cur.s + 1440) % 1440), next:next ? hm(next.s) + ': ' + next.t : '', day:dayN(T)} : null }
return {day:dayPage, year:yearPage, future:futurePage, now, nowCard, exportLife, month:monthOf, figure, bed} };
