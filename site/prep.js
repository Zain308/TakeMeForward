'use strict';
// Prep hub: the interview side of the plan (revision lists from the 1000, CS subjects, SQL, system design, aptitude,
// behavioral, companies) and the daily challenge that starts on 11 January and never lets a day go missing.
window.Prep = A => {
  const e = A.esc, f = s => e(s).replace(/`([^`]+)`/g, '<code>$1</code>'), DIF = {E:'Easy', M:'Medium', H:'Hard'};
  let D = null, busy = null;
  const load = () => busy ||= A.getC('data/prep.json').then(d => D = d);
  const L = () => { const l = A.learn(); l.pp ||= {}; l.apps ||= []; l.mock ||= []; return l };
  const C = () => A.S.cfg, ch0 = () => C().start || '2027-01-11';
  const day = () => A.gap(ch0(), A.today()) + 1, logOf = d => A.S.log[d] || {};
  // revision lists: how many problems each ladder topic gets, by how often interviews ask it
  const W150 = [10, 7, 8, 8, 5, 6, 7, 8, 7, 8, 10, 4, 6, 6, 9, 3, 5, 9, 8, 3, 3, 3, 2, 3, 2], W75 = [5, 3, 4, 4, 2, 3, 4, 4, 4, 4, 5, 2, 3, 3, 5, 2, 2, 5, 4, 1, 1, 2, 1, 1, 1];
  const pick = W => A.LAD.flatMap((T, ti) => { const n = W[ti] || 0, out = []; for (const p of T.pats) if (out.length < n && p.l !== undefined && !out.includes(p.l)) out.push(p.l); for (const p of T.pats) for (const i of p.pr) if (out.length < n && !out.includes(i)) out.push(i); return out.map(i => [ti, i]) });
  let R150, R75; const rev = k => k === 'r75' ? (R75 ||= pick(W75)) : (R150 ||= pick(W150));
  const yt = id => 'https://www.youtube.com/watch?v=' + id, out = (h, t) => `<a href="${e(h)}" target="_blank" rel="noopener">${e(t)}</a>`;
  const smRun = () => { let n = 0, d = A.today(); if (logOf(d).sm !== 1) d = A.plus(d, -1); while (logOf(d).sm === 1) { n++; d = A.plus(d, -1) } return n };
  const smAll = () => Object.values(A.S.log).filter(g => g.sm === 1).length;
  const xp = () => { const l = L(); let x = 0; for (const k of Object.keys(l.pp)) x += k.startsWith('sql.') ? 10 : 5; for (const g of Object.values(A.S.log)) x += (g.sm === 1 ? 5 : 0) + (g.rz ? 5 : 0); return x + l.mock.length * 20 };

  // ---------- progress ----------
  function prog() { const pp = L().pp, r = {}, sv = l => [l.filter(([, i]) => A.S.p[i]).length, l.length];
    r.r150 = sv(rev('r150')); r.r75 = sv(rev('r75')); r.all = [A.allIds().filter(i => A.S.p[i]).length, 1000];
    if (D) { for (const t of D.tracks) { let c = 0; t.topics.forEach((_, i) => pp[t.k + '.t' + i] && c++); t.qa.forEach((_, i) => pp[t.k + '.q' + i] && c++); r[t.k] = [c, t.topics.length + t.qa.length] }
      r.sql = [D.sql.groups.flatMap(g => g[1]).filter(x => pp['sql.' + x[0]]).length, 50] }
    r.co = [L().mock.length, 10]; return r }
  const fr = a => a ? Math.min(1, a[0] / Math.max(1, a[1])) : 0;
  const ready = r => Math.round(100 * (.3 * fr(r.r150) + .15 * Math.min(1, r.all[0] / 400) + .15 * fr(r.sd) + .15 * (fr(r.oop) + fr(r.os) + fr(r.dbms) + fr(r.cn)) / 4 + .05 * fr(r.sql) + .1 * fr(r.beh) + .05 * fr(r.apt) + .05 * fr(r.co)));

  // ---------- the challenge banner on Today ----------
  function banner() { const T = A.today(), n = day(), g = logOf(T), on = A.active(T), y = A.plus(T, -1), yMiss = n > 1 && !A.active(y), late = new Date().getHours() >= 18, pl = C().pledge, st = A.streak(), sm = smRun();
    let cls, big, lab, h, p;
    if (n < 1) { cls = 'pre'; big = 1 - n; lab = big === 1 ? 'day to go' : 'days to go'; h = `The challenge starts ${A.nice(ch0())}`; p = 'Exams come first until then. On day 1 the streak, the heatmap and the one rule start: never miss a day.' }
    else if (n > 365) { cls = 'ok'; big = 365; lab = 'days done'; h = 'The year is complete'; p = 'Set a new start date on the Year page for the next one.' }
    else if (on) { cls = 'ok'; big = n; lab = 'day of 365'; h = `Day ${n} is saved`; p = `${st} ${st === 1 ? 'day' : 'days'} in a row. Everything else today is a bonus.` }
    else if (yMiss) { cls = 'warn'; big = n; lab = 'day of 365'; h = 'Yesterday was missed. Never miss twice.'; p = 'One missed day is an accident, two is a new habit. Solve one problem now, even the minimum day keeps the chain.' }
    else if (late) { cls = 'warn'; big = n; lab = 'day of 365'; h = `Day ${n} is not saved yet`; p = 'It is after 6 PM. Do the minimum day now: one easy problem, then 10 minutes re-solving one you solved before.' }
    else { cls = 'go'; big = n; lab = 'day of 365'; h = `Day ${n}: save it`; p = `Solve today's first problem and the day counts. ${st ? st + ' in a row so far.' : 'Start the chain today.'}` }
    const ez = !on && n >= 1 ? A.allIds().find(i => !A.S.p[i] && A.item(i).d === 'E') : undefined;
    return `<section class="band chb"><div class="wrap"><div class="chc ${cls}"><div class="chn"><b>${big}</b><span>${lab}</span></div><div class="chm"><h2>${e(h)}</h2><p>${e(p)}${ez !== undefined && cls === 'warn' ? ` Easy one: <a href="${A.href(ez)}">${e(A.item(ez).t)}</a>.` : ''}</p>${pl ? `<q>${e(pl)}</q>` : `<p class="sub"><a href="#prep">Write your pledge</a>: one sentence you will read every morning.</p>`}</div>
      <div class="cha">${!on && n >= 1 ? `<button class="sm y" data-pz="rz">Minimum day done</button>` : ''}<button class="sm${g.sm === 1 ? ' on' : ''}" data-pz="sm" aria-pressed="${g.sm === 1}">${g.sm === 1 ? 'Off social media today ✓' : 'I stayed off social media'}</button>${g.sm === 1 ? '' : `<button class="sm ghost" data-pz="slip">${g.sm === -1 ? 'Slip marked' : 'I slipped'}</button>`}<small>${sm} ${sm === 1 ? 'day' : 'days'} clean in a row, ${smAll()} in all · <a href="#prep">Prep hub</a></small></div></div></div></section>` }

  // ---------- pieces ----------
  const NAV = [['', 'Dashboard'], ['r150', 'Revision 150'], ['r75', 'Revision 75'], ['sql', 'SQL 50'], ['oop', 'OOP and LLD'], ['os', 'Operating systems'], ['dbms', 'Databases'], ['cn', 'Networks'], ['sd', 'System design'], ['apt', 'Aptitude'], ['beh', 'Behavioral'], ['co', 'Companies']];
  const nav = (cur, r) => `<nav class="pnav" aria-label="Prep tracks">${NAV.map(([k, n]) => { const p = k && r[k] ? Math.round(fr(r[k]) * 100) : null; return `<a href="#prep${k ? '-' + k : ''}" class="${k === cur ? 'on' : ''}"${k === cur ? ' aria-current="page"' : ''}><span>${n}</span>${p !== null ? `<i>${p}%</i>` : ''}</a>` }).join('')}<a href="#dsa"><span>All 1000 problems</span><i>${r.all[0]}</i></a></nav>`;
  const pbar = a => `<div class="bar"><i style="width:${fr(a) * 100}%"></i></div>`;
  const vids = v => `<div class="pvids">${v.map(([id, t, c, l]) => `<a class="pvid" href="${yt(id)}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" loading="lazy" width="160" height="90"><span><b>${e(t)}</b><small>${e(c)} · ${e(l)}</small></span></a>`).join('')}</div>`;
  const links = l => `<ul class="plinks">${l.map(([n, u, w]) => `<li>${out(u, n)}${w ? `<small>${e(w)}</small>` : ''}</li>`).join('')}</ul>`;
  const shell = (cur, r, hero, body) => { A.main.innerHTML = `<div id="prep"><section class="top band"><div class="wrap">${hero}</div></section><section class="band"><div class="wrap pgrid">${nav(cur, r)}<div class="stack">${body}</div></div></section></div>` };
  const hero = (h, p, figs) => `<div class="herohd"><div><h1>${h}</h1><p>${p}</p></div><div class="figs">${figs.map(([a, c]) => `<div class="fig0"><b>${a}</b><span>${c}</span></div>`).join('')}</div></div>`;

  // ---------- heatmap of the 365 days ----------
  function heat() { const S0 = ch0(), T = A.today(), m = {}, add = (d, v) => { if (d) m[d] = (m[d] || 0) + v };
    for (const d of Object.values(A.S.t)) add(d, 2); for (const d of Object.values(A.learn().l)) add(d, 2); for (const d of Object.values(L().pp)) add(d, 1);
    for (const [d, g] of Object.entries(A.S.log)) add(d, (g.v || 0) + Object.values(g.r || {}).filter(Boolean).length / 2 + (g.w ? 1 : 0) + (g.rz ? 1 : 0));
    const off = (A.toD(S0).getDay() + 6) % 7, cells = [], mon = []; let act = 0, miss = 0, best = 0, run = 0;
    for (let i = 0; i < off; i++) cells.push('<i class="x"></i>');
    for (let i = 0; i < 365; i++) { const d = A.plus(S0, i), fut = d > T, a = !fut && A.active(d), v = m[d] || 0, lv = a ? (v < 3 ? 1 : v < 6 ? 2 : v < 10 ? 3 : 4) : 0;
      if (a) { act++; run++; best = Math.max(best, run) } else if (!fut) { if (d < T) miss++; if (d < T) run = 0 }
      if (A.toD(d).getDate() === 1 || i === 0) mon.push([Math.floor((i + off) / 7), A.MN[A.toD(d).getMonth()]]);
      cells.push(`<i class="l${lv}${fut ? ' f' : ''}${!fut && !a && d < T ? ' m' : ''}${d === T ? ' t' : ''}" title="${A.nice(d)}${a ? ', active' : fut ? '' : d < T ? ', missed' : ''}"></i>`) }
    const cols = Math.ceil((365 + off) / 7);
    return {act, miss, best, html:`<div class="pheatw"><div class="pheatm" style="--c:${cols}">${mon.map(([c, n]) => `<span style="grid-column:${c + 1}">${n}</span>`).join('')}</div><div class="pheat" style="--c:${cols}" role="img" aria-label="${act} active days and ${miss} missed days since ${A.nice(S0)}">${cells.join('')}</div></div><div class="pheatk"><span>Less</span><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>More</span><i class="l0 m"></i><span>Missed</span></div>`} }

  // ---------- pages ----------
  function dash(r) { const n = day(), h = heat(), rd = ready(r), l = L(), offer = l.apps.some(a => a.st === 'offer'), T = A.today();
    const cards = [['r150', 'Revision 150', 'The classics from your 1000, every pattern covered'], ['r75', 'Revision 75', 'The short list for the last two weeks before an interview'], ['sql', 'SQL 50', 'The database questions, grouped by skill'], ['oop', 'OOP and LLD', 'Classes, SOLID, patterns, design a parking lot'], ['os', 'Operating systems', 'Processes, locks, deadlock, memory'], ['dbms', 'Databases', 'Normal forms, ACID, indexes'], ['cn', 'Networks', 'TCP, DNS, HTTP, TLS'], ['sd', 'System design', 'The building blocks and classic designs'], ['apt', 'Aptitude', 'Online test formulas and worked questions'], ['beh', 'Behavioral', 'STAR stories and your resume'], ['co', 'Companies', 'How each one interviews, your applications, mocks']];
    shell('', r, hero('Prep hub', n < 1 ? `Everything for the interview, in one place. The challenge starts ${A.nice(ch0())}: ${1 - n} ${1 - n === 1 ? 'day' : 'days'} to go.` : n > 365 ? 'The year is complete.' : `Day ${n} of 365. Everything for the interview, in one place.`, [[rd + '%', 'interview ready'], [Math.max(0, Math.min(365, n)), 'challenge day'], [A.streak(), 'days in a row'], [smRun(), 'days off social media']]),
    `${offer ? `<div class="card pwin"><h2>You got an offer</h2><p>This is what the year was for. Social media can come back whenever you want. Keep the 3:00 habit anyway.</p></div>` : ''}
    <div class="card pch"><div class="hd"><div><h2>The challenge</h2><p class="sub">${A.nice(ch0())} ${ch0().slice(0, 4)} to ${A.nice(A.plus(ch0(), 364))} ${A.plus(ch0(), 364).slice(0, 4)}. The date is set on the <a href="#year">Year page</a>.</p></div></div>
      <ol class="rules"><li><b>Never miss twice.</b> One missed day is an accident; two is a new habit.</li><li><b>A day counts</b> when you solve or review a problem, tick a routine step, finish a lesson, tick a prep topic, or do the minimum day.</li><li><b>The minimum day</b> is one easy problem and 10 minutes re-solving an old one. It exists for the worst days, not the normal ones.</li><li><b>No social media</b> until the offer letter. Delete the apps, not just the notifications. Tick it every night on Today.</li><li><b>Phone in another room</b> from 3:00 to 6:00.</li></ol>
      <label class="plab" for="pl-t">Your pledge, shown on Today every morning</label><div class="row"><textarea id="pl-t" rows="2" maxlength="240" placeholder="I will solve at least one problem every day until I get the job.">${e(C().pledge || '')}</textarea><button id="pl-s">Save pledge</button></div></div>
    <div class="card"><div class="hd"><div><h2>Your 365 days</h2><p class="sub">${h.act} active, ${h.miss} missed, longest run ${h.best}.</p></div></div>${h.html}</div>
    <div class="pcards">${cards.map(([k, t, s]) => `<a class="card pcard" href="#prep-${k}"><b>${t}</b><small>${s}</small>${pbar(r[k])}<span>${r[k] ? `${r[k][0]} of ${r[k][1]}` : ''}</span></a>`).join('')}</div>
    <div class="card"><h3>How the readiness score works</h3><p class="sub">Revision 150 counts 30%, all problems solved (up to 400) 15%, system design 15%, the four CS subjects 15%, behavioral 10%, SQL, aptitude and mock interviews 5% each. It is a guide for where to spend time, not a promise.</p></div>
    <div class="card"><h3>Free elsewhere</h3><p class="sub">Good free material from other places, to use alongside this plan.</p>${links(D.web)}${vids(D.tuf)}</div>`);
    A.main.querySelector('#pl-s').onclick = () => { const v = A.main.querySelector('#pl-t').value.trim(), old = C().pledge; if (v) C().pledge = v; else delete C().pledge; A.push('cfg'); A.toast(v ? 'Pledge saved' : 'Pledge cleared', () => { if (old) C().pledge = old; else delete C().pledge; A.push('cfg'); A.route(true) }) } }

  function revPage(k, r) { const list = rev(k), T = A.today(), by = new Map(); for (const [ti, i] of list) (by.get(ti) || by.set(ti, []).get(ti)).push(i);
    const dn = r[k][0], rv = list.filter(([, i]) => A.S.v[i] && A.gap(A.S.v[i], T) <= 30).length, nx = list.find(([, i]) => !A.S.p[i]);
    shell(k, r, hero(k === 'r75' ? 'Revision 75' : 'Revision 150', k === 'r75' ? 'The short list: the first pattern problems of every topic. Use it in the last two weeks before an interview.' : 'The classics from your 1000 problems, weighted by how often each topic comes up: trees, arrays and graphs most.', [[dn, 'solved'], [list.length - dn, 'left'], [rv, 'reviewed in 30 days']]),
    `<div class="card"><p>These are problems from your own 1000, not new ones: solving one here ticks it everywhere. Once solved, re-solve it from an empty editor and tap <b>Reviewed</b>. ${nx ? `Next: <a href="${A.href(nx[1])}">${e(A.item(nx[1]).t)}</a>.` : 'All solved. Keep reviewing.'}</p>${pbar(r[k])}</div>
    ${[...by].map(([ti, ids]) => `<div class="card"><div class="hd"><h3>${e(A.LAD[ti].t)}</h3><span class="sub">${ids.filter(i => A.S.p[i]).length} of ${ids.length} · <a href="#n-${ti}">Study note</a></span></div><ul class="list">${ids.map(i => A.row(i, {review:!!A.S.p[i]})).join('')}</ul></div>`).join('')}`) }

  function sqlPage(r) { const pp = L().pp;
    shell('sql', r, hero('SQL 50', 'The database questions online tests and data roles ask, from simple SELECT to window-style subqueries. Solve them in MySQL or PostgreSQL on LeetCode.', [[r.sql[0], 'solved'], [50 - r.sql[0], 'left'], ['10', 'XP each']]),
    `<div class="card"><p>Tick a problem after it passes on LeetCode. One a day alongside the DSA, or a group on a weekend. Learn the concepts first with the videos below.</p>${pbar(r.sql)}${vids(D.sql.vids)}${links(D.sql.links)}</div>
    ${D.sql.groups.map(([gn, rows]) => `<div class="card"><div class="hd"><h3>${e(gn)}</h3><span class="sub">${rows.filter(x => pp['sql.' + x[0]]).length} of ${rows.length}</span></div><ul class="list">${rows.map(([s, num, t, d]) => { const c = !!pp['sql.' + s], u = `https://leetcode.com/problems/${s}/`; return `<li class="it${c ? ' done' : ''}"><input type="checkbox" class="ck" data-pp="sql.${s}" ${c ? 'checked' : ''} aria-label="Solved: ${e(t)}"><div><b>${out(u, num + '. ' + t)}</b><div class="meta"><span class="${d}">${DIF[d]}</span>, ${e(gn)}</div></div><div class="row"><span class="xp">10 XP</span><a class="btn sm" href="${u}" target="_blank" rel="noopener">Solve</a></div></li>` }).join('')}</ul></div>`).join('')}`) }

  function trackPage(t, r) { const pp = L().pp, k = t.k;
    shell(k, r, hero(e(t.n), e(t.s), [[r[k][0], 'of ' + r[k][1] + ' done'], [t.topics.length, 'topics'], [t.qa.length, 'questions']]),
    `<div class="card"><div class="hd"><h3>Topics</h3><span class="sub">${t.topics.filter((_, i) => pp[k + '.t' + i]).length} of ${t.topics.length}</span></div><p class="sub">Tick a topic when you can explain it aloud in two minutes, without notes. 5 XP.</p><ul class="ptop">${t.topics.map(([h, x], i) => { const c = !!pp[k + '.t' + i]; return `<li class="${c ? 'done' : ''}"><input type="checkbox" class="ck" data-pp="${k}.t${i}" ${c ? 'checked' : ''} aria-label="I can explain ${e(h)}"><div><b>${e(h)}</b><p>${f(x)}</p></div></li>` }).join('')}</ul></div>
    <div class="card"><div class="hd"><h3>${k === 'apt' ? 'Worked questions' : 'Interview questions'}</h3><span class="sub">${t.qa.filter((_, i) => pp[k + '.q' + i]).length} of ${t.qa.length}</span></div><p class="sub">${k === 'apt' ? 'Solve it on paper first, then open the answer.' : 'Answer aloud first, as if in the interview, then open the model answer.'} Tick it when yours was as good. 5 XP.</p><div class="pqa">${t.qa.map(([q, a], i) => { const c = !!pp[k + '.q' + i]; return `<div class="qa${c ? ' done' : ''}"><input type="checkbox" class="ck" data-pp="${k}.q${i}" ${c ? 'checked' : ''} aria-label="Answered: ${e(q)}"><details><summary>${f(q)}</summary><p>${f(a)}</p></details></div>` }).join('')}</div></div>
    <div class="card"><h3>Watch</h3>${vids(t.vids)}<h3>Read</h3>${links(t.links)}</div>`) }

  function coPage(r) { const l = L(), ST = [['applied', 'Applied'], ['test', 'Online test'], ['int', 'Interviewing'], ['offer', 'Offer'], ['no', 'Rejected']], T = A.today();
    shell('co', r, hero('Companies', 'How the big ones usually interview, your applications, and your mock interviews. Processes change: check each company\'s own page before you apply.', [[l.apps.length, 'applications'], [l.apps.filter(a => a.st === 'int').length, 'interviewing'], [l.mock.length, 'mock interviews']]),
    `<div class="card"><h3>Mock interviews</h3><p class="sub">The closest thing to the real round. Aim for one a week from month 4: with a friend, or on Pramp or interviewing.io. 20 XP each.</p><form id="mk-f" class="pform"><select id="mk-k" aria-label="Kind"><option>Coding</option><option>System design</option><option>Behavioral</option></select><select id="mk-s" aria-label="How it went">${[5, 4, 3, 2, 1].map(x => `<option value="${x}">${x} of 5</option>`).join('')}</select><input id="mk-n" placeholder="What to fix next time" maxlength="120" aria-label="Note"><button>Add</button></form>${l.mock.length ? `<ul class="plog">${l.mock.map((m, i) => ({m, i})).reverse().map(({m, i}) => `<li><time>${A.nice(m.d)}</time><b>${e(m.k)}</b><span>${m.s} of 5</span><small>${e(m.n || '')}</small><button class="sm ghost" data-mkx="${i}" aria-label="Remove">✕</button></li>`).join('')}</ul>` : ''}</div>
    <div class="card"><h3>Applications</h3><p class="sub">Track every one until the offer. Apply with referrals when you can: ask people you met through GSoC and DevWeekends.</p><form id="ap-f" class="pform"><input id="ap-c" placeholder="Company" maxlength="60" required aria-label="Company"><input id="ap-r" placeholder="Role" maxlength="60" aria-label="Role"><button>Add</button></form>${l.apps.length ? `<ul class="plog">${l.apps.map((a, i) => `<li><time>${A.nice(a.d)}</time><b>${e(a.c)}</b><span>${e(a.r || '')}</span><select data-aps="${i}" aria-label="Status for ${e(a.c)}">${ST.map(([v, n]) => `<option value="${v}" ${a.st === v ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="sm ghost" data-apx="${i}" aria-label="Remove">✕</button></li>`).join('')}</ul>` : ''}</div>
    ${D.co.map(c => `<div class="card"><h3>${e(c.n)}</h3><p><b>Usual process.</b> ${e(c.r)}</p><p><b>What to stress.</b> ${e(c.w)}</p><div class="row">${c.l.map(([n, u]) => `<a class="btn sm" href="${e(u)}" target="_blank" rel="noopener">${e(n)}</a>`).join('')}</div></div>`).join('')}`);
    A.main.querySelector('#mk-f').onsubmit = ev => { ev.preventDefault(); const $v = id => A.main.querySelector(id).value; l.mock.push({d:T, k:$v('#mk-k'), s:+$v('#mk-s'), n:$v('#mk-n').trim()}); A.push('learn'); A.toast('Mock interview logged, 20 XP'); A.route(true) };
    A.main.querySelector('#ap-f').onsubmit = ev => { ev.preventDefault(); const c = A.main.querySelector('#ap-c').value.trim(); if (!c) return; l.apps.push({d:T, c, r:A.main.querySelector('#ap-r').value.trim(), st:'applied'}); A.push('learn'); A.route(true) } }

  function page(k = '') { if (!D) { A.main.innerHTML = '<div class="band"><div class="wrap"><h1>Prep hub</h1><p class="sub">Loading the tracks…</p></div></div>'; load().then(() => A.route(true), () => { A.main.innerHTML = '<div class="band"><div class="wrap"><h1>Prep hub</h1><p class="sub">The tracks could not load. Check your connection and reload.</p></div></div>' }); return }
    const r = prog(), t = D.tracks.find(x => x.k === k);
    if (k === 'r150' || k === 'r75') revPage(k, r); else if (k === 'sql') sqlPage(r); else if (k === 'co') coPage(r); else if (t) trackPage(t, r); else dash(r) }

  // ---------- events ----------
  document.addEventListener('change', ev => { const t = ev.target;
    if (t.dataset.pp) { const l = L(); if (t.checked) l.pp[t.dataset.pp] = A.today(); else delete l.pp[t.dataset.pp]; A.push('learn'); if (t.checked) A.toast(`+${t.dataset.pp.startsWith('sql.') ? 10 : 5} XP`); A.route(true) }
    else if (t.dataset.aps) { const a = L().apps[+t.dataset.aps]; if (!a) return; a.st = t.value; A.push('learn'); if (t.value === 'offer') A.toast('An offer. This is what the year was for.'); A.route(true) } });
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-pz],[data-mkx],[data-apx]'); if (!b) return; const l = L();
    if (b.dataset.mkx) { l.mock.splice(+b.dataset.mkx, 1); A.push('learn'); return A.route(true) }
    if (b.dataset.apx) { l.apps.splice(+b.dataset.apx, 1); A.push('learn'); return A.route(true) }
    const g = A.log(), k = b.dataset.pz, was = {rz:g.rz, sm:g.sm}, undo = () => { for (const x of ['rz', 'sm']) if (was[x] === undefined) delete g[x]; else g[x] = was[x]; A.push('log-' + A.today()); A.route(true) };
    if (k === 'rz') { g.rz = 1; A.toast('Minimum day done. The chain holds.', undo) }
    else if (k === 'sm') { if (g.sm === 1) delete g.sm; else { g.sm = 1; A.toast('Another clean day, 5 XP', undo) } }
    else if (k === 'slip') { if (g.sm === -1) delete g.sm; else { g.sm = -1; A.toast('Marked. The count starts again tomorrow: delete the app that got you.', undo) } }
    A.push('log-' + A.today()); A.route(true) });

  return {page, banner, xp, load};
};
