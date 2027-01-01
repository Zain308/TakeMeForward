// Task timer: a Start button on every task. One task runs at a time, shown in a bar at the bottom.
// The running timer lives in this browser (tmf-timer); finished sessions go into the day's log (S.log[d].tm) and sync.
window.Timer = A => {
const {esc} = A, K = 'tmf-timer', two = n => String(n).padStart(2, '0');
const get = () => { try { return JSON.parse(localStorage[K] || 'null') } catch (e) { return null } }, set = v => { if (v) localStorage[K] = JSON.stringify(v); else localStorage.removeItem(K) };
const el = () => { const T = get(); return T ? T.acc + (T.paused ? 0 : Date.now() - T.t0) : 0 };
const fmt = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}:${two(m)}:${two(s % 60)}` : `${two(m)}:${two(s % 60)}` };
const mins = sec => { const m = Math.round(sec / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min` };
const day = (d = A.today()) => A.S.log[d]?.tm || [];
const spent = (k, d) => day(d).filter(x => x.k === k).reduce((a, x) => a + x.sec, 0);
const total = d => day(d).reduce((a, x) => a + x.sec, 0);
const ICON = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>';
// ---------- start, pause, stop ----------
function start(k, t, m, p) { const T = get(); if (T && T.k === k) { if (T.paused) toggle(); return } if (T) stop(false, true);
  set({k, t, m:+m || 25, p:p ?? null, t0:Date.now(), acc:0, paused:false, warned:false, d:A.today(), at:new Date().toTimeString().slice(0, 5)}); bar(); mark(); A.toast(`Started: ${t}. ${+m || 25} minutes planned.`) }
function toggle() { const T = get(); if (!T) return; if (T.paused) { T.t0 = Date.now(); T.paused = false } else { T.acc += Date.now() - T.t0; T.paused = true } set(T); bar() }
function stop(solved, quiet) { const T = get(); if (!T) return; const sec = Math.round(el() / 1000); set(null); document.title = base;
  if (sec >= 30) { const g = A.log(T.d); (g.tm ||= []).push({k:T.k, t:T.t, s:T.at, sec}); A.push('log-' + T.d) }
  if (solved && T.p !== null && !A.S.p[T.p]) A.solve(T.p, true);
  bar(); if (!quiet) { if (sec >= 30) A.toast(`${mins(sec)} on ${T.t}${solved ? ', solved' : ''}`); else A.toast('Timer stopped. Under 30 seconds is not logged.') }
  A.route(true) }
function cancel() { const T = get(); if (!T) return; set(null); document.title = base; bar(); mark(); A.toast(`Timer for ${T.t} cancelled`, () => { set(T); bar(); mark() }) }
// ---------- the bar ----------
const base = document.title; let box = null;
function bar() { box ||= Object.assign(document.createElement('div'), {id:'tbar', className:'tbar'}); if (!box.isConnected) document.body.append(box);
  const T = get(); document.body.classList.toggle('timing', !!T); if (!T) { box.innerHTML = ''; return }
  box.innerHTML = `<div class="tbin"><svg class="tring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" fill="none" stroke="#22355f" stroke-width="4"/><circle id="tarc" cx="22" cy="22" r="19" fill="none" stroke="var(--ok)" stroke-width="4" stroke-linecap="round" stroke-dasharray="119.4" stroke-dashoffset="119.4" transform="rotate(-90 22 22)"/></svg>
  <div class="tlab"><span class="sub" id="tst">${T.paused ? 'Paused' : 'Running'}, ${T.m} min planned</span><b>${esc(T.t)}</b></div><b class="tclock" id="tclk" aria-live="off">00:00</b>
  <div class="row"><button class="sm" id="tpp">${T.paused ? 'Resume' : 'Pause'}</button>${T.p !== null && !A.S.p[T.p] ? '<button class="sm y" id="tsv">Solved</button>' : ''}<button class="sm${T.p !== null && !A.S.p[T.p] ? '' : ' y'}" id="tdn">Done</button><button class="sm" id="tcx" aria-label="Cancel the timer">✕</button></div></div>`;
  box.querySelector('#tpp').onclick = toggle; box.querySelector('#tdn').onclick = () => stop(false); box.querySelector('#tcx').onclick = cancel; const sv = box.querySelector('#tsv'); if (sv) sv.onclick = () => stop(true); tick() }
function tick() { const T = get(); if (!T || !box) return; const ms = el(), f = Math.min(1, ms / (T.m * 60000)), over = ms > T.m * 60000, c = box.querySelector('#tclk'), a = box.querySelector('#tarc');
  if (c) c.textContent = fmt(ms); if (a) { a.style.strokeDashoffset = 119.4 * (1 - f); a.style.stroke = over ? 'var(--acc)' : 'var(--ok)' } box.classList.toggle('over', over);
  if (over) { const s = box.querySelector('#tst'); if (s) s.textContent = `Over by ${fmt(ms - T.m * 60000)}` }
  document.title = `${fmt(ms)} ${T.t}`;
  if (over && !T.warned) { T.warned = true; set(T); const msg = T.p !== null ? 'Time is up. Open the idea or a hint, then write the solution.' : 'Time is up. Wrap it up and move on.'; try { if ('Notification' in window && Notification.permission === 'granted') new Notification(`${T.m} minutes: ${T.t}`, {body:msg}); else A.toast(`${T.m} minutes on ${T.t}. ${msg}`) } catch (e) { A.toast(msg) } } }
setInterval(tick, 1000);
// ---------- Start buttons on every task ----------
const btn = (k, t, m, p) => { const T = get(), on = T?.k === k, sp = spent(k); return `<button type="button" class="sm tgo${on ? ' on' : ''}" data-tk="${esc(k)}" data-tt="${esc(t)}" data-tm="${m}"${p !== undefined && p !== null ? ` data-tp="${p}"` : ''} aria-label="${on ? 'Timer running' : 'Start a timer'} for ${esc(t)}">${ICON}${on ? 'Running' : sp ? `Again, ${mins(sp)}` : 'Start'}</button>` };
const DM = {E:20, M:40, H:60};
function mark() { const m = A.main; if (!m) return; const T = get();
  // task rows (Today, Day, upsolves)
  m.querySelectorAll('li.it').forEach(li => { if (li.querySelector('.tgo, [data-hab]')) return; const b = li.querySelector('b'), t = b?.textContent.replace('Solved before', '').replace('⚑', '').trim(); if (!t) return; const ck = li.querySelector('[data-solve]'), p = ck ? ck.dataset.solve : null, d = li.querySelector('.E,.M,.H')?.className.match(/[EMH]/)?.[0];
    const k = p !== null ? 'p:' + p : 'x:' + t, mm = p !== null ? DM[d] || 40 : /lesson/i.test(li.textContent) ? 40 : /upsolve/i.test(li.textContent) ? 45 : 15, row = li.querySelector('.row') || li.lastElementChild;
    const html = btn(k, t, mm, p !== null && /^\d+$/.test(p) ? +p : null); if (li.querySelector('.row')) row.insertAdjacentHTML('afterbegin', html); else row.insertAdjacentHTML('afterend', `<div class="row">${html}</div>`) });
  // Day timeline blocks
  m.querySelectorAll('.tl li').forEach(li => { if (li.querySelector('.tgo')) return; const b = li.querySelector('div > b'), t = b?.textContent.trim(), mm = +(li.querySelector('time small')?.textContent.match(/(\d+)\s*min/)?.[1] || 0) + 60 * +(li.querySelector('time small')?.textContent.match(/(\d+)\s*h/)?.[1] || 0); if (!t || !mm || /^sleep$/i.test(t)) return; b.insertAdjacentHTML('afterend', ' ' + btn('b:' + t, t, mm)) });
  // the problem page
  const h = location.hash.match(/^#p-(\d+)$/); if (h && !m.querySelector('h1 + .tgo, .tgo.big')) { const h1 = m.querySelector('h1'), wm = m.querySelector('.wmeta'); if (h1) { const it = A.item(+h[1]), b = btn('p:' + h[1], it.t, DM[it.d] || 40, +h[1]); if (wm) wm.insertAdjacentHTML('beforeend', b.replace('sm tgo', 'sm tgo big')); else h1.insertAdjacentHTML('afterend', b.replace('sm tgo', 'tgo big')) } }
  // focus total on Today
  if (/^(#home|#today)?$/.test(location.hash)) { const q = m.querySelector('.quest'); if (q && !q.querySelector('.tfoc')) { const s = total(); q.insertAdjacentHTML('beforeend', `<span class="tfoc">${s ? `Focused today: ${mins(s)}${T ? ', timer running' : ''}` : 'Tap Start on a task to time it'}</span>`) } } }
let mt = 0; new MutationObserver(() => { cancelAnimationFrame(mt); mt = requestAnimationFrame(mark) }).observe(document.getElementById('main'), {childList:true, subtree:true});
document.addEventListener('click', e => { const b = e.target.closest('.tgo'); if (!b) return; e.preventDefault(); const D = b.dataset, T = get();
  if (T?.k === D.tk) { document.getElementById('tbar')?.querySelector('button')?.focus(); return } start(D.tk, D.tt, D.tm, D.tp !== undefined ? +D.tp : null);
  document.querySelectorAll('.tgo').forEach(x => { x.classList.toggle('on', x.dataset.tk === D.tk); if (x.dataset.tk === D.tk) x.innerHTML = ICON + 'Running' }) });
// XP: 1 for every 10 focused minutes, at most 30 a day
const xp = () => Object.values(A.S.log).reduce((a, g) => a + Math.min(30, Math.floor((g.tm || []).reduce((s, x) => s + x.sec, 0) / 600)), 0);
const stats = () => { const all = Object.values(A.S.log).flatMap(g => g.tm || []); return {focusMin:Math.round(all.reduce((a, x) => a + x.sec, 0) / 60), bestMin:Math.round(Math.max(0, ...all.map(x => x.sec)) / 60)} };
bar();
return {xp, stats, total, mins, mark} };
