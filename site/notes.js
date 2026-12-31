// Study notes before each day's problems, plus one Chai aur Code video a day.
window.Notes = A => {
  const {esc} = A;
  let N = null, wait = null;
  const load = () => wait ||= A.getC('data/notes.json').then(d => { N = d; N.title = new Map(N.series.map(([id, t]) => [id, t])); N.ord = new Map(N.series.map(([id], k) => [id, k])); fill() }).catch(e => { console.error(e); wait = null });
  const L = () => { const l = A.learn(); l.vw ||= {}; l.nr ||= {}; return l };
  const yt = id => `https://www.youtube.com/watch?v=${id}`;
  const clean = t => t.replace(/\s*\|\s*Chai aur (DSA|Leetcode|Code)[^|]*$/i, '').replace(/\s*\|\s*Chai aur.*$/i, '').trim();
  const topicsOf = ids => { const c = new Map(); for (const i of ids) { const t = typeof i === 'number' ? A.tiOf(i) : null; if (t !== null && t !== undefined) c.set(t, (c.get(t) || 0) + 1) } return [...c].sort((a, b) => b[1] - a[1]).map(x => x[0]) };
  const slugOf = i => typeof i === 'number' ? A.P[i]?.[3] : null;

  // The day's video: one already watched today, else the video for one of today's problems,
  // else the topic's concept video, else the next one in the series. No writes, so it is stable.
  function pick(ids, ti) {
    const vw = L().vw, T = A.today(), seen = v => vw[v];
    const today = Object.keys(vw).filter(v => vw[v] === T && N.title.has(v)).sort((a, b) => N.ord.get(a) - N.ord.get(b));
    if (today.length) return {id:today[0], why:'Watched today'};
    for (const i of ids) { const v = N.pv[slugOf(i)]; if (v && !seen(v)) return {id:v, why:'Walks through ' + A.item(i).t + ', one of today\'s problems'} }
    if (ti !== undefined) for (const v of N.topics[ti].vids) if (!seen(v)) return {id:v, why:'Explains ' + A.LAD[ti].t.toLowerCase() + ', today\'s topic'};
    const nx = N.series.find(([v]) => !seen(v));
    if (nx) return {id:nx[0], why:'Next in the series'};
    const all = N.series, k = Math.floor(Date.parse(T) / 864e5) % all.length;
    return {id:all[k][0], why:'You have watched them all. A rewatch.'};
  }

  const vidCard = (p, big) => { const w = L().vw[p.id]; return `<div class="vid${w ? ' done' : ''}${big ? ' big' : ''}"><a class="vplay" href="${yt(p.id)}" target="_blank" rel="noopener" aria-label="Play on YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></a><div><span class="meta">Today's video · Chai aur Code</span><b><a href="${yt(p.id)}" target="_blank" rel="noopener">${esc(clean(N.title.get(p.id)))}</a></b><small>${esc(p.why)}</small></div><label class="vw"><input type="checkbox" data-vw="${p.id}" ${w ? 'checked' : ''}> Watched <span class="xp">5 XP</span></label></div>` };

  function today(ids) {
    if (!N) { load(); return `<div class="ntc" data-nt="${esc(JSON.stringify(ids))}"></div>` }
    const ts = topicsOf(ids), ti = ts[0];
    const v = vidCard(pick(ids, ti));
    if (ti === undefined) return `<div class="ntc">${v}</div>`;
    const n = N.topics[ti], T = A.LAD[ti], read = L().nr[ti];
    const pats = [...new Map(ids.filter(i => typeof i === 'number').map(i => A.PAT.get(i)).filter(x => x?.p).map(x => [x.p.n, x.p])).values()];
    return `<details class="ntc"${read ? '' : ' open'}><summary><span class="meta">Read before you solve</span><b>${esc(T.t)}</b>${read ? '<span class="tag ok">Note read</span>' : ''}${ts.length > 1 ? `<span class="sub"> and ${ts.slice(1).map(t => `<a href="#n-${t}">${esc(A.LAD[t].t)}</a>`).join(', ')}</span>` : ''}</summary>
      <p class="pw">${esc(n.power)}</p>
      <table class="ops"><tbody>${n.ops.slice(0, 4).map(([o, py, c]) => `<tr><td>${esc(o)}</td><td><code>${esc(py)}</code></td><td>${esc(c)}</td></tr>`).join('')}</tbody></table>
      ${pats.length ? `<ul class="npats">${pats.map(p => `<li><b>${esc(p.n)}</b> <small>${esc(p.sig)}</small></li>`).join('')}</ul>` : ''}
      <p class="row"><a class="btn sm" href="#n-${ti}">Read the full note</a><span class="sub">What it is, every operation, why we use it, code and traps</span></p></details>${v}`;
  }

  function fill() { document.querySelectorAll('[data-nt]').forEach(el => { try { el.outerHTML = today(JSON.parse(el.dataset.nt)) } catch (e) { el.remove() } }) }

  function page(ti) {
    const main = A.main;
    if (!N) { main.innerHTML = '<section class="band"><div class="wrap"><p class="sub">Loading the note…</p></div></section>'; load().then(() => { if (location.hash === '#n-' + ti) A.route(true) }); return }
    const n = N.topics[ti], T = A.LAD[ti];
    if (!n || !T) { main.innerHTML = '<section class="band"><div class="wrap"><h1>No such note</h1><p><a href="#ladder">Back to the ladder</a></p></div></section>'; return }
    const read = L().nr[ti], probVids = T.pats.flatMap(p => [p.l, ...p.pr]).concat(T.check).map(i => [i, N.pv[slugOf(i)]]).filter(x => x[1]);
    const vids = [...new Set(n.vids)];
    const sec = (h, b) => `<section class="nsec"><h2>${h}</h2>${b}</section>`;
    main.innerHTML = `<section class="top band"><div class="wrap"><div class="herohd"><div><span class="meta">Study note ${ti + 1} of ${A.LAD.length}</span><h1>${esc(T.t)}</h1><p>${esc(n.power)}</p></div><div class="figs"><div class="fig0"><b>${n.ops.length}</b><span>powers</span></div><div class="fig0"><b>${T.pats.length}</b><span>patterns</span></div><div class="fig0"><b>${vids.length + probVids.length}</b><span>videos</span></div></div></div></div></section>
    <section class="band"><div class="wrap note">
      ${sec('What it is', `<p>${esc(n.what)}</p><p class="sub">Why it is on the ladder: ${esc(T.why)}</p>`)}
      ${sec('Its powers', `<div class="tw"><table class="ops full"><thead><tr><th>Operation</th><th>Python</th><th>Cost</th></tr></thead><tbody>${n.ops.map(([o, py, c]) => `<tr><td>${esc(o)}</td><td><code>${esc(py)}</code></td><td>${esc(c)}</td></tr>`).join('')}</tbody></table></div>`)}
      ${sec('Why we use it', `<ul class="nl">${n.why.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`)}
      ${sec('How to spot it in a problem', `<ul class="nl sig">${n.signals.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`)}
      ${sec('Python toolkit', `<pre class="ncode"><code>${esc(n.code)}</code></pre>`)}
      ${sec('Traps', `<ul class="nl trap">${n.traps.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`)}
      ${sec('The patterns you will learn', `<ol class="pats">${T.pats.map(p => `<li class="${[p.l, ...p.pr].every(i => A.S.p[i]) ? 'done' : ''}"><div><b>${esc(p.n)}</b><small>${esc(p.sig)}</small></div><a class="btn sm" href="${A.href(p.l)}">Learn it</a></li>`).join('')}</ol>`)}
      ${sec('Videos', `${vids.length ? `<p class="sub">Concept videos from Chai aur Code</p><ul class="vlist">${vids.map(v => vrow(v)).join('')}</ul>` : '<p class="sub">Chai aur Code has no concept video for this topic yet. The study links below cover it.</p>'}${probVids.length ? `<p class="sub">Problems from this topic, solved on video</p><ul class="vlist">${probVids.map(([i, v]) => vrow(v, A.item(i).t)).join('')}</ul>` : ''}`)}
      ${sec('Study material', `<ul class="nl links">${n.links.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`)}
      <div class="card nend"><label class="vw"><input type="checkbox" data-nr="${ti}" ${read ? 'checked' : ''}> I studied this note <span class="xp">10 XP</span></label><div class="row">${ti ? `<a class="btn sm" href="#n-${ti - 1}">Previous: ${esc(A.LAD[ti - 1].t)}</a>` : ''}${ti < A.LAD.length - 1 ? `<a class="btn sm" href="#n-${ti + 1}">Next: ${esc(A.LAD[ti + 1].t)}</a>` : ''}<a class="btn sm" href="#ladder">The ladder</a></div></div>
      <p class="sub">Videos: <a href="${N.src[0][1]}" target="_blank" rel="noopener">Chai aur DSA</a> and the <a href="${N.src[1][1]}" target="_blank" rel="noopener">Chai aur Code playlists</a> on YouTube.</p>
    </div></section>`;
  }
  const vrow = (v, extra) => { const w = L().vw[v]; return `<li class="${w ? 'done' : ''}"><a href="${yt(v)}" target="_blank" rel="noopener">${esc(extra || clean(N.title.get(v) || 'Video'))}</a><label class="vw"><input type="checkbox" data-vw="${v}" ${w ? 'checked' : ''}> Watched</label></li>` };

  document.addEventListener('change', e => {
    const t = e.target, D = t.dataset, l = L();
    if (D.vw) { if (t.checked) { l.vw[D.vw] = A.today(); A.toast('+5 XP') } else delete l.vw[D.vw]; A.push('learn'); A.route(true) }
    else if (D.nr !== undefined) { if (t.checked) { l.nr[D.nr] = A.today(); A.toast('+10 XP') } else delete l.nr[D.nr]; A.push('learn'); A.route(true) }
  });

  load();
  return {today, page, load, xp:() => { const l = L(); return Object.keys(l.vw).length * 5 + Object.keys(l.nr).length * 10 }, watched:() => Object.keys(L().vw).length};
};
