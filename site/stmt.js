/* The LeetCode statement inside the workspace.
   The text is not stored in this site: the browser loads it when a problem opens, from the open
   doocs/leetcode repository on GitHub (pinned to one commit), and keeps the last 150 in this browser.
   The HTML is rebuilt tag by tag from an allow list, so nothing in it can run. The examples
   become test cases for problems that have no worked tests yet. */
window.Stmt = (() => {
const SHA = '78adb6ba9c54f831bea74729323ab97366b38c22', RAW = `https://raw.githubusercontent.com/doocs/leetcode/${SHA}/solution/`;
const pad = n => String(n).padStart(4, '0');
const url = (n, t) => { const lo = Math.floor(n / 100) * 100; return `${RAW}${pad(lo)}-${pad(lo + 99)}/${encodeURIComponent(pad(n) + '.' + t.replace(/\?/g, '').trim())}/README_EN.md` };
const KEY = 'lcst-v1', CAP = 150, mem = new Map();
const store = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) { return {} } };
const keep = (n, v) => { try { const s = store(); s[n] = v; const ks = Object.keys(s); if (ks.length > CAP) ks.sort((a, b) => s[a].at - s[b].at).slice(0, ks.length - CAP).forEach(k => delete s[k]); localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) {} };
function parse(md) {
  const a = md.indexOf('<!-- description:start -->'), b = md.indexOf('<!-- description:end -->'); if (a < 0 || b < a) return null;
  const tags = [], fm = md.match(/^---\r?\n([\s\S]*?)\r?\n---/), tl = fm && fm[1].match(/tags:\r?\n((?:[ \t]+-[^\n]*\n?)*)/);
  if (tl) for (const l of tl[1].split('\n')) { const x = l.match(/^\s+-\s+(.+?)\s*$/); if (x) tags.push(x[1]) }
  return {html: md.slice(a + 26, b).trim(), tags} }
// one request per problem, shared by everyone who asks while it is loading
function get(n, t) {
  if (!n || !t) return Promise.resolve(null); if (mem.has(n)) return Promise.resolve(mem.get(n));
  const s = store()[n]; if (s) { const v = {html:s.h, tags:s.g || []}; mem.set(n, v); return Promise.resolve(v) }
  const p = fetch(url(n, t)).then(r => r.ok ? r.text() : null).then(md => { const v = md && parse(md); if (v) { mem.set(n, v); keep(n, {h:v.html, g:v.tags, at:Date.now()}) } else mem.delete(n); return v }, () => { mem.delete(n); return null });
  mem.set(n, p); return p }
// ---------- safe rebuild ----------
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'LINK', 'META', 'NOSCRIPT', 'TEMPLATE', 'VIDEO', 'AUDIO', 'CANVAS', 'HEAD', 'TITLE']);
const KEEP = {P:'p', STRONG:'strong', B:'strong', EM:'em', I:'em', U:'u', CODE:'code', PRE:'pre', UL:'ul', OL:'ol', LI:'li', SUP:'sup', SUB:'sub', BR:'br', DIV:'div', SPAN:'span', TABLE:'table', THEAD:'thead', TBODY:'tbody', TR:'tr', TD:'td', TH:'th', H2:'h4', H3:'h4', H4:'h4', BLOCKQUOTE:'blockquote', FONT:'span', A:'span'};
const MIRROR = '/gh/doocs/leetcode@main/solution/';
function img(src) { let u; try { u = new URL(src, 'https://leetcode.com/') } catch (e) { return '' } if (u.protocol !== 'https:') return '';
  if (/(^|\.)jsdelivr\.net$/.test(u.hostname) && u.pathname.startsWith(MIRROR)) return RAW + u.pathname.slice(MIRROR.length);
  return /(^|\.)(leetcode\.com|leetcode\.cn|githubusercontent\.com)$/.test(u.hostname) ? u.href : '' }
function build(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html'), frag = document.createDocumentFragment();
  const walk = (src, dst) => { for (const n of src.childNodes) {
    if (n.nodeType === 3) { dst.append(n.nodeValue); continue } if (n.nodeType !== 1 || DROP.has(n.tagName)) continue;
    if (n.tagName === 'IMG') { const u = img(n.getAttribute('src') || ''); if (u) { const im = document.createElement('img'); im.src = u; im.alt = (n.getAttribute('alt') || '').slice(0, 200); im.loading = 'lazy'; im.decoding = 'async'; im.referrerPolicy = 'no-referrer'; dst.append(im) } continue }
    const tag = KEEP[n.tagName]; if (!tag) { walk(n, dst); continue }
    if (n.tagName === 'P' && !n.textContent.trim() && !n.querySelector('img')) continue;
    const e = document.createElement(tag), c = n.classList; if (c.contains('example')) e.className = 'ex'; else if (c.contains('example-block')) e.className = 'exb'; else if (c.contains('example-io')) e.className = 'io';
    walk(n, e); dst.append(e) } };
  walk(doc.body, frag); return frag }
// ---------- examples as tests ----------
const exs = html => [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('pre, div.example-block')].map(b => {
  const io = b.querySelectorAll('.example-io'); if (io.length >= 2) return {i:io[0].textContent.trim(), o:io[1].textContent.trim()};
  const t = b.textContent.replace(/\u00a0/g, ' '), i = t.match(/Input:\s*([\s\S]*?)\s*Output:/), o = t.match(/Output:\s*([\s\S]*?)\s*(?:Explanation:|$)/);
  return i && o ? {i:i[1].trim(), o:o[1].trim()} : null }).filter(Boolean);
// a JSON-style value as a Python literal, or null if it is anything else
const lit = v => { let ok = true; const s = v.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((p, j) => { if (j % 2) return p; const x = p.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None'); if (!/^[\s\d.,[\]+-]*$/.test(x.replace(/True|False|None/g, ''))) ok = false; return x }).join('').replace(/\s*\n\s*/g, ' ').trim(); return ok && s ? s : null };
const flat = s => /^\[[^[\]]*\]$/.test(s), inner = s => s.slice(1, -1).trim();
const LISTN = /^(head|head[AB12]?|l[12]|list[12]?)$/, TREEN = /^(root[12]?|subRoot|p|q|original|cloned|tree[12]?)$/;
function tests(html, tags) {
  const text = new DOMParser().parseFromString(html, 'text/html').body.textContent, tg = new Set(tags), tree = tg.has('Tree') || tg.has('Binary Tree') || tg.has('Binary Search Tree'), list = tg.has('Linked List');
  if (tg.has('Design') || /\bImplement the\b/.test(text)) return null;
  const body = text.split(/Follow[- ]?up/i)[0], inplace = /in[- ]place|do not return anything|should not be returned/i.test(body), any = /in any order/i.test(body), multi = /any of them|\bany of the\b|also (a )?valid|return any\b|any valid (answer|output|solution)|multiple (valid )?(answers|solutions)|more than one (valid )?answer/i.test(body);
  let names = null; const out = [];
  for (const e of exs(html)) {
    const parts = e.i.split(/,\s*(?=[A-Za-z_]\w*\s*=)/).map(p => p.match(/^([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/));
    if (!parts.length || parts.some(p => !p)) return null;
    const nm = parts.map(p => p[1]); if (names && nm.join() !== names.join()) return null; names = nm;
    if (nm.some(x => /^(pos|skip[AB]|intersectVal)$/.test(x))) return null;
    const args = [];
    for (const [, n, raw] of parts) { const v = lit(raw); if (v === null) return null;
      if (list && LISTN.test(n)) { if (!flat(v)) return null; args.push(`L(${inner(v)})`) }
      else if (list && n === 'lists' && /^\[\s*(\[[^[\]]*\]\s*,?\s*)*\]$/.test(v)) args.push('[' + [...v.matchAll(/\[([^[\]]*)\]/g)].map(m => `L(${m[1].trim()})`).join(', ') + ']');
      else if (tree && TREEN.test(n) && v.startsWith('[')) { if (!flat(v)) return null; args.push(`T(${inner(v)})`) }
      else args.push(v) }
    const w = lit(e.o), judge = !multi && w !== null && !/\d\.\d/.test(w.replace(/"(?:[^"\\]|\\.)*"/g, ''));
    out.push([args.join(', '), judge ? w : '']) }
  if (!out.length) return null;
  return {tests:out, names, mode:inplace ? 'inplace' : !any ? '' : out.some(t => /^\[\s*\[/.test(t[1])) ? 'sortgroups' : out.some(t => t[1].startsWith('[')) ? 'sorted' : ''} }
return {get, build, tests, url} })();
