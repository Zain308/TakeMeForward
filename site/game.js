// Game layer: badges, level-up moments, a character that grows, the weekly report, a share card and reminders.
// Its own state (badges seen, last level) lives in this browser only, so it can never overwrite synced data.
window.Game = A => {
const {esc} = A, WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const GK = 'tmf-game', gs = () => { try { return JSON.parse(localStorage[GK] || 'null') } catch (e) { return null } }, gsave = g => { try { localStorage[GK] = JSON.stringify(g) } catch (e) {} };
const TIER = ['var(--ok)', 'var(--gold)', 'var(--acc)', '#b9a6f0'];
// [id, name, how to earn, glyph, tier, (stats) => [have, need]]
const B = [
 ['s1', 'First blood', 'Solve your first problem', '1', 0, s => [s.solved, 1]],
 ['s10', 'Ten down', 'Solve 10 problems', '10', 0, s => [s.solved, 10]],
 ['s50', 'Fifty', 'Solve 50 problems', '50', 1, s => [s.solved, 50]],
 ['s100', 'Century', 'Solve 100 problems', '100', 1, s => [s.solved, 100]],
 ['s250', 'Two-fifty', 'Solve 250 problems', '250', 2, s => [s.solved, 250]],
 ['s500', 'Half way', 'Solve 500 problems', '500', 3, s => [s.solved, 500]],
 ['m1', 'Into the middle', 'Solve a medium', 'M', 0, s => [s.med, 1]],
 ['h1', 'First hard', 'Solve a hard problem', 'H', 1, s => [s.hard, 1]],
 ['h10', 'Hard ten', 'Solve 10 hard problems', 'H10', 3, s => [s.hard, 10]],
 ['k3', 'Spark', '3 days in a row', '3d', 0, s => [s.streak, 3]],
 ['k7', 'Week warrior', '7 days in a row', '7d', 1, s => [s.streak, 7]],
 ['k30', 'Iron month', '30 days in a row', '30d', 2, s => [s.streak, 30]],
 ['k100', 'Hundred days', '100 days in a row', '100d', 3, s => [s.streak, 100]],
 ['e7', '3 a.m. warrior', 'Tick your first study block on 7 days', '3am', 1, s => [s.early, 7]],
 ['c7', 'Honest log', 'Morning check-in on 7 days', 'Zz', 0, s => [s.checkins, 7]],
 ['l1', 'Student', 'Finish a lesson', 'L', 0, s => [s.lessons, 1]],
 ['l25', 'Scholar', 'Finish 25 lessons', 'L25', 1, s => [s.lessons, 25]],
 ['lall', 'Professor', 'Finish every lesson', 'Pro', 3, s => [s.lessons, s.lessonsAll]],
 ['p1', 'Pattern found', 'Master your first pattern', 'P', 0, s => [s.pats, 1]],
 ['p50', 'Pattern hunter', 'Master 50 patterns', 'P50', 2, s => [s.pats, 50]],
 ['t1', 'Topic cleared', 'Clear a ladder topic', 'T', 1, s => [s.topics, 1]],
 ['t5', 'Five topics', 'Clear 5 ladder topics', 'T5', 2, s => [s.topics, 5]],
 ['t25', 'Top of the ladder', 'Clear all 25 topics', 'T25', 3, s => [s.topics, 25]],
 ['r25', 'Remember it', 'Re-solve 25 problems from memory', 'R', 1, s => [s.reviews, 25]],
 ['ct1', 'Contestant', 'Log your first contest', 'C', 0, s => [s.contests, 1]],
 ['ct10', 'Regular', 'Log 10 contests', 'C10', 2, s => [s.contests, 10]],
 ['q2', 'Two clean solves', 'Solve Q1 and Q2 in one contest', 'Q2', 1, s => [s.bestQ, 2]],
 ['q3', 'Three solves', 'Solve 3 in one contest', 'Q3', 2, s => [s.bestQ, 3]],
 ['u5', 'Upsolver', 'Upsolve 5 contest problems', 'U', 1, s => [s.ups, 5]],
 ['r1600', '1600', 'Reach a contest rating of 1600', '1600', 3, s => [s.rating, 1600]],
 ['b1', 'Reader', 'Finish a library resource', 'B', 0, s => [s.res, 1]],
 ['b10', 'Bookworm', 'Finish 10 library resources', 'B10', 2, s => [s.res, 10]],
 ['g1', 'Boss slayer', 'Beat your first boss', 'X', 2, s => [s.bosses, 1]],
 ['f25', 'Deep focus', 'Time one task for 25 minutes', '25m', 0, s => [s.bestMin, 25]],
 ['f600', 'Ten focused hours', 'Time 10 hours of tasks in total', '10h', 2, s => [s.focusMin, 600]],
 ['v25', 'Level 25', 'Reach level 25', '25', 1, s => [s.lv, 25]],
 ['v50', 'Level 50', 'Reach level 50', '50', 3, s => [s.lv, 50]]];
function stats() { const S = A.S, L = A.learn(), ids = A.allIds().filter(i => S.p[i]), d = ids.map(i => A.item(i).d), ls = A.ladStats(), ct = L.ct || [], logs = Object.values(S.log);
  return {solved:ids.length, med:d.filter(x => x === 'M').length, hard:d.filter(x => x === 'H').length, streak:A.streak(), early:logs.filter(g => g.r?.[0]).length, checkins:logs.filter(g => g.q?.sl !== undefined).length,
    lessons:Object.keys(L.l).filter(k => A.LES.has(k)).length, lessonsAll:A.LES.size, pats:ls.reduce((a, s) => a + s.done, 0), topics:ls.filter(s => s.sk || (s.done === s.T.pats.length && s.chk === s.T.check.length)).length,
    reviews:logs.reduce((a, g) => a + (g.v || 0), 0), contests:ct.length, bestQ:Math.max(0, ...ct.map(e => (e.q || []).filter(Boolean).length)), ups:(L.up || []).filter(u => u.d).length, rating:Math.max(0, ...ct.map(e => e.rt || 0)),
    res:Object.values(L.res).filter(r => r?.s === 2).length, bosses:Object.keys(L.b).length, lv:A.level().lv, ...(A.focus?.() || {focusMin:0, bestMin:0})} }
const medal = (b, on, sz = 64) => { const c = on ? TIER[b[4]] : '#3a4f7c', g = b[3], fs = g.length > 3 ? 15 : g.length > 2 ? 18 : 22;
  return `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true"><path d="M20 2h24l-6 16H26z" fill="${on ? '#26384d' : '#15254a'}"/><circle cx="32" cy="38" r="24" fill="${on ? c : '#101d3a'}" stroke="${c}" stroke-width="3"/><circle cx="32" cy="38" r="18" fill="none" stroke="${on ? '#07102455' : '#22355f'}" stroke-width="2"/><text x="32" y="${38 + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="700" font-family="Sora,sans-serif" fill="${on ? '#071024' : '#5d72a0'}">${esc(g)}</text></svg>` };
// ---------- celebrations ----------
const q = []; let open = false, ctT = 0;
const burst = () => REDUCE ? '' : `<div class="burst" aria-hidden="true">${[...Array(28)].map((_, i) => { const a = i / 28 * Math.PI * 2, r = 120 + (i % 4) * 45; return `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r)}px;--r:${i * 47}deg;--c:${TIER[i % 4]};animation-delay:${(i % 5) * 30}ms"></i>` }).join('')}</div>`;
const REDUCE = matchMedia('(prefers-reduced-motion:reduce)').matches;
function host() { let el = document.getElementById('cele'); if (!el) { el = document.createElement('div'); el.id = 'cele'; el.className = 'cele'; document.body.append(el); el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-cx]')) close() }) } return el }
function close() { const el = document.getElementById('cele'); if (el) el.classList.remove('on'); open = false; clearTimeout(ctT); if (q.length) setTimeout(next, 250) }
function next() { const it = q.shift(); if (!it) return; open = true; const el = host();
  if (it[0] === 'lv') { const [, lv] = it, r = A.RANK[Math.min(10, Math.floor(lv / 10))], nr = lv % 10 === 0 && lv > 0, gear = GEAR.find(g => g[0] === lv); el.innerHTML = `<div class="celc" role="dialog" aria-label="Level up">${burst()}<span class="sub">Level up</span><b class="celn">${lv}</b><h2>${nr ? 'New rank: ' : ''}${esc(r)}</h2><p>${gear ? `New gear: ${gear[1]}. Look at your character on Today.` : nr ? 'A new rank.' : `${10 - lv % 10} more levels to the next rank.`}</p><button class="y" data-cx>Keep climbing</button></div>` }
  else { const b = it[1]; el.innerHTML = `<div class="celc" role="dialog" aria-label="Badge earned">${burst()}<span class="sub">Badge earned</span><div class="celm">${medal(b, true, 120)}</div><h2>${esc(b[1])}</h2><p>${esc(b[2])}.</p><button class="y" data-cx>Nice</button></div>` }
  el.classList.add('on'); el.querySelector('[data-cx]').focus({preventScroll:true}); clearTimeout(ctT); ctT = setTimeout(close, 7000) }
addEventListener('keydown', e => { if (e.key === 'Escape' && open) close() });
function check() { const st = stats(), g = gs(), first = !g, G = g || {bd:{}, lvs:st.lv}; let ch = first;
  for (const b of B) { const [h, n] = b[5](st); if (h >= n && !G.bd[b[0]]) { G.bd[b[0]] = A.today(); ch = true; if (!first) q.push(['b', b]) } }
  if (st.lv > G.lvs) { if (!first) q.unshift(['lv', st.lv]); G.lvs = st.lv; ch = true } else if (st.lv < G.lvs) { G.lvs = st.lv; ch = true }
  if (ch) gsave(G); if (q.length && !open) setTimeout(next, 350) }
// ---------- character ----------
const GEAR = [[5, 'a headband'], [15, 'a belt'], [30, 'a cape'], [50, 'shoulder guards'], [80, 'a crown'], [100, 'a golden aura']], has = (lv, k) => lv >= GEAR[k][0];
function character(lv, id) { const b = Math.min(1, lv / 80), m = Math.min(1, .25 + lv / 110), dr = 8 * (1 - m), sy = 88 + dr, hy = 46 + dr * .7, sw = 28 + 22 * b, ww = 21 + 5 * b, cx = 100;
  let s = A.figure(b, m, lv > 0, id), back = '', front = '';
  if (has(lv, 5)) back += `<circle cx="100" cy="165" r="98" fill="#ffc85722"/>`;
  if (has(lv, 2)) back += `<path d="M${cx - sw + 4},${sy + 2}L${cx + sw - 4},${sy + 2}L${cx + sw + 16},300Q${cx},314 ${cx - sw - 16},300Z" fill="#3a78d8"/><path d="M${cx},${sy + 2}L${cx + sw - 4},${sy + 2}L${cx + sw + 16},300Q${cx + 20},310 ${cx},312Z" fill="#00000030"/>`;
  if (has(lv, 0)) front += `<rect x="${cx - 21}" y="${hy - 10}" width="42" height="7" rx="3" fill="#4ea8ff"/><path d="M${cx + 19},${hy - 8}l14,6l-12,4z" fill="#4ea8ff"/>`;
  if (has(lv, 1)) front += `<rect x="${cx - ww - 2}" y="196" width="${2 * ww + 4}" height="9" rx="2" fill="#ffc857"/><rect x="${cx - 6}" y="195" width="12" height="11" rx="2" fill="#071024" stroke="#ffc857" stroke-width="2"/>`;
  if (has(lv, 3)) front += [-1, 1].map(k => `<ellipse cx="${cx + k * (sw - 6)}" cy="${sy + 3}" rx="15" ry="9" fill="#ffc857"/><ellipse cx="${cx + k * (sw - 6)}" cy="${sy + 1}" rx="9" ry="4" fill="#fff3" />`).join('');
  if (has(lv, 4)) front += `<path d="M${cx - 20},${hy - 17}L${cx - 16},${hy - 36}L${cx - 8},${hy - 25}L${cx},${hy - 40}L${cx + 8},${hy - 25}L${cx + 16},${hy - 36}L${cx + 20},${hy - 17}Z" fill="#ffc857" stroke="#a87e22" stroke-width="1.5"/>`;
  return s.replace('</defs>', '</defs>' + back).replace(/<\/svg>$/, front + '</svg>') }
function charCard() { const L = A.level(), lv = L.lv, tier = Math.min(10, Math.floor(lv / 10)), nx = GEAR.find(g => g[0] > lv), G = gs() || {bd:{}}, got = B.filter(b => G.bd[b[0]]).sort((a, b) => (G.bd[b[0]] > G.bd[a[0]] ? 1 : -1)), st = A.streak();
  return `<div class="card charc"><div class="charf">${character(lv, 'ch')}</div><div class="chari"><span class="sub">Your character</span><h2>${esc(A.RANK[tier])}</h2><p class="sub">Level ${lv}${st ? `, ${st} day${st === 1 ? '' : 's'} in a row` : ''}</p>
  <div class="bar lvbar"><i style="width:${Math.round(L.part * 100)}%"></i></div><p class="sub">${L.lv >= 100 ? 'Top level' : `${L.next - L.xp} XP to level ${lv + 1}`}</p>
  <p>${nx ? `Level ${nx[0]} unlocks ${nx[1]}.` : 'Fully geared. Now keep it.'}</p>
  <a class="medals" href="#progress" aria-label="${got.length} of ${B.length} badges">${got.slice(0, 4).map(b => medal(b, true, 40)).join('')}<span>${got.length} of ${B.length} badges</span></a></div></div>` }
// ---------- weekly report ----------
function report() { const S = A.S, L = A.learn(), end = A.plus(A.today(), -1), days = [...Array(7)].map((_, i) => A.plus(end, i - 6)), inW = d => d >= days[0] && d <= end;
  const solved = A.allIds().filter(i => S.p[i] && inW(S.t[i])), les = Object.entries(L.l).filter(([k, d]) => A.LES.has(k) && inW(d)).length, act = days.filter(A.active), sl = days.map(d => S.log[d]?.q?.sl).filter(x => x !== undefined), ct = (L.ct || []).filter(e => inW(e.d)), up = (L.up || []).filter(u => inW(u.d)).length;
  const per = days.map(d => solved.filter(i => S.t[i] === d).length + Object.values(L.l).filter(x => x === d).length), top = Math.max(2, ...per), plan = 7 * A.pace();
  const ls = A.ladStats(), cur = ls.find(s => !s.sk && (s.done < s.T.pats.length || s.chk < s.T.check.length)), nextP = cur ? cur.T.pats.filter((p, k) => !cur.ok[k]).slice(0, 3).map(p => p.n) : [], nc = A.nextContest?.();
  const slip = []; const miss = days.filter(d => !A.active(d)); if (miss.length) slip.push(`${miss.length} day${miss.length > 1 ? 's' : ''} with nothing logged: ${miss.map(d => WD[A.toD(d).getDay()]).join(', ')}`); if (solved.length < plan) slip.push(`${plan - solved.length} problems short of the plan`); if (sl.length && sl.reduce((a, b) => a + b, 0) / sl.length < 6.5) slip.push(`sleep averaged ${(sl.reduce((a, b) => a + b, 0) / sl.length).toFixed(1)} h`); if (!ct.length) slip.push('no contest logged');
  const title = !act.length ? 'A quiet week. Start again today.' : solved.length >= plan ? `You beat the plan: ${solved.length} of ${plan} problems` : `${solved.length} of ${plan} planned problems`;
  return `<div class="card wrep"><div class="hd"><div><span class="sub">Week of ${esc(A.nice(days[0]))} to ${esc(A.nice(end))}</span><h2>${esc(title)}</h2></div><button class="sm y" data-share>Share card</button></div>
  <div class="lcfig">${[[solved.length, 'problems'], [les, 'lessons'], [act.length + '/7', 'active days'], [sl.length ? (sl.reduce((a, b) => a + b, 0) / sl.length).toFixed(1) + ' h' : 'none', 'sleep'], [(m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m} min`)(Math.round(days.reduce((a, d) => a + (A.focusDay?.(d) || 0), 0) / 60)), 'focused'], [ct.length, 'contests'], [up, 'upsolved']].map(([a, b]) => `<div><b>${esc(String(a))}</b><span>${b}</span></div>`).join('')}</div>
  <div class="wbars">${days.map((d, i) => `<div><i style="height:${per[i] / top * 100}%" class="${per[i] ? '' : 'z'}"></i><span>${WD[A.toD(d).getDay()]}</span></div>`).join('')}</div>
  <div class="two" style="margin-top:14px;gap:18px"><div><h3>What slipped</h3>${slip.length ? `<ul>${slip.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : '<p>Nothing. A clean week.</p>'}</div><div><h3>Next week's focus</h3><ul>${cur ? `<li>${esc(cur.T.t)}: ${nextP.map(esc).join(', ') || 'its checkpoint'}</li>` : ''}<li>${nc ? `${esc(nc.name)}, ${esc(nc.when)}` : 'One contest, live or virtual'}</li><li>${sl.length && sl.reduce((a, b) => a + b, 0) / sl.length < 6.5 ? 'In bed by your bedtime five nights out of seven' : 'Keep your bedtime and the 3:00 start'}</li></ul></div></div></div>` }
// ---------- badges page ----------
function badges() { const st = stats(), G = gs() || {bd:{}}, n = B.filter(b => G.bd[b[0]]).length;
  return `<section class="band"><div class="wrap"><div class="hd"><div><h2>Badges, ${n} of ${B.length}</h2><p class="sub">Earned ones keep their date. The ring under a locked one is how close you are.</p></div></div><div class="medalg">${B.map(b => { const [h, need] = b[5](st), on = !!G.bd[b[0]], f = Math.min(1, h / need);
  return `<div class="${on ? 'on' : ''}">${medal(b, on, 64)}<b>${esc(b[1])}</b><span class="sub">${on ? esc(A.nice(G.bd[b[0]])) : esc(b[2])}</span>${on ? '' : `<div class="bar"><i style="width:${Math.round(f * 100)}%"></i></div>`}</div>` }).join('')}</div></div></section>` }
// ---------- share card ----------
async function share() { const L = A.level(), st = stats(), G = gs() || {bd:{}}, W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  try { await Promise.all(['700 120px Sora', '600 40px Sora', '500 30px Inter'].map(f => document.fonts.load(f))) } catch (e) {}
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#081022'); g.addColorStop(1, '#13244a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(W - 120, 120, 10, W - 120, 120, 620); g.addColorStop(0, '#4ea8ff66'); g.addColorStop(1, '#4ea8ff00'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const svg = character(L.lv, 'sh').replace('<svg ', '<svg width="440" height="726" '), img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); try { await img.decode(); x.drawImage(img, 600, 300, 440, 726) } catch (e) {}
  x.fillStyle = '#3ddc97'; x.font = '600 40px Sora,sans-serif'; x.fillText('Take Me Forward', 80, 120);
  x.fillStyle = '#9fb0d4'; x.font = '500 32px Inter,sans-serif'; x.fillText(A.nice(A.today()), 80, 172);
  x.fillStyle = '#f4f7ff'; x.font = '700 190px Sora,sans-serif'; x.fillText(String(L.lv), 72, 420); x.font = '500 34px Inter,sans-serif'; x.fillStyle = '#9fb0d4'; x.fillText('level', 84, 470);
  x.fillStyle = '#4ea8ff'; x.font = '700 58px Sora,sans-serif'; x.fillText(A.RANK[Math.min(10, Math.floor(L.lv / 10))], 80, 560);
  const rows = [[st.solved, 'problems solved'], [st.streak, 'days in a row'], [st.pats, 'patterns mastered'], [B.filter(b => G.bd[b[0]]).length, 'badges'], [st.rating || 'not yet', 'contest rating']];
  rows.forEach(([v, l], i) => { const y = 690 + i * 120; x.fillStyle = '#f4f7ff'; x.font = '700 76px Sora,sans-serif'; x.fillText(String(v), 80, y); x.fillStyle = '#9fb0d4'; x.font = '500 30px Inter,sans-serif'; x.fillText(l, 80, y + 42) });
  x.fillStyle = '#22355f'; x.fillRect(80, H - 120, W - 160, 2); x.fillStyle = '#9fb0d4'; x.font = '500 28px Inter,sans-serif'; x.fillText('One pattern a day, 3:00 every morning.', 80, H - 70);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), url = URL.createObjectURL(blob), name = `takemeforward-${A.today()}.png`, el = host(); open = true;
  el.innerHTML = `<div class="celc shc" role="dialog" aria-label="Share card"><img src="${url}" alt="Your progress card: level ${L.lv}, ${st.solved} problems solved, ${st.streak} days in a row"><div class="row" style="justify-content:center"><button class="y" id="shdl">Save image</button>${navigator.canShare?.({files:[new File([blob], name, {type:'image/png'})]}) ? '<button id="shsh">Share</button>' : ''}<button data-cx>Close</button></div><p class="sub" id="shm"></p></div>`; el.classList.add('on');
  el.querySelector('#shdl').onclick = async () => { const m = el.querySelector('#shm'); try { await A.save(name, blob); m.textContent = 'Saved.' } catch (e) { m.textContent = e?.code === 'declined' ? 'Not saved.' : 'Saving is not possible here. Long-press or right-click the image to save it.' } };
  const sh = el.querySelector('#shsh'); if (sh) sh.onclick = () => navigator.share({files:[new File([blob], name, {type:'image/png'})], title:'Take Me Forward'}).catch(() => {}) }
document.addEventListener('click', e => { if (e.target.closest('[data-share]')) share() });
// ---------- reminders ----------
const RK = 'tmf-rem', remOn = () => localStorage[RK] === '1', two = n => String(n).padStart(2, '0');
const icsT = d => `${d.getUTCFullYear()}${two(d.getUTCMonth() + 1)}${two(d.getUTCDate())}T${two(d.getUTCHours())}${two(d.getUTCMinutes())}00Z`;
function ics() { const t = A.toD(A.plus(A.today(), 1)), ymd = `${t.getFullYear()}${two(t.getMonth() + 1)}${two(t.getDate())}`, [wh, wm] = A.wake().split(':').map(Number), ser = A.series?.() || {}, stamp = icsT(new Date());
  const ev = (uid, start, rule, sum, desc, alarm) => ['BEGIN:VEVENT', `UID:${uid}@takemeforward`, `DTSTAMP:${stamp}`, start, rule, `SUMMARY:${sum}`, `DESCRIPTION:${desc}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${sum}`, `TRIGGER:${alarm}`, 'END:VALARM', 'END:VEVENT'];
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Take Me Forward//EN', 'CALSCALE:GREGORIAN',
    ...ev('study', `DTSTART:${ymd}T${two(wh)}${two(wm)}00`, 'RRULE:FREQ=DAILY', 'Study block', 'Warm up, then today\'s two problems.', 'PT0M'),
    ...ev('mission', `DTSTART:${ymd}T190000`, 'RRULE:FREQ=DAILY', 'Is today\'s mission done?', 'Tick it on Today, check in, then wind down.', 'PT0M')];
  if (ser.weekly) L.push(...ev('weekly', `DTSTART:${icsT(new Date(ser.weekly.t * 1000))}\r\nDURATION:PT90M`, 'RRULE:FREQ=WEEKLY', 'LeetCode Weekly Contest', 'Register, then read all four titles first.', '-PT60M'));
  if (ser.biweekly) L.push(...ev('biweekly', `DTSTART:${icsT(new Date(ser.biweekly.t * 1000))}\r\nDURATION:PT90M`, 'RRULE:FREQ=WEEKLY;INTERVAL=2', 'LeetCode Biweekly Contest', 'Stay up for this one, bed right after.', '-PT60M'));
  L.push('END:VCALENDAR'); return L.join('\r\n') }
function remCard() { const N = 'Notification' in window, p = N ? Notification.permission : 'none';
  return `<section class="band"><div class="wrap two"><div class="card"><h2>Reminders that always ring</h2><p>Add your study block (${esc(A.wake())} every day), a 19:00 mission check and both LeetCode contests to your phone's calendar. Each contest rings an hour before it starts.</p><div class="row"><button class="y" id="icsb">Add to my calendar</button><span class="sub" id="icsm"></span></div><p class="sub">Open the saved file on your phone and choose your calendar.</p></div>
  <div class="card"><h2>Reminders in this tab</h2><p>While the site is open: your study block, an hour before a contest, and 19:00 if the mission is not done.</p><div class="row"><button id="remb">${remOn() ? 'Turn off' : 'Turn on'}</button><span class="sub" id="remm">${remOn() ? (p === 'granted' ? 'On, with notifications.' : 'On, shown inside the page.') : 'Off.'}</span></div><p class="sub">${N ? 'Browsers only show these while this tab is open, so use the calendar for anything important.' : 'This browser has no notifications, so they show inside the page.'}</p></div></div></section>` }
function wireRem() { const $ = id => document.getElementById(id);
  $('icsb').onclick = async () => { try { await A.save('takemeforward-reminders.ics', ics()); $('icsm').textContent = 'Saved.' } catch (e) { $('icsm').textContent = e?.code === 'declined' ? 'Not saved.' : 'Saving is not possible here.' } };
  $('remb').onclick = async () => { if (remOn()) { localStorage[RK] = '0'; A.route(true); return } localStorage[RK] = '1'; if ('Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission() } catch (e) {} } A.route(true) } }
function ping(k, title, body) { const LK = 'tmf-remlog', d = A.today(); let g = {}; try { g = JSON.parse(localStorage[LK] || '{}') } catch (e) {} if (g[k] === d) return; g[k] = d; localStorage[LK] = JSON.stringify(g);
  try { if ('Notification' in window && Notification.permission === 'granted') { new Notification(title, {body}); return } } catch (e) {} A.toast(`${title}. ${body}`) }
setInterval(() => { if (!remOn()) return; const n = new Date(), m = n.getHours() * 60 + n.getMinutes(), [wh, wm] = A.wake().split(':').map(Number), w = wh * 60 + wm;
  if (m >= w && m < w + 10) ping('study', 'Study block', 'Warm up, then today\'s two problems.');
  const c = A.nextContest?.(); if (c && c.t - n / 1000 <= 3600 && c.t - n / 1000 > 0) ping('c' + c.t, c.name + ' in an hour', 'Register now, water ready, read all four titles first.');
  if (m >= 1140 && m < 1200) { const left = Math.max(0, A.goal() - A.doneToday().length); if (left) ping('eve', 'Mission not finished', `${left} problem${left > 1 ? 's' : ''} left today.`) } }, 30000);
// ---------- hook after every page ----------
function after(tab) { const main = A.main; check();
  if (tab === 'home') { const col = main.querySelector('.wrap.two > .stack:nth-child(2)'); if (col) { const wd = new Date().getDay(); const x = charCard() + ([0, 1].includes(wd) ? report() : ''), nw = col.querySelector('.nowc'); nw ? nw.insertAdjacentHTML('afterend', x) : col.insertAdjacentHTML('afterbegin', x) } }
  if (tab === 'progress') { const s = main.querySelector('section'); if (s) s.insertAdjacentHTML('afterend', `<section class="band"><div class="wrap">${report()}</div></section>${badges()}`) }
  if (tab === 'setup') { main.insertAdjacentHTML('beforeend', remCard()); wireRem() }
  }
return {after, check, share, stats, character, badges:B} };
