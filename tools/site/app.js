{
const C = window.CONTENT || {docs: [], repo: ''};
const docs = C.docs;
const byId = Object.fromEntries(docs.map(d => [d.id, d]));
const TRACKS = [
  {id: 'guides', name: 'Guides', blurb: 'Roadmap, the senior gap, playbook, numbers, trade-offs'},
  {id: 'problems', name: 'Problems', blurb: 'Fourteen services to build, load-test and break'},
  {id: 'lld', name: 'LLD drills', blurb: 'Timed machine-coding rounds in Go, with a twist'},
  {id: 'ai', name: 'AI systems', blurb: 'Gateways, RAG with evals, agents, MCP'},
  {id: 'toys', name: 'Toy builds', blurb: 'Rebuild the core of famous systems'},
  {id: 'stories', name: 'Stories', blurb: 'Real outages and how big ideas were invented'},
];
const TNAME = Object.fromEntries(TRACKS.map(t => [t.id, t.name]));
const LEVELS = {1: 'Build it right', 2: 'Make it distributed', 3: 'Own the system'};
const $ = s => document.querySelector(s);
const main = $('#main'), side = $('#side'), rail = $('#rail'), q = $('#q'), results = $('#results');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

const store = {
  get(k, d) { try { const v = localStorage.getItem('sbl:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('sbl:' + k, JSON.stringify(v)); } catch (e) {} },
};
let ticks = store.get('ticks', {});
let reads = store.get('read', {});
let current = '';
let pendingAnchor = null;
const storyFilter = {kind: 'all', tag: '', unread: false};

const inTrack = t => docs.filter(d => d.track === t);
const done = d => d.tasks.reduce((n, _, i) => n + (ticks[d.id + ':' + i] ? 1 : 0), 0);
const pct = d => d.tasks.length ? Math.round(100 * done(d) / d.tasks.length) : 0;
const isStory = d => d.track === 'stories';
const bar = p => `<div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`;
$('#gh').href = C.repo;

/* ---------- navigation ---------- */
function renderSide() {
  const tr = byId[current] ? (byId[current].track === 'index' ? current : byId[current].track) : current;
  let h = `<h4>Start</h4><a href="#home" class="${current === 'home' ? 'on' : ''}">Home</a>
    <a href="#roadmap" class="${current === 'roadmap' ? 'on' : ''}">Roadmap</a>
    <a href="#progress" class="${current === 'progress' ? 'on' : ''}">My progress</a><h4>Tracks</h4>`;
  for (const t of TRACKS) {
    const list = inTrack(t.id);
    h += `<a href="#${t.id}" class="${current === t.id ? 'on' : ''}">${t.name}<small>${list.length}</small></a>`;
    if (tr === t.id && t.id !== 'stories') {
      h += '<div class="sub">' + list.map(d => `<a href="#${d.id}" class="${d.id === current ? 'on' : ''} ${d.tasks.length && done(d) === d.tasks.length ? 'done' : ''}">${esc(d.code ? d.code + ' ' + d.name : d.title)}</a>`).join('') + '</div>';
    }
    if (tr === t.id && t.id === 'stories' && byId[current] && byId[current].track === 'stories') {
      const d = byId[current];
      h += `<div class="sub"><a href="#${d.id}" class="on">${esc(d.code + ' ' + d.title)}</a></div>`;
    }
  }
  side.innerHTML = h;
}
function closeMenu() { side.classList.remove('open'); $('#scrim').hidden = true; $('#menu').setAttribute('aria-expanded', 'false'); }
$('#menu').addEventListener('click', () => { const o = !side.classList.contains('open'); side.classList.toggle('open', o); $('#scrim').hidden = !o; $('#menu').setAttribute('aria-expanded', String(o)); });
$('#scrim').addEventListener('click', closeMenu);

function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  current = h;
  rail.innerHTML = '';
  if (h === 'home') home();
  else if (h === 'progress') progressView();
  else if (TNAME[h]) trackView(h);
  else if (byId[h]) docView(byId[h]);
  else { main.innerHTML = `<h1>Not found</h1><p>No page called “${esc(h)}”. <a href="#home">Go home</a>.</p>`; }
  renderSide();
  closeMenu();
  const t = TNAME[h] || (byId[h] && byId[h].title) || (h === 'progress' ? 'My progress' : 'Home');
  document.title = (h === 'home' ? '' : t + ' · ') + 'Senior Backend Lab';
  if (pendingAnchor) { const el = document.getElementById(pendingAnchor); pendingAnchor = null; if (el) { openParents(el); el.scrollIntoView(); return; } }
  window.scrollTo(0, 0);
}
function openParents(el) { for (let p = el.parentElement; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true; }

/* ---------- home ---------- */
function nextMilestone() {
  const order = ['A', 'B', 'C', 'D'];
  const work = docs.filter(d => (d.track === 'problems' || d.track === 'ai') && d.tasks.length)
    .sort((a, b) => (order.indexOf(a.meta.phase || 'D') - order.indexOf(b.meta.phase || 'D')) || (parseInt(a.code.replace(/\D/g, '')) - parseInt(b.code.replace(/\D/g, ''))));
  const started = work.find(d => done(d) > 0 && done(d) < d.tasks.length);
  const d = started || work.find(d => done(d) < d.tasks.length);
  if (!d) return null;
  const i = d.tasks.findIndex((_, k) => !ticks[d.id + ':' + k]);
  return {d, label: d.tasks[i]};
}
function storyOfDay() {
  const all = inTrack('stories');
  const unread = all.filter(d => !reads[d.id]);
  const pool = unread.length ? unread : all;
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  return pool[day % pool.length];
}
function home() {
  const probs = inTrack('problems');
  const lv = [1, 2, 3].map(l => {
    const list = probs.filter(d => +d.meta.level === l);
    return `<div class="lvl"><h3><b>Level ${l}</b> · ${LEVELS[l]}</h3><ol class="line" style="--n:${Math.max(list.length, 3)}">${list.map(d => {
      const p = pct(d);
      return `<li class="st ${p === 100 ? 'full' : ''}"><a href="#${d.id}" style="--p:${p}"><span class="dot"><span>${d.code}</span></span><span class="nm">${esc(d.name)}</span><small>${p ? p + '% · ' : ''}${esc(d.meta.sessions || '')} sessions</small></a></li>`;
    }).join('')}</ol></div>`;
  }).join('');
  const all = probs.concat(inTrack('ai'));
  const tot = all.reduce((n, d) => n + d.tasks.length, 0), dn = all.reduce((n, d) => n + done(d), 0);
  const nm = nextMilestone(), sd = storyOfDay();
  const nRead = inTrack('stories').filter(d => reads[d.id]).length;
  main.innerHTML = `<section class="hero">
    <h1>Senior Backend Lab</h1>
    <p class="lede">Build, load-test and break fourteen production-style systems in Go, then explain them like a senior. Each station fills as you tick its milestones.</p>
    <div class="map">${lv}<div class="mapfoot"><span><b>${dn}</b> of ${tot} milestones</span><span><b>${nRead}</b> of ${inTrack('stories').length} stories read</span><span><b>${inTrack('toys').length}</b> toy builds</span><span><b>${inTrack('lld').length}</b> LLD drills</span></div></div>
  </section>
  <div class="row2">
    ${nm ? `<a class="panel" href="#${nm.d.id}"><p class="k">Next session</p><h3>${esc(nm.d.code + ' · ' + nm.label)}</h3><p>${esc(nm.d.name)}: open it, do the recall questions, then build until “Done when” passes.</p></a>` : `<a class="panel" href="#progress"><p class="k">All milestones ticked</p><h3>Time for mock interviews</h3><p>See the playbook and your progress.</p></a>`}
    ${sd ? `<a class="panel ${sd.kind}" href="#${sd.id}"><p class="k">Story of the day · ${sd.kind === 'incident' ? 'Incident' : 'Innovation'} · ${sd.minutes} min</p><h3>${esc(sd.title)}</h3><p>${esc(sd.summary)}</p></a>` : ''}
  </div>
  <h2 class="sec">Tracks</h2>
  <div class="tracks">${TRACKS.map(t => `<a href="#${t.id}"><b>${t.name}</b><span>${inTrack(t.id).length} · ${t.blurb}</span></a>`).join('')}</div>
  <h2 class="sec">How a session runs</h2>
  <div class="body"><ol><li><strong>Recall, 10 minutes.</strong> Answer the problem's “Recall first” questions from memory.</li><li><strong>Build, 60 minutes.</strong> The next unticked milestone, until its “Done when” check passes.</li><li><strong>Write, 15 minutes.</strong> One ADR, a results table or a paragraph on what surprised you.</li><li><strong>Commit and tick, 5 minutes.</strong> Tick it here and in PROGRESS.md.</li></ol><p>Away from the laptop? Read the story of the day and answer its questions in your head. Start with the <a href="#roadmap">roadmap</a> or the <a href="#senior-gap">SDE-1 to senior gap</a>.</p></div>
  ${foot()}`;
}
const foot = () => `<footer class="foot">Built from the Markdown in <a class="ext" href="${C.repo}" target="_blank" rel="noopener">the repository</a>. Progress is saved in this browser only; use <a href="#progress">My progress</a> to copy it to another device.</footer>`;

/* ---------- track views ---------- */
function card(d) {
  const sub = isStory(d) ? `${esc(d.meta.company || '')} · ${esc(d.meta.year || '')} · ${d.minutes} min`
    : [d.meta.level ? 'Level ' + d.meta.level : '', d.meta.sessions ? d.meta.sessions + ' sessions' : '', d.meta.days ? d.meta.days + ' days' : '', !d.meta.sessions ? d.minutes + ' min read' : ''].filter(Boolean).join(' · ');
  const p = d.tasks.length > 1 ? bar(pct(d)) : '';
  return `<a class="card ${d.kind} ${isStory(d) && reads[d.id] ? 'read' : ''}" href="#${d.id}">${d.code ? `<span class="code">${d.code}</span>` : ''}<strong>${esc(isStory(d) ? d.title : d.name)}</strong><span class="sub">${sub}</span><span class="sum">${esc(d.summary)}</span>${p}</a>`;
}
function trackView(t) {
  const idx = byId[t];
  const list = inTrack(t);
  let h = `<article class="doc wide"><nav class="crumb"><a href="#home">Home</a></nav><h1>${TNAME[t]}</h1>`;
  if (idx) h += `<p class="lede">${esc(idx.summary)}</p>`;
  if (t === 'stories') {
    const parts = splitIntro(idx ? idx.html : '');
    main.innerHTML = h + `<div class="body">${parts[0]}</div><div id="sf"></div><div id="sl"></div><div class="body">${parts[1]}</div></article>` + foot();
    storyList();
    return;
  }
  if (idx) h += `<div class="body">${idx.html}</div>`;
  if (t === 'problems') {
    h += [1, 2, 3].map(l => `<h2 class="sec">Level ${l} · ${LEVELS[l]}</h2><div class="cards">${list.filter(d => +d.meta.level === l).map(card).join('')}</div>`).join('');
  } else {
    h += `<h2 class="sec">${t === 'guides' ? 'All guides' : 'All ' + TNAME[t].toLowerCase()}</h2><div class="cards">${list.map(card).join('')}</div>`;
  }
  main.innerHTML = h + '</article>' + foot();
}
function splitIntro(html) {
  const cut = html.indexOf('<h2');
  const tail = html.lastIndexOf('<h2 id="h-how-to-read-them"');
  return [cut > 0 ? html.slice(0, cut) : html, tail > 0 ? html.slice(tail) : ''];
}
function storyList() {
  const all = inTrack('stories');
  const counts = {};
  all.forEach(d => d.tags.forEach(t => counts[t] = (counts[t] || 0) + 1));
  const tags = Object.entries(counts).filter(e => e[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 22).map(e => e[0]);
  const f = storyFilter;
  $('#sf').innerHTML = `<div class="filters"><div class="seg" role="group" aria-label="Kind">${[['all', 'All'], ['incident', 'Incidents'], ['innovation', 'Innovations']].map(([k, n]) => `<button type="button" data-kind="${k}" class="${f.kind === k ? 'on' : ''}" aria-pressed="${f.kind === k}">${n}</button>`).join('')}</div>
    <label class="toggle"><input type="checkbox" id="unread" ${f.unread ? 'checked' : ''}> Unread only</label><span class="count" id="scount"></span></div>
    <div class="filters">${tags.map(t => `<button type="button" class="chip ${f.tag === t ? 'on' : ''}" data-tag="${esc(t)}" aria-pressed="${f.tag === t}">${esc(t)}</button>`).join('')}</div>`;
  const list = all.filter(d => (f.kind === 'all' || d.kind === f.kind) && (!f.tag || d.tags.includes(f.tag)) && (!f.unread || !reads[d.id]));
  $('#scount').textContent = `${list.length} of ${all.length} · ${all.filter(d => reads[d.id]).length} read`;
  const group = k => list.filter(d => d.kind === k);
  const sec = (k, title) => group(k).length ? `<h2 class="sec">${title}</h2><div class="cards">${group(k).map(card).join('')}</div>` : '';
  $('#sl').innerHTML = (sec('incident', 'Incidents: when production broke') + sec('innovation', 'Innovations: how the ideas were invented')) || '<p class="empty">Nothing matches. Clear a filter.</p>';
}

/* ---------- document ---------- */
function docView(d) {
  if (d.track === 'index') return trackView(d.id);
  const m = d.meta, chips = [];
  if (isStory(d)) {
    chips.push(`<span class="${d.kind === 'incident' ? 'hot' : 'acc'}">${d.kind === 'incident' ? 'Incident' : 'Innovation'}</span>`);
    if (m.company) chips.push(`<span>${esc(m.company)}</span>`);
    if (m.year) chips.push(`<span>${esc(m.year)}</span>`);
  }
  if (m.level) chips.push(`<span class="acc">Level ${esc(m.level)}</span>`);
  if (m.phase) chips.push(`<span>Phase ${esc(m.phase)}</span>`);
  if (m.sessions) chips.push(`<span>${esc(m.sessions)} sessions</span>`);
  if (m.days) chips.push(`<span>${esc(m.days)} days</span>`);
  chips.push(`<span>${d.minutes} min read</span>`);
  d.tags.forEach(t => chips.push(`<span>${esc(t)}</span>`));
  const list = d.track === 'index' ? [] : inTrack(d.track);
  const i = list.indexOf(d), prev = list[i - 1], next = list[i + 1];
  const pn = `<nav class="pn">${prev ? `<a href="#${prev.id}"><small>Previous</small>${esc(prev.code ? prev.code + ' · ' + (isStory(prev) ? prev.title : prev.name) : prev.title)}</a>` : '<span></span>'}${next ? `<a href="#${next.id}"><small>Next</small>${esc(next.code ? next.code + ' · ' + (isStory(next) ? next.title : next.name) : next.title)}</a>` : ''}</nav>`;
  main.innerHTML = `<article class="doc ${d.kind}">
    <nav class="crumb"><a href="#${d.track}">${TNAME[d.track] || 'Guides'}</a>${d.code ? `<span>${d.code}</span>` : ''}</nav>
    <h1>${esc(d.title)}</h1>
    ${d.summary ? `<p class="lede">${esc(d.summary)}</p>` : ''}
    <div class="meta">${chips.join('')}</div>
    ${m.stack ? `<p class="stackline"><strong>Stack:</strong> ${esc(m.stack)}</p>` : ''}
    ${d.tasks.length ? `<div class="prog" id="prog">${bar(pct(d))}<span>${done(d)} of ${d.tasks.length} done</span></div>` : ''}
    <div class="body">${d.html}</div>
    ${isStory(d) ? `<button type="button" class="readbtn ${reads[d.id] ? 'on' : ''}" id="readbtn" aria-pressed="${!!reads[d.id]}">${reads[d.id] ? '✓ Read' : 'Mark as read'}</button>` : ''}
    ${connected(d)}
    ${pn}
    <a class="edit ext" href="${C.repo}/blob/main/${esc(d.path)}" target="_blank" rel="noopener">View or edit this page on GitHub</a>
  </article>${foot()}`;
  main.querySelectorAll('input[data-k]').forEach(cb => { cb.checked = !!ticks[cb.dataset.k]; });
  if (d.toc.length > 2) {
    rail.innerHTML = '<h4>On this page</h4>' + d.toc.map(t => `<a href="#${d.id}" data-anchor="${t.id}">${esc(t.text)}</a>`).join('');
    watchHeadings(d);
  }
}
const ORDER = ['problems', 'toys', 'ai', 'lld', 'stories', 'guides'];
const RELNAME = {problems: 'Problems', toys: 'Toy builds', ai: 'AI systems', lld: 'LLD drills', stories: 'Stories', guides: 'Guides'};
function connected(d) {
  const keys = ORDER.filter(k => d.rel[k] && d.rel[k].length);
  if (!keys.length) return '';
  const intro = isStory(d) ? 'Where you meet this idea in your own code, and related reading.' : 'Stories behind this page and where the same ideas come back.';
  return `<section class="conn"><h2>Connected</h2><p class="k">${intro}</p>${keys.map(k => {
    const items = d.rel[k].map(id => byId[id]).filter(Boolean);
    if (k === 'stories') items.sort((a, b) => a.kind.localeCompare(b.kind) || a.code.localeCompare(b.code));
    const head = k === 'stories' ? 'Stories' : (isStory(d) && d.builds.some(id => d.rel[k].includes(id)) ? 'Build it: ' + RELNAME[k] : RELNAME[k]);
    return `<h4>${head}</h4><ul>${items.map(x => `<li><a class="${x.kind}" href="#${x.id}"><b>${x.code || '·'}</b><span>${esc(isStory(x) ? x.title : x.name)}</span></a></li>`).join('')}</ul>`;
  }).join('')}</section>`;
}
let headObs = null;
function watchHeadings(d) {
  if (headObs) headObs.disconnect();
  if (!('IntersectionObserver' in window)) return;
  headObs = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) rail.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.anchor === e.target.id)); });
  }, {rootMargin: '-70px 0px -70% 0px'});
  d.toc.forEach(t => { const el = document.getElementById(t.id); if (el) headObs.observe(el); });
}

/* ---------- progress ---------- */
function progressView() {
  const work = docs.filter(d => d.tasks.length && d.track !== 'stories');
  const groups = ['problems', 'ai', 'lld', 'toys', 'guides'];
  const sum = (arr, f) => arr.reduce((n, d) => n + f(d), 0);
  const probs = inTrack('problems').concat(inTrack('ai'));
  const st = inTrack('stories');
  const nDone = d => d.tasks.length && done(d) === d.tasks.length;
  main.innerHTML = `<article class="doc wide"><nav class="crumb"><a href="#home">Home</a></nav><h1>My progress</h1>
    <p class="lede">Ticks and read marks live in this browser. Copy them to move between your laptop and phone, and keep PROGRESS.md in the repo as the durable record.</p>
    <div class="stats"><div class="stat"><b>${sum(probs, done)}/${sum(probs, d => d.tasks.length)}</b><span>problem and AI milestones</span></div>
    <div class="stat"><b>${inTrack('lld').filter(nDone).length}/${inTrack('lld').length}</b><span>LLD drills fully checked</span></div>
    <div class="stat"><b>${inTrack('toys').filter(d => ticks[d.id + ':toy']).length}/${inTrack('toys').length}</b><span>toy builds done</span></div>
    <div class="stat"><b>${st.filter(d => reads[d.id]).length}/${st.length}</b><span>stories read</span></div></div>
    ${groups.map(g => { const l = work.filter(d => d.track === g); return l.length ? `<h2 class="sec">${TNAME[g]}</h2><div class="plist">${l.map(d => `<a href="#${d.id}"><b>${d.code || ''}</b><span>${esc(d.name)}</span>${bar(pct(d))}<em>${done(d)}/${d.tasks.length}</em></a>`).join('')}</div>` : ''; }).join('')}
    <h2 class="sec">Toy builds</h2><div class="plist">${inTrack('toys').map(d => `<a href="#${d.id}" data-toy="${d.id}"><b>${d.code}</b><span>${esc(d.name)}</span>${bar(ticks[d.id + ':toy'] ? 100 : 0)}<em>${ticks[d.id + ':toy'] ? 'done' : 'mark done'}</em></a>`).join('')}</div>
    <p class="note">Toys have no milestones: tap “mark done” on a toy to tick it.</p>
    <h2 class="sec">Move progress to another device</h2>
    <div class="sync"><div class="btns"><button class="btn" type="button" id="copyp">Copy my progress</button></div>
    <textarea id="pastep" placeholder="Paste progress copied from another device, then press Import" aria-label="Paste progress"></textarea>
    <div class="btns"><button class="btn ghost" type="button" id="importp">Import and merge</button><button class="btn warn" type="button" id="resetp">Reset all progress</button></div>
    <p class="note" id="syncmsg" role="status"></p></div></article>${foot()}`;
}
function syncMsg(t) { const el = $('#syncmsg'); if (el) el.textContent = t; }

/* ---------- search ---------- */
const textOf = d => d._t || (d._t = (d.title + ' ' + d.summary + ' ' + d.tags.join(' ') + ' ' + d.html.replace(/<[^>]+>/g, ' ')).replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' '));
let sel = -1;
function search(s) {
  const terms = s.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length || s.trim().length < 2) { results.hidden = true; return; }
  const hits = [];
  for (const d of docs) {
    const t = textOf(d), lt = t.toLowerCase();
    if (!terms.every(w => lt.includes(w))) continue;
    let score = 0;
    const head = (d.title + ' ' + d.code + ' ' + d.name).toLowerCase(), meta = (d.summary + ' ' + d.tags.join(' ')).toLowerCase();
    terms.forEach(w => { if (head.includes(w)) score += 10; if (meta.includes(w)) score += 4; score += Math.min(5, lt.split(w).length - 1); });
    const at = lt.indexOf(terms[0], (d.title + ' ' + d.summary + ' ' + d.tags.join(' ')).length + 1);
    const snip = at > 0 ? '…' + t.slice(Math.max(0, at - 50), at + 90) + '…' : d.summary;
    hits.push({d, score, snip});
  }
  hits.sort((a, b) => b.score - a.score);
  const mark = x => { let h = esc(x); terms.forEach(w => { h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return h; };
  sel = -1;
  results.innerHTML = hits.slice(0, 25).map(h => `<a href="#${h.d.id}"><b>${esc(h.d.code && !h.d.title.startsWith(h.d.code) ? h.d.code + ' · ' + h.d.title : h.d.title)}</b><small>${TNAME[h.d.track] || 'Index'} · ${mark(h.snip)}</small></a>`).join('') || '<div class="none">No matches. Try fewer words.</div>';
  results.hidden = false;
}
let qt = 0;
q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => search(q.value), 120); });
q.addEventListener('focus', () => { if (q.value.trim().length > 1) search(q.value); });
q.addEventListener('keydown', e => {
  const links = [...results.querySelectorAll('a')];
  if (e.key === 'Escape') { results.hidden = true; q.blur(); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (!links.length) return;
    sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
    links.forEach((a, i) => a.classList.toggle('on', i === sel)); links[sel].scrollIntoView({block: 'nearest'});
  } else if (e.key === 'Enter' && links.length) { location.hash = links[Math.max(sel, 0)].getAttribute('href').slice(1); results.hidden = true; q.blur(); }
});
document.addEventListener('click', e => { if (!e.target.closest('.search')) results.hidden = true; });
results.addEventListener('click', e => { if (e.target.closest('a')) { results.hidden = true; } });
document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') { e.preventDefault(); q.focus(); } });

/* ---------- events ---------- */
main.addEventListener('change', e => {
  const cb = e.target;
  if (cb.matches('input[data-k]')) {
    if (cb.checked) ticks[cb.dataset.k] = Date.now(); else delete ticks[cb.dataset.k];
    store.set('ticks', ticks);
    const d = byId[current], p = $('#prog');
    if (d && p) p.innerHTML = `${bar(pct(d))}<span>${done(d)} of ${d.tasks.length} done</span>`;
    renderSide();
  }
  if (cb.id === 'unread') { storyFilter.unread = cb.checked; storyList(); }
});
main.addEventListener('click', e => {
  const t = e.target;
  const kind = t.closest('[data-kind]'), tag = t.closest('[data-tag]');
  if (kind) { storyFilter.kind = kind.dataset.kind; storyList(); return; }
  if (tag) { storyFilter.tag = storyFilter.tag === tag.dataset.tag ? '' : tag.dataset.tag; storyList(); return; }
  const copy = t.closest('.copy');
  if (copy) {
    const code = copy.parentElement.querySelector('code').textContent;
    try { navigator.clipboard.writeText(code).then(() => { copy.textContent = 'Copied'; setTimeout(() => copy.textContent = 'Copy', 1500); }, () => { copy.textContent = 'Select to copy'; }); } catch (err) { copy.textContent = 'Select to copy'; }
    return;
  }
  if (t.closest('#readbtn')) {
    const d = byId[current];
    if (reads[d.id]) delete reads[d.id]; else reads[d.id] = Date.now();
    store.set('read', reads);
    const b = $('#readbtn'); b.classList.toggle('on', !!reads[d.id]); b.textContent = reads[d.id] ? '✓ Read' : 'Mark as read'; b.setAttribute('aria-pressed', String(!!reads[d.id]));
    return;
  }
  const toy = t.closest('[data-toy]');
  if (toy && t.closest('em')) { e.preventDefault(); const k = toy.dataset.toy + ':toy'; if (ticks[k]) delete ticks[k]; else ticks[k] = Date.now(); store.set('ticks', ticks); progressView(); return; }
  if (t.closest('#copyp')) {
    const data = JSON.stringify({ticks, reads});
    try { navigator.clipboard.writeText(data).then(() => syncMsg('Copied. Paste it into this page on your other device.'), () => { $('#pastep').value = data; syncMsg('Clipboard blocked here: the text is in the box, select and copy it.'); }); } catch (err) { $('#pastep').value = data; syncMsg('Select the text in the box and copy it.'); }
    return;
  }
  if (t.closest('#importp')) {
    try { const o = JSON.parse($('#pastep').value); ticks = Object.assign({}, ticks, o.ticks || {}); reads = Object.assign({}, reads, o.reads || {}); store.set('ticks', ticks); store.set('read', reads); progressView(); syncMsg('Imported and merged.'); }
    catch (err) { syncMsg('That doesn’t look like copied progress. Copy it again on the other device.'); }
    return;
  }
  const reset = t.closest('#resetp');
  if (reset) {
    if (reset.dataset.armed) { ticks = {}; reads = {}; store.set('ticks', ticks); store.set('read', reads); progressView(); syncMsg('All progress cleared.'); }
    else { reset.dataset.armed = '1'; reset.textContent = 'Press again to clear everything'; }
  }
});
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-anchor]');
  if (!a) return;
  const target = a.getAttribute('href').slice(1);
  if (target === current) {
    e.preventDefault();
    const el = document.getElementById(a.dataset.anchor);
    if (el) { openParents(el); el.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
  } else pendingAnchor = a.dataset.anchor;
});
new MutationObserver(() => {
  for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; }
}).observe(main, {childList: true, subtree: true});
window.addEventListener('hashchange', route);
route();
}
