// The daily hour of training (6:00 to 7:00): a plan for every weekday, a guided session with the 3D figure,
// rest timers, logged reps, a stage roadmap and a water goal in glasses.
window.Workout = A => {
  const {esc} = A, $ = id => document.getElementById(id);
  const L = () => window.Moves?.list || [], mv = id => L().find(m => m.id === id);
  const stg = () => A.S.cfg.stage || 0, SN = ['Base', 'Strength', 'Control', 'Skills'];
  const yt = id => `https://www.youtube.com/watch?v=${id}`;
  // slot: a move id, or 4 ids by stage; optional dose override
  const WARM = [['highknees', '2 min'], ['armcircle', '1 min'], ['squat', '1 × 15 slow'], ['deepsquat', '1 min'], ['incline', '1 × 10 easy'], ['bridge', '1 × 15']];
  const COOL = [['fold', '45 s'], ['hipflexor', '45 s each side'], ['cobra', '45 s'], ['deepsquat', '1 min'], [{t:'Box breathing', x:'Breathe in for 4, hold 4, out 4, hold 4. It brings the heart rate down before your shower.'}, '1 min']];
  const WEEK = {
    1:{k:'mon', n:'Push and core', why:'Chest, shoulders and arms, then a strong middle.', main:[['incline', 'pushup', 'diamond', 'dip'], ['pushup', 'pike', 'pike', 'pike'], ['pike', 'diamond', 'dip', 'handstand'], ['plank', 'hollow', 'hollow', 'lsit'], ['bridge', 'plank', 'legraise', 'legraise']], fin:[['climber', '4 rounds of 40 s, 20 s rest']]},
    2:{k:'tue', n:'Legs and conditioning', why:'The biggest muscles, then your heart and lungs.', main:[['squat', 'squat', 'lunge', 'pistol'], ['bridge', 'lunge', 'pistol', 'lunge'], ['lunge', 'jumpsquat', 'jumpsquat', 'jumpsquat'], ['hollow', 'hollow', 'plank', 'lsit']], fin:[['burpee', '5 rounds of 30 s, 30 s rest']]},
    3:{k:'wed', n:'Pull and skill', why:'Back and biceps for posture, then balance work.', main:[['row', 'row', 'pullup', 'pullup'], ['hang', 'row', 'row', 'muscleup'], ['hang', 'hang', 'legraise', 'tucklever'], ['hollow', 'plank', 'handstand', 'handstand'], ['plank', 'hollow', 'hollow', 'lsit']], fin:[['highknees', '4 rounds of 30 s, 30 s rest']]},
    4:{k:'thu', n:'Conditioning circuit', why:'A lighter strength day: a fast circuit for stamina, then extra mobility.', main:[['climber', '4 rounds of 40 s, 20 s rest'], ['jumpsquat', '4 rounds of 40 s, 20 s rest'], [['pushup', 'pushup', 'diamond', 'diamond'], '4 rounds of 40 s, 20 s rest'], ['burpee', '4 rounds of 40 s, 20 s rest'], ['plank', '3 × 45 s']], fin:[['deepsquat', '2 min'], ['hipflexor', '1 min each side']]},
    5:{k:'fri', n:'Full body and skill', why:'Push, pull and legs in one session, plus your skill.', main:[['pushup', 'pushup', 'dip', 'dip'], ['row', 'pullup', 'pullup', 'muscleup'], ['squat', 'lunge', 'pistol', 'pistol'], ['handstand', 'handstand', 'lean', 'lean'], ['hollow', 'hollow', 'lsit', 'lsit']], fin:[['burpee', '3 × 8']]},
    6:{k:'sat', n:'Skill and core', why:'Slow, quality practice of the hard skills, then core.', main:[['handstand', 'handstand', 'handstand', 'handstand'], ['pushup', 'lean', 'lean', 'lean'], ['hang', 'hang', 'tucklever', 'tucklever'], ['hollow', 'hollow', 'lsit', 'lsit'], ['bridge', 'bridge', 'pistol', 'pistol']], fin:[['climber', '3 rounds of 40 s, 20 s rest']]},
    0:{k:'sun', n:'Recovery', why:'Muscles grow while you rest. Move easy and stretch long.', rest:1, main:[[{t:'Brisk walk outside', x:'30 minutes in daylight at a pace where you can still talk. No headphones for the first 10.'}, '30 min']], fin:[['highknees', '1 min'], ['armcircle', '1 min']]}};
  const dayOf = date => WEEK[A.toD(date || A.today()).getDay()];
  const pick = s => { if (Array.isArray(s) && s.length === 4 && s.every(x => typeof x === 'string')) s = [s]; const [slot, dose] = s, id = typeof slot === 'string' ? slot : Array.isArray(slot) ? slot[stg()] : null, m = id ? mv(id) : null; return {m, t:m ? m.n : slot.t, x:m ? '' : slot.x, dose:dose || m?.dose || ''} };
  const plan = date => { const D = dayOf(date); return {...D, ph:[['Warm-up', 8, D.rest ? [] : WARM.map(pick)], [D.rest ? 'Walk' : 'Main', D.rest ? 30 : 35, D.main.map(pick)], [D.rest ? 'Easy movement' : 'Finisher', D.rest ? 5 : 10, D.fin.map(pick)], ['Cool-down', D.rest ? 25 : 7, (D.rest ? [...COOL, ['fold', '1 min'], ['cobra', '1 min'], ['hipflexor', '1 min each side']] : COOL).map(pick)]].filter(p => p[2].length)} };
  const secs = d => { const m = d.match(/(\d+)\s*(min|s)\b/); if (!m) return 0; let s = +m[1] * (m[2] === 'min' ? 60 : 1); if (/each side/.test(d)) s *= 2; return s };
  // one dose -> the steps of the guided session
  function expand(it, ph) {
    const d = it.dose, r = d.match(/^(\d+) rounds? of (\d+) s, (\d+) s rest/), x = d.match(/^(\d+) × (.+)$/);
    if (r) return Array.from({length:+r[1]}, (_, i) => ({...it, ph, set:i + 1, of:+r[1], sec:+r[2], rest:+r[3], tgt:r[2] + ' s, as many as you can'}));
    if (x) { const timed = /\bs$/.test(x[2].trim()); return Array.from({length:+x[1]}, (_, i) => ({...it, ph, set:i + 1, of:+x[1], tgt:x[2], hold:timed, rest:ph === 'Main' ? (stg() < 2 ? 75 : 90) : ph === 'Finisher' ? 45 : 15})) }
    return [{...it, ph, set:1, of:1, sec:secs(d) || 60, tgt:d, rest:ph === 'Cool-down' || ph === 'Warm-up' ? 5 : 20}];
  }
  const stepsOf = date => plan(date).ph.flatMap(([ph, , items]) => items.flatMap(it => expand(it, ph)));

  // ---------- numbers ----------
  const best = () => { const b = {}; for (const g of Object.values(A.S.log || {})) for (const [id, v] of Object.entries(g.wk || {})) for (const n of v) if (n > (b[id] || 0)) b[id] = n; return b };
  const sessions = () => Object.entries(A.S.log || {}).filter(([, g]) => g.w).map(([d]) => d).sort();
  const GATE = [[['pushup', 15, 'push-ups in one set'], ['row', 12, 'Australian rows'], ['squat', 20, 'squats'], ['plank', 60, 's plank']], [['diamond', 12, 'diamond push-ups'], ['pullup', 5, 'pull-ups'], ['lunge', 10, 'lunges each side'], ['hollow', 40, 's hollow hold']], [['dip', 12, 'dips'], ['pullup', 8, 'pull-ups'], ['pistol', 3, 'pistol squats each side'], ['handstand', 30, 's wall handstand']]];

  // ---------- water ----------
  const kg = () => { const ds = Object.keys(A.S.log || {}).sort().reverse(); for (const d of ds) { const g = A.S.log[d]; if (g.q?.kg) return +g.q.kg; if (g.t?.kg) return +g.t.kg } return A.S.cfg.kg ? +A.S.cfg.kg : null };
  function water(date) { const w = kg() || 60, D = dayOf(date), g = A.log(date), ml = w * 35 + (D.rest ? 250 : 500) + (g.hot ? 500 : 0); return {kg:kg(), w, ml:Math.round(ml / 50) * 50, n:Math.ceil(ml / 250), got:g.wg || 0} }
  const toMin = t => { const [h, m] = String(t || '03:00').split(':').map(Number); return h * 60 + (m || 0) }, at = () => A.moveAt ? A.moveAt() : 360;
  const clk = m => { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') };
  function wplan(n) { const W = toMin(A.wake()), S = [[0, 'On waking, before anything else', 2, 1], [180, 'During your workout, small sips', 1, 2], [240, 'Right after the workout', 1, 3], [270, 'With breakfast', 1, 4], [540, 'With lunch', 1, 5], [780, 'At the afternoon reset', 1, 6], [450, 'Between classes', 1, 7], [890, 'With dinner', 1, 8], [90, 'During study, between the two problems', 1, 9], [330, 'First class break', 1, 10], [660, 'Mid-afternoon', 1, 11], [840, 'Early evening', 1, 12]];
    const out = []; let left = n; for (const s of S.sort((a, b) => a[3] - b[3])) { if (left <= 0) break; const c = Math.min(s[2], left); out.push([s[0], s[1], c]); left -= c } if (left > 0) out[0][2] += left; return out.sort((a, b) => a[0] - b[0]).map(([m, t, c]) => [clk(W + m), t, c]) }
  const glasses = (n, got, big) => `<div class="glasses${big ? ' big' : ''}" role="group" aria-label="Glasses of water">${Array.from({length:n}, (_, i) => `<button class="gl${i < got ? ' on' : ''}" data-gl="${i}" aria-label="Glass ${i + 1}${i < got ? ', drunk' : ''}"><svg viewBox="0 0 24 30" aria-hidden="true"><path d="M3 2h18l-2.2 24.5a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8z" class="gs"/><path d="M5.6 11h12.8l-1.5 15.2a1 1 0 0 1-1 .9H8.1a1 1 0 0 1-1-.9z" class="gw"/></svg></button>`).join('')}</div>`;
  function waterCard() { const v = water(), g = A.log();
    return `<div class="card water"><div class="hd"><h3>Water today</h3><span class="xp">${v.got} of ${v.n} glasses</span></div><p class="wbig"><b>${v.n}</b> glasses <span class="sub">of 250 ml, about ${(v.ml / 1000).toFixed(1)} litres</span></p>${glasses(v.n, v.got, 1)}
      <p class="sub">${v.kg ? `For ${v.kg} kg: 35 ml per kg, plus ${dayOf().rest ? '250 ml for the walk' : '500 ml for the hour of training'}${g.hot ? ', plus 500 ml for the heat' : ''}.` : `Worked out for 60 kg. <label class="row" style="display:inline-flex">Your weight <input type="number" id="wkg" min="25" max="200" step="0.5" style="width:5.5em" placeholder="kg"> kg</label>`} <label class="row" style="display:inline-flex"><input type="checkbox" class="ck" data-hot="1" ${g.hot ? 'checked' : ''}> Hot day or I sweated a lot (+2)</label></p>
      <details class="box"><summary>When to drink them</summary><ul class="wpl">${wplan(v.n).map(([t, x, c]) => `<li><time>${t}</time><span>${esc(x)}</span><b>${c} ${c > 1 ? 'glasses' : 'glass'}</b></li>`).join('')}</ul><p class="sub">Stop about 90 minutes before bed so sleep is not broken. Pale yellow urine means you drink enough. More is not better: spread it out, do not drink litres at once.</p></details></div>` }
  function waterMini() { const v = water(); return `<div class="card water mini"><div class="hd"><h3>Water</h3><a href="#body">${v.got} of ${v.n} glasses</a></div>${glasses(v.n, v.got)}</div>` }

  // ---------- cards ----------
  const lineOf = it => `${esc(it.t)} <span class="meta">${esc(it.dose)}</span>`;
  function todayCard() { const p = plan(), done = A.log().w, st = run(); let t = 0;
    return `<div class="card wtoday${done ? ' done' : ''}"><span class="meta">${clk(at())} to ${clk(at() + 60)} · ${p.rest ? 'recovery day' : SN[stg()] + ' stage'}</span><h2>${esc(new Date(A.toD(A.today())).toLocaleDateString('en', {weekday:'long'}))}: ${esc(p.n)}</h2><p class="sub">${esc(p.why)}</p>
      <ol class="wph">${p.ph.map(([n, min, items]) => { const s = t; t += min; return `<li><time>${clk(at() + s)}</time><div><b>${n}</b> <span class="meta">${min} min</span><small>${items.map(lineOf).join(', ')}</small></div></li>` }).join('')}</ol>
      <div class="row"><a class="btn y" href="#train">${st && st.d === A.today() && st.i > 0 ? 'Continue the session' : done ? 'Do it again' : 'Start the guided session'}</a><label class="row"><input type="checkbox" class="ck" data-work="${p.k}" ${done ? 'checked' : ''}> Trained today <span class="xp">20 XP</span></label></div></div>` }
  function weekCard() { const wd = new Date().getDay();
    return `<div class="hd" style="margin-top:34px"><div><h2>Your week</h2><p class="sub">One hour, every morning. Strength on Monday, Wednesday and Friday; legs Tuesday; a circuit Thursday; skills Saturday; Sunday is for rest.</p></div><div class="seg" role="group" aria-label="Stage">${SN.map((n, i) => `<button data-stage="${i}" class="${i === stg() ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <div class="wweek">${[1, 2, 3, 4, 5, 6, 0].map(d => { const D = WEEK[d], items = D.main.map(pick); return `<div class="tile ${d === wd ? 'on' : ''}"><span class="meta">${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]}</span><b>${esc(D.n)}</b>${items.map(it => `<span>${it.m ? `<button class="lnk" data-mv="${it.m.id}">${esc(it.t)}</button>` : esc(it.t)} <span class="meta">${esc(it.dose)}</span></span>`).join('')}</div>` }).join('')}</div>` }
  function numbers() { const b = best(), s = stg(), G = GATE[s], ss = sessions(), wk = ss.filter(d => d > A.plus(A.today(), -7)).length;
    const rows = L().filter(m => b[m.id]).map(m => `<li><span>${esc(m.n)}</span><b>${b[m.id]}${/ s|min/.test(m.dose) ? ' s' : ''}</b></li>`).join('');
    return `<div class="two" style="margin-top:34px"><div class="card"><h2>${G ? `Unlock the ${SN[s + 1]} stage` : 'Top stage reached'}</h2><p class="sub">${G ? 'Hit all four in one set to move up. Your best logged sets count.' : 'You are on the skills stage. Keep logging and hold the quality.'}</p>${G ? `<ul class="gate4">${G.map(([id, n, t]) => { const v = b[id] || 0; return `<li class="${v >= n ? 'ok' : ''}"><div class="bar"><i style="width:${Math.min(100, v / n * 100)}%"></i></div><span><b>${v}</b> of ${n} ${esc(t)}</span></li>` }).join('')}</ul>${G.every(([id, n]) => (b[id] || 0) >= n) ? `<button class="y" data-stage="${s + 1}">Move up to ${SN[s + 1]}</button>` : ''}` : ''}</div>
      <div class="card"><h2>Your numbers</h2><p class="sub">${ss.length} sessions logged, ${wk} in the last 7 days. Best set of each move.</p>${rows ? `<ul class="nums">${rows}</ul>` : '<p class="sub">Run a guided session and type your reps: your bests appear here.</p>'}</div></div>` }

  // ---------- the guided session (#train) ----------
  const KEY = 'tmf-wo', run = () => { try { return JSON.parse(localStorage[KEY] || 'null') } catch (e) { return null } }, save = r => { localStorage[KEY] = JSON.stringify(r) };
  let stage = null, tick = 0, ac = null;
  const beep = (f = 880, ms = 160) => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.15, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + ms / 1000); o.start(); o.stop(ac.currentTime + ms / 1000) } catch (e) {} try { navigator.vibrate?.(200) } catch (e) {} };
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
  function page() {
    const T = A.today(); let r = run(); if (!r || r.d !== T) { r = {d:T, i:0, mode:'ready', t0:Date.now(), reps:{}}; save(r) }
    const S = stepsOf(T), p = plan(T);
    if (r.i >= S.length) r.mode = 'end';
    const s = S[Math.min(r.i, S.length - 1)], nx = S[r.i + 1], showM = r.mode === 'rest' && nx ? nx.m : s.m;
    const phs = p.ph.map(x => x[0]), done = S.slice(0, r.i).length;
    A.main.innerHTML = `<section class="band wo"><div class="wrap"><div class="hd"><div><span class="meta">Guided session · ${esc(p.n)}</span><h1 class="woh">${r.mode === 'end' ? 'Session done' : esc(s.ph)}</h1></div><div class="row"><span class="woclk" id="woclk">0:00</span><a class="btn sm" href="#body">Leave</a></div></div>
      <div class="wobar" aria-label="${done} of ${S.length} steps"><i style="width:${done / S.length * 100}%"></i></div><div class="row wophs">${phs.map(n => `<span class="chip${n === s.ph && r.mode !== 'end' ? ' on' : ''}">${n}</span>`).join('')}<span class="sub">Step ${Math.min(r.i + 1, S.length)} of ${S.length}</span></div>
      <div class="two" style="margin-top:14px"><div><div class="stage" id="wostage"></div></div><div class="card wocard" id="wocard">${r.mode === 'end' ? endView(S, r) : stepView(s, nx, r, showM)}</div></div></div></section>`;
    const box = $('wostage'), mk = () => { if (!box.isConnected) return; box.innerHTML = ''; stage = window.THREE ? new window.Moves.Stage(box) : null; if (!stage?.ok) { box.innerHTML = '<p style="padding:20px" class="sub">This browser cannot show 3D here.</p>'; return } if (showM) stage.set(showM); else box.innerHTML = `<div class="wonom"><b>${esc(s.t)}</b><span>${esc(s.x || '')}</span></div>` };
    if (!showM && r.mode !== 'end') box.innerHTML = `<div class="wonom"><b>${esc(s.t)}</b><span>${esc(s.x || '')}</span></div>`;
    else if (r.mode === 'end') box.innerHTML = `<div class="wonom"><b>${S.length} steps</b><span>${mmss((r.end || Date.now()) / 1000 - r.t0 / 1000)} of training</span></div>`;
    else if (window.THREE) mk(); else { box.innerHTML = '<p style="padding:20px" class="sub">Loading the 3D figure…</p>'; A.three().then(mk, () => { box.innerHTML = '<p style="padding:20px">The 3D figure could not load. The steps still work.</p>' }) }
    clearInterval(tick); tick = setInterval(() => { if (!$('wocard')) { clearInterval(tick); return } upd() }, 250); upd();
  }
  function stepView(s, nx, r, showM) {
    const m = s.m, vid = m?.vid, cue = m ? `<ul class="wocue">${m.cue.map(c => `<li>${esc(c)}</li>`).join('')}</ul><p class="sub"><b>Watch for:</b> ${esc(m.err)}</p>` : `<p>${esc(s.x || '')}</p>`;
    const timed = s.sec && !s.hold;
    if (r.mode === 'rest') return `<span class="meta">Rest</span><div class="wotime" id="wotime">${mmss(s.rest)}</div><p>Breathe. Next: <b>${esc(nx ? nx.t : 'finish')}</b>${nx ? ` <span class="meta">${nx.of > 1 ? `set ${nx.set} of ${nx.of}, ` : ''}${esc(nx.tgt)}</span>` : ''}</p>${nx?.m ? `<p class="sub">${esc(nx.m.cue[0])}</p>` : ''}<div class="row"><button class="y" data-wo="next">Skip rest</button><button data-wo="add">+15 s</button></div>`;
    return `<span class="meta">${s.of > 1 ? `Set ${s.set} of ${s.of}` : esc(s.ph)}</span><h2>${esc(s.t)}</h2><p class="wotgt">${esc(s.tgt)}${s.hold ? ' <span class="sub">hold</span>' : ''}</p>
      ${timed ? `<div class="wotime" id="wotime">${mmss(r.mode === 'go' ? s.sec - (Date.now() - r.st) / 1000 : s.sec)}</div><div class="row">${r.mode === 'go' ? '<button data-wo="pause">Pause</button>' : `<button class="y" data-wo="go">${r.left ? 'Resume' : 'Start'}</button>`}<button data-wo="done">Done</button></div>`
      : `<label class="worep">${s.hold ? 'Seconds held' : 'Reps done'} <input type="number" id="wor" min="0" max="999" inputmode="numeric" value="${r.reps[r.i] ?? ''}" placeholder="${esc((s.tgt.match(/\d+/g) || ['']).pop())}"></label><div class="row"><button class="y" data-wo="set">Done set</button></div>`}
      ${cue}<div class="row" style="margin-top:6px">${vid ? `<a class="btn sm" href="${yt(vid)}" target="_blank" rel="noopener">▶ Form video</a>` : ''}<button class="sm" data-wo="back" ${r.i ? '' : 'disabled'}>Back</button><button class="sm" data-wo="skip">Skip</button></div>`;
  }
  function endView(S, r) { const by = {}; S.forEach((s, i) => { if (s.m && r.reps[i] != null) (by[s.m.id] ||= {n:s.t, v:[]}).v.push(r.reps[i]) });
    return `<h2>Well done</h2><p>${Object.keys(by).length ? 'You logged:' : 'No reps logged this time.'}</p><ul class="nums">${Object.values(by).map(x => `<li><span>${esc(x.n)}</span><b>${x.v.join(', ')}</b></li>`).join('')}</ul><p class="sub">Now: a warm shower ending with ${(() => { const s = Math.min(120, 30 + 15 * Math.max(0, Math.floor((A.toD(A.today()) - A.toD('2027-01-01')) / 6048e5))); return s >= 60 ? Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + s % 60 + ' s' : '') : s + ' s' })()} of cold, breakfast with protein, and 1 glass of water.</p><div class="row">${A.log().w ? '<span class="tag ok">Saved, 20 XP</span>' : '<button class="y" data-wo="finish">Save the session (20 XP)</button>'}<button data-wo="restart">Start again</button></div>` }
  function upd() { const r = run(); if (!r) return; const c = $('woclk'); if (c) c.textContent = r.on ? mmss(((r.end || Date.now()) - r.t0) / 1000) : '0:00'; const S = stepsOf(r.d), s = S[r.i], t = $('wotime'); if (!s || !t) return;
    if (r.mode === 'rest') { const left = s.rest + (r.plus || 0) - (Date.now() - r.st) / 1000; t.textContent = mmss(left); t.classList.toggle('low', left <= 5); if (left <= 0) { beep(1046, 260); go(r, 'next') } }
    else if (r.mode === 'go') { const left = (r.left ?? s.sec) - (Date.now() - r.st) / 1000; t.textContent = mmss(left); t.classList.toggle('low', left <= 5); if (left <= 3.2 && left > 0 && !r['b' + Math.ceil(left)]) { r['b' + Math.ceil(left)] = 1; save(r); beep(660, 90) } if (left <= 0) { beep(1046, 300); go(r, 'done') } } }
  function go(r, act) { const S = stepsOf(r.d), s = S[r.i]; if (!r.on && act !== 'restart') { r.on = 1; r.t0 = Date.now() }
    const clean = () => { delete r.st; delete r.left; delete r.plus; for (const k of Object.keys(r)) if (/^b\d$/.test(k)) delete r[k] };
    const toRest = () => { if (s.rest && r.i < S.length - 1) { clean(); r.mode = 'rest'; r.st = Date.now() } else { clean(); r.i++; r.mode = r.i >= S.length ? 'end' : 'ready'; if (r.mode === 'end') r.end = Date.now() } };
    if (act === 'go') { r.st = Date.now(); r.left = r.left ?? s.sec; r.mode = 'go' }
    else if (act === 'pause') { r.left = (r.left ?? s.sec) - (Date.now() - r.st) / 1000; r.mode = 'ready'; delete r.st }
    else if (act === 'done') { if (s.m && s.sec) r.reps[r.i] = s.sec; toRest() }
    else if (act === 'set') { const v = $('wor')?.value; if (v !== '' && v != null) { r.reps[r.i] = Math.max(0, Math.min(999, +v)); logRep(r) } toRest() }
    else if (act === 'next') { clean(); r.i++; r.mode = r.i >= S.length ? 'end' : 'ready'; if (r.mode === 'end') r.end = Date.now() }
    else if (act === 'add') r.plus = (r.plus || 0) + 15;
    else if (act === 'skip') { clean(); r.i++; r.mode = r.i >= S.length ? 'end' : 'ready'; if (r.mode === 'end') r.end = Date.now() }
    else if (act === 'back') { clean(); r.i = Math.max(0, r.i - 1); r.mode = 'ready' }
    else if (act === 'restart') { r = {d:A.today(), i:0, mode:'ready', t0:Date.now(), reps:{}} }
    else if (act === 'finish') { logRep(r); const g = A.log(r.d); g.w = plan(r.d).k; A.push('log-' + r.d); A.toast('+20 XP. Strong morning.') }
    save(r); page() }
  function logRep(r) { const S = stepsOf(r.d), wk = {}; S.forEach((s, i) => { if (s.m && r.reps[i] != null) (wk[s.m.id] ||= []).push(r.reps[i]) }); const g = A.log(r.d); g.wk = wk; A.push('log-' + r.d) }

  document.addEventListener('click', e => { const b = e.target.closest('[data-wo],[data-gl]'); if (!b) return;
    if (b.dataset.wo) { const r = run(); if (r) go(r, b.dataset.wo); return }
    const g = A.log(), k = +b.dataset.gl, v = water(); g.wg = (g.wg || 0) === k + 1 ? k : k + 1; g.h ||= {}; if (g.wg >= v.n) { if (!g.h.water) A.toast('Water goal reached'); g.h.water = 1 } else delete g.h.water; A.push('log-' + A.today()); A.route(true) });
  document.addEventListener('change', e => { const t = e.target; if (t.dataset.hot) { const g = A.log(); if (t.checked) g.hot = 1; else delete g.hot; A.push('log-' + A.today()); A.route(true) } else if (t.id === 'wkg' && +t.value >= 25) { A.S.cfg.kg = +t.value; A.push('cfg'); A.route(true) } });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'wor') { e.preventDefault(); const r = run(); if (r) go(r, 'set') } });

  const dayText = date => { const p = plan(date); return {t:p.rest ? 'Recovery: walk and stretch' : 'Exercise: ' + p.n, x:p.ph.map(([n, min, items]) => `${n} ${min} min: ${items.map(i => i.t).join(', ')}`).join('. ') + '. Open Body for the guided session. One glass of water during, one after.'} };
  return {page, todayCard, weekCard, numbers, waterCard, waterMini, dayText, name:date => plan(date).n, key:date => plan(date).k, plan, water, stepsOf};
};
