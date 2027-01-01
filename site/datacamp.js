'use strict';
// DataCamp plan: the Associate AI Engineer for Developers track, then RAG, agents, evals and deployment,
// paced so it finishes before the subscription ends. From 1 January: 3 hours on exam evenings (19:00 to 22:00) until 11 January,
// then one hour a day, 20:00 to 21:00.
window.DataCamp = A => {
  const e = A.esc, START = '2027-01-01', EXAM_END = '2027-01-11'; // same range as EXAM in life.js
  const mins = d => d <= EXAM_END ? 180 : 60, when = d => d <= EXAM_END ? '19:00 to 22:00' : '20:00 to 21:00';
  // [slug, title, hours, why]
  const PH = [
   ['Associate AI Engineer for Developers', 'DataCamp\'s career track: finish all 10 for its Statement of Accomplishment.', 'https://www.datacamp.com/tracks/associate-ai-engineer-for-developers', [
    ['working-with-the-openai-api', 'Working with the OpenAI API', 3, 'Your first calls to a model from Python: messages, roles, parameters.'],
    ['prompt-engineering-with-the-openai-api', 'Prompt Engineering with the OpenAI API', 4, 'Few-shot, chain of thought and structured output, in code.'],
    ['working-with-hugging-face', 'Working with Hugging Face', 2, 'The Hub, pipelines and open models.'],
    ['llmops-concepts', 'LLMOps Concepts', 1, 'How an LLM app goes from idea to production.'],
    ['working-with-the-openai-responses-api', 'Working with the OpenAI Responses API', 3, 'Tool calls and multi-turn state with the newer API.'],
    ['introduction-to-embeddings-with-the-openai-api', 'Introduction to Embeddings with the OpenAI API', 3, 'Text to vectors: similarity search, clustering, recommendations.'],
    ['building-ai-applications-with-pinecone', 'Building AI Applications with Pinecone', 3, 'A vector database at scale: indexes, upserts, metadata filters.'],
    ['software-engineering-principles-in-python', 'Software Engineering Principles in Python', 4, 'Modules, packages, docs and tests: code others can use. Helps GSoC too.'],
    ['developing-llm-applications-with-langchain', 'Developing LLM Applications with LangChain', 3, 'Chains, prompts, memory and retrieval in LangChain.'],
    ['introduction-to-model-context-protocol-mcp', 'Introduction to Model Context Protocol (MCP)', 3, 'Build MCP servers and clients: how models get tools.']]],
   ['RAG, agents and shipping', 'The courses that turn the track into an AI engineer\'s toolkit.', '', [
    ['retrieval-augmented-generation-rag-with-langchain', 'Retrieval Augmented Generation (RAG) with LangChain', 3, 'Loaders, splitters, retrievers: RAG over your own documents.'],
    ['introduction-to-ai-agents', 'Introduction to AI Agents', 1, 'What an agent is, its parts, and when not to build one.'],
    ['designing-agentic-systems-with-langchain', 'Designing Agentic Systems with LangChain', 3, 'Tools, ReAct agents and LangGraph basics.'],
    ['multi-agent-systems-with-langgraph', 'Multi-Agent Systems with LangGraph', 2, 'Several agents working together in a graph.'],
    ['model-context-protocol-advanced-topics', 'Model Context Protocol: Advanced Topics', 3, 'Resources, prompts, transports and production MCP.'],
    ['building-scalable-agentic-systems', 'Building Scalable Agentic Systems', 1, 'Scaling agents with MCP and A2A.'],
    ['llm-application-evaluation-with-langsmith', 'LLM Application Evaluation with LangSmith', 2, 'Evals and tracing: prove your app works.'],
    ['deploying-ai-into-production-with-fastapi', 'Deploying AI into Production with FastAPI', 4, 'Serve a model behind an API with validation and async.'],
    ['introduction-to-claude-models', 'Introduction to Claude Models', 3, 'The Claude API: messages, tools and long context.']]],
   ['If time is left', 'Only after the 19 above.', '', [
    ['introduction-to-llms-in-python', 'Introduction to LLMs in Python', 3, 'Transformers from the inside, with Hugging Face.'],
    ['software-development-with-claude-code', 'Software Development with Claude Code', 4, 'Working with an AI coding agent in a real codebase.']]]];
  const ALL = PH.flatMap(p => p[3]), CORE = PH[0][3].concat(PH[1][3]);
  const D = () => { const l = A.learn(); l.dc ||= {}; return l.dc }, end = () => A.S.cfg.dcEnd || '2027-02-28';
  const url = s => 'https://www.datacamp.com/courses/' + s;
  const nextC = () => ALL.find(c => !D()[c[0]]);
  const on = (d = A.today()) => d >= START && d <= end();
  const stats = () => { const T = A.today(), from = T > START ? T : START, days = Math.max(0, A.gap(from, end()) + 1); let cap = 0; for (let i = 0; i < days; i++) cap += mins(A.plus(from, i)); const left = CORE.filter(c => !D()[c[0]]), h = left.reduce((a, c) => a + c[2], 0), doneN = ALL.filter(c => D()[c[0]]).length, trk = PH[0][3].filter(c => D()[c[0]]).length;
    return {days, left, h, doneN, trk, cap:Math.floor(cap / 60), finish:(() => { let m = h * 60, i = 0; while (m > 0 && i < days) { m -= mins(A.plus(from, i)); i++ } return m > 0 ? null : A.plus(from, Math.max(0, i - 1)) })()} };
  const xp = () => Object.keys(D()).length * 30;
  const pace = s => !s.left.length ? 'All 19 done. Use what is left for the extras and your own project.' : !s.days ? 'Your DataCamp has ended. The Library has free courses for the same topics.' : s.finish ? `${s.h} hours left and ${s.cap} hours planned before it ends: at this pace you finish the 19 on ${A.nice(s.finish)}. The time after that goes to the extras and your own project.` : `${s.h} hours left but only ${s.cap} hours planned before it ends. Add a Sunday session, or skip the "If time is left" courses.`;

  function dayText(d) { const n = nextC(), s = stats(); return {x:n ? `${mins(d) >= 180 ? '3 hours tonight. ' : ''}Next: ${n[1]}, about ${n[2]} h.${mins(d) >= 180 ? ` Then ${(ALL.filter(c => !D()[c[0]])[1] || [0, 'your own project'])[1]}.` : ''} ${s.left.length} of 19 left, DataCamp ends ${A.nice(end())}.` : 'Every course is done. Build a small project with what you learned.'} }
  // the Day plan: from 12 January until the end date, the last hour of the GSoC block is DataCamp
  const slot = d => on(d) && !!nextC();

  function homeCard() { const T = A.today(); if (T > end()) return ''; const n = nextC(), s = stats();
    return `<div class="card dcc"><div class="hd"><h3>DataCamp</h3><a href="#datacamp">The plan</a></div><p class="dcd"><b>${s.trk}</b> of 10 in the track, <b>${s.doneN}</b> of ${ALL.length} in all</p><div class="bar"><i style="width:${s.doneN / ALL.length * 100}%"></i></div>${n ? `<p>${on(T) ? `Today ${when(T)}. Next:` : 'Next:'} <a href="${url(n[0])}" target="_blank" rel="noopener">${e(n[1])}</a>, ${n[2]} h.</p>` : ''}<p class="sub">Ends ${A.nice(end())}, in ${Math.max(0, A.gap(T, end()))} days. ${e(pace(s))}</p></div>` }

  function libCard() { const s = stats(), n = nextC(); return `<section class="band"><div class="wrap"><div class="card dcc"><div class="hd"><div><h2>DataCamp: your AI engineer courses</h2><p class="sub">${s.doneN} of ${ALL.length} done. Until ${A.nice(end())}. Today ${when(A.today())}.${n ? ' Next: ' + e(n[1]) + '.' : ''}</p></div><a class="btn sm" href="#datacamp">Open the plan</a></div></div></div></section>` }

  function page() { const s = stats(), T = A.today(), d = D();
    A.main.innerHTML = `<div id="dc"><section class="top band"><div class="wrap"><div class="herohd"><div><h1>DataCamp plan</h1><p>The Associate AI Engineer for Developers track, then RAG, agents, evals and deployment. 19 courses, about 51 hours. 3 hours on exam evenings (19:00 to 22:00) until 11 January, then one hour a day, 20:00 to 21:00.</p></div><div class="figs">${[[s.trk + '/10', 'track courses'], [s.doneN, 'courses done'], [s.h, 'hours left'], [s.days, 'days left']].map(([a, c]) => `<div class="fig0"><b>${a}</b><span>${c}</span></div>`).join('')}</div></div></div></section>
    <section class="band"><div class="wrap two"><div class="stack">${PH.map(([n, sub, tu, cs]) => `<div class="card"><div class="hd"><div><h2>${e(n)}</h2><p class="sub">${e(sub)}${tu ? ` <a href="${tu}" target="_blank" rel="noopener">Open the track</a>` : ''}</p></div><span class="sub">${cs.filter(c => d[c[0]]).length} of ${cs.length}</span></div><ul class="list">${cs.map(([sl, t, h, why]) => { const c = !!d[sl]; return `<li class="it${c ? ' done' : ''}"><input type="checkbox" class="ck" data-dc="${sl}" ${c ? 'checked' : ''} aria-label="Finished: ${e(t)}"><div><b><a href="${url(sl)}" target="_blank" rel="noopener">${e(t)}</a></b><div class="meta">${h} h. ${e(why)}${c ? ` Finished ${A.nice(d[sl])}.` : ''}</div></div><div class="row"><span class="xp">30 XP</span><a class="btn sm" href="${url(sl)}" target="_blank" rel="noopener">Open</a></div></li>` }).join('')}</ul></div>`).join('')}</div>
    <div class="stack"><div class="card"><h3>Pace</h3><p>${e(pace(s))}</p><label class="plab" for="dc-end">Your DataCamp ends on</label><div class="row"><input type="date" id="dc-end" value="${end()}" aria-label="DataCamp end date"><button id="dc-save">Save</button></div><p class="sub">Check the date under Account, then Subscription, on DataCamp, and set it here. The pace and the Day plan follow it.</p></div>
      <div class="card"><h3>How to learn from it</h3><ul class="rules"><li><b>Code every exercise yourself.</b> Do not use the hint before you have tried for 3 minutes.</li><li><b>One page of notes per course</b> in your notes repo: what it does, one code snippet, one idea for your project.</li><li><b>Build as you go.</b> After Embeddings and Pinecone, add search to your notes. After LangChain and RAG, make your notes answer questions. After FastAPI, put it online.</li><li><b>Download the certificates</b> and add the track to LinkedIn and your resume before the subscription ends.</li><li><b>The exam block stays untouched.</b> Until 11 January DataCamp only starts at 19:00, after the exam preparation. If an exam is the next morning, revise instead and let the pace catch up later.</li></ul></div>
      <div class="card"><h3>Where it sits in your day</h3><p><b>1 to 11 January:</b> 19:00 to 22:00, after exam preparation, then sleep at 22:00 (5 hours before the 3:00 start). <b>12 January to ${A.nice(end())}:</b> the GSoC block runs 11:00 to 20:00 and DataCamp takes 20:00 to 21:00. When every course is done or the date passes, the time goes back. The Day plan shows the next course in that block.</p><a class="btn sm" href="#day">See the Day plan</a></div></div></div></section></div>`;
    A.main.querySelector('#dc-save').onclick = () => { const v = A.main.querySelector('#dc-end').value; if (!/^\d{4}-\d\d-\d\d$/.test(v)) return A.toast('Pick a date first'); A.S.cfg.dcEnd = v; A.push('cfg'); A.toast('End date saved'); A.route(true) } }

  document.addEventListener('change', ev => { const t = ev.target; if (!t.dataset.dc) return; const d = D(); if (t.checked) { d[t.dataset.dc] = A.today(); A.toast('Course finished, 30 XP') } else delete d[t.dataset.dc]; A.push('learn'); A.route(true) });
  return {page, homeCard, libCard, dayText, slot, xp, end};
};
