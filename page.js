// The front page, the titles, the topics inside them, Universities and A to Z. One script draws all of them, so moving between them never reloads.
(function () {
  const $ = id => document.getElementById(id), main = $('page'), bar = $('topics'), kin = $('kin'), q = $('q'), found = $('found'), said = $('said'), body = document.body;
  const home = new URL('.', document.currentScript.src).pathname, { live } = Tiles, { AZ } = Repos, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const way = s => !s ? home : s === AZ ? `${home}${AZ.slug}/` : `${home}in/${s.slug}/`, places = [AZ, ...Repos.GROUPS, ...Repos.SECTIONS.filter(s => !Repos.GROUPS.some(g => g.id === s.id))];
  let topic = body.dataset.topic || '', list = [], groups = [], titles = [], campus = {}, subject = '', menu = '', shown = '', cards = new Map(), ball;

  function item(p, tag) {
    const el = make('article'), about = make('div', '', 'say'), h = make('h3'), a = make('a', p.school ? '' : 'More');
    h.append(make('span', p.title + ': ', 'hidden'), p.words);
    a.href = `${home}about/?${encodeURIComponent(p.id)}`; a.append(make('span', ' about ' + p.title, 'hidden'));
    about.append(h); if (p.line) about.append(make('p', p.line)); if (!p.school) about.append(a);
    const o = Tiles.add(p); o.box.dataset.name = p.title; el.append(o.box, about); return el;
  }
  const grid = (tiles, cls) => { const g = make('div', '', 'grid ' + cls); g.append(...tiles.map(item)); return g; };

  // A title is a black door. Behind it is its own page.
  function door(s) {
    const el = make('article', '', 'door'), o = Tiles.add({ url: way(s), title: s.name, art: s.art }); o.box.setAttribute('aria-label', `${s.name}: ${s.who}`); el.append(o.box); return el;
  }

  function front() {
    const [big, small] = Repos.FEATURED.map(ids => ids.map(id => list.find(t => t.id === id)).filter(Boolean));
    const a = make('section', '', 'featured'), fresh = make('section', '', 'landed'), latest = Repos.newest(list, 5), b = make('section', '', 'rooms'), doors = make('div', '', 'grid doors');
    if (big.length) a.append(grid(big, 'swipe'));
    if (small.length) a.append(grid(small, 'small'));
    if (latest.length) { fresh.append(make('h2', 'Just landed'), grid(latest, '')); a.append(fresh); }
    doors.append(...[...titles, AZ].map(door)); b.append(make('h2', 'Pick a topic'), doors);
    return a.children.length ? [a, b] : [b];
  }

  // A title's page: one row for each topic, with the best of it.
  function overview(g) {
    const el = make('section', '', 'title'); el.style.setProperty('--rows', g.topics.length);
    el.append(...g.topics.map(s => { const row = make('section'), h = make('h2'), a = make('a', s.name), n = s.tiles.length; a.href = way(s); if (n > 5) a.append(make('span', `all ${n}`)); h.append(a); row.append(h, grid(s.tiles.slice(0, 5), 'row')); return row; }));
    return [el];
  }

  // Whole universities on one side, single tools on the other. They never share a list.
  function universities(s) {
    const el = make('section', '', 'campus'), a = make('div'), door = s.tiles.filter(t => !t.school), open = s.tiles.filter(t => t.school), left = campus.total - open.length;
    a.append(grid(door, 'front')); if (open.length) a.append(grid(open, 'small'));
    if (left > 0) a.append(make('p', open.length ? `${left} more ${left > 1 ? 'are' : 'is'} being built.` : `${left} universities are being built. None is finished yet.`, 'soon'));
    el.append(a); const b = beside(open); if (b) el.append(b); return [el];
  }
  function beside(open) {
    const by = new Map(); for (const [school, repo] of campus.tools || []) { const t = list.find(t => t.id === repo && !t.school); if (t) by.set(school, [...(by.get(school) || []), t]); }
    const names = (campus.subjects || []).filter(([id]) => by.has(id)); if (!names.length) return null;
    const first = names.find(([id]) => open.some(o => o.school === id)) || names.find(([id]) => by.get(id).length > 2) || names[0]; if (!by.has(subject)) subject = first[0];
    const el = make('aside', '', 'beside'), h = make('h2', 'Tools that go with '), pick = make('select'), show = () => { const old = el.querySelector('.grid'), mine = old ? live.filter(o => old.contains(o.box)) : [], n = live.length - mine.length; mine.forEach(Tiles.drop); const g = grid(by.get(subject), 'row'); old ? old.replaceWith(g) : el.append(g); return live.slice(n); };
    pick.setAttribute('aria-label', 'Subject'); pick.append(...names.map(([id, name]) => { const o = make('option', name); o.value = id; o.selected = id === subject; return o; }));
    pick.addEventListener('change', () => { subject = pick.value; Tiles.start(show()); }); h.append(pick); el.append(h); show(); return el;
  }

  function inside() {
    const s = groups.find(s => s.id === topic); if (!s) return [make('p', 'Nothing here yet. Pick another topic.', 'none')];
    // The best few first. A short topic gets one big tile with two beside it, a long one a row of three.
    const n = s.tiles.length, best = n < 5 ? n : 3, out = [grid(s.tiles.slice(0, best), `best ${n === 3 || n > 4 && n < 8 ? 'hero' : 'n' + best}`)];
    if (n > best) out.push(grid(s.tiles.slice(best), 'small'));
    const el = make('section', '', 'topic'); /* never one left over alone */ const rest = n - best, cols = rest % 4 === 1 || rest > 12 ? 5 : 4; el.style.setProperty('--rows', Math.ceil(rest / cols)); el.style.setProperty('--cols', cols); el.style.setProperty('--few', rest % 3 === 1 ? 4 : 3); el.append(...out); return [el];
  }

  // Set like a dictionary: the name, then what it is.
  function catalogue() {
    const el = make('section', '', 'names');
    for (const [l, tiles] of Repos.catalogue(list)) {
      const ul = make('ul'); ul.append(...tiles.map((t, i) => { const li = make('li'), a = make('a', t.title), p = make('p'); a.href = t.url; if (!i) li.append(make('h2', l)); p.append(a, ' ' + (t.line || t.words)); li.append(p); return li; })); el.append(ul);
    }
    return [el];
  }

  // Which title is open in the menu, and which entry is lit. On a phone only the titles show, so there the title is lit for its topics too.
  function mark() {
    const g = titles.find(g => g.id === topic || g.topics.some(s => s.id === topic)), here = places.find(s => s.id === topic);
    for (const a of bar.children) {
      const mine = here && a.pathname === way(here); if (a.dataset.in) a.classList.toggle('shut', !g || a.dataset.in !== g.id);
      if (mine) a.setAttribute('aria-current', 'page'); else if (g && a.dataset.id === g.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
    bar.style.setProperty('--n', bar.querySelectorAll('a:not(.shut)').length);
    const near = g && g.id !== topic && g.topics.length > 1 ? g.topics : []; kin.hidden = !near.length;
    kin.replaceChildren(...near.map(s => { const a = make('a', s.name); a.href = way(s); if (s.id === topic) a.setAttribute('aria-current', 'page'); return a; }));
  }

  // Everything that depends on which page this is.
  function draw() {
    const s = places.find(s => s.id === topic);
    body.dataset.topic = topic; $('name').textContent = s ? s.name : 'Start with yourself'; $('who').textContent = s ? s.who : 'Tests you haven’t taken before.';
    document.title = s ? `${s.name}: all my cool projects` : 'All my cool projects';
    Tiles.clear(); cards = new Map(); const g = titles.find(g => g.id === topic), sec = groups.find(g => g.id === topic);
    main.replaceChildren(...(!topic ? front() : topic === AZ.id ? catalogue() : topic === 'schools' && sec ? universities(sec) : g ? overview(g) : inside())); mark();
    Tiles.start(); search(); if (ball) ball.settle();
  }
  const tab = () => [...bar.querySelectorAll('[aria-current]')].filter(a => a.offsetWidth).pop();
  const middle = (a, how) => bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: how });

  function render(repos, details, schools) {
    const next = [...Repos.tiles(repos, details), ...Repos.schools(schools.open)], key = JSON.stringify([next, schools]);
    if (key === shown) return;
    shown = key; list = next; groups = Repos.grouped(list); titles = Repos.titles(list); campus = schools; Me.know({ total: list.length, list });
    const entry = (s, up) => { const a = make('a'); a.href = way(s); a.dataset.id = s.id; if (up) { a.dataset.in = up.id; a.className = 'sub'; a.textContent = s.name; } else { a.setAttribute('aria-label', s.name); a.append(make('span', s.name, 'long'), make('span', s.short, 'short')); } return a; };
    // Built again only if it changed: he may be hanging on it.
    const names = titles.map(g => g.id + ':' + g.topics.map(s => s.id)).join(); if (names !== menu) bar.replaceChildren(...titles.flatMap(g => [entry(g), ...(g.topics.length === 1 && g.topics[0].id === g.id ? [] : g.topics.map(s => entry(s, g)))]), entry(AZ)); menu = names;
    q.placeholder = innerWidth < 1180 ? 'Search' : `Search ${list.length} projects`; q.setAttribute('aria-label', `Search all ${list.length} projects`);
    draw(); if (tab()) middle(tab(), 'instant');
  }

  // Move to another page without loading one. The words slide the way he swings.
  let moving = 0;
  async function go(s, back) {
    let was = tab(); const id = s ? s.id : '', mine = ++moving; if (id === topic && !q.value) return scrollTo({ top: 0 });
    const at = id => [...bar.children].findIndex(a => a.dataset.id === id), dir = at(topic) < 0 || at(id) < 0 ? 0 : Math.sign(at(id) - at(topic));
    const by = document.querySelector('.by'), wide = matchMedia('(min-width:900px)').matches, natural = by.offsetTop + by.offsetHeight, y = scrollY, soft = !calm.matches && !back;
    q.value = ''; if (!back) { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', way(s)); }
    topic = id; mark(); const to = tab(); if (was && !was.offsetWidth) was = [...bar.children].find(a => a.dataset.id === was.dataset.in); // its title just closed
    if (to && was) middle(to, soft ? 'smooth' : 'instant');
    if (soft) Me.travel(was, to); else Me.travel(null, to, true);
    const parts = [$('name'), $('who'), main], off = (d, far) => wide || !d ? `translateY(${(d || 1) * far * .6}px)` : `translateX(${d * far}px)`;
    if (soft && main.offsetWidth) await Promise.all(parts.map(e => e.animate([{}, { transform: off(-dir, 70), opacity: 0 }], { duration: 110, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})));
    if (mine !== moving) return;
    draw(); if (to && !was) middle(to, 'instant');
    if (back) scrollTo({ top: (history.state && history.state.y) || 0, behavior: 'instant' });
    else scrollTo({ top: wide || !was || !to ? 0 : Math.min(y, natural), behavior: 'instant' });
    for (const e of parts) { e.getAnimations().forEach(a => a.cancel()); if (soft) e.animate([{ transform: off(dir, 70), opacity: 0 }, {}], { duration: 420, easing: 'cubic-bezier(.16,1.12,.3,1)' }); }
    if (!back && (!was || document.activeElement === body)) $('name').setAttribute('tabindex', '-1'), $('name').focus({ preventScroll: true });
  }
  const placeOf = url => url.origin !== location.origin ? undefined : url.pathname === home ? null : places.find(s => way(s) === url.pathname);
  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const url = new URL(a.href), s = placeOf(url); if (s === undefined || url.hash || !shown) return;
    e.preventDefault(); go(s);
  });
  history.scrollRestoration = 'manual'; let here = location.pathname;
  addEventListener('popstate', () => { const s = placeOf(new URL(location.href)); if (location.pathname !== here && s !== undefined) go(s, true); else if (location.hash.length > 1) { const e = $(decodeURIComponent(location.hash.slice(1))); if (e) e.scrollIntoView(); } });
  const hold = history.pushState.bind(history); history.pushState = (...a) => { hold(...a); here = location.pathname; }; addEventListener('popstate', () => { here = location.pathname; });
  addEventListener('pagehide', () => history.replaceState({ y: scrollY }, ''));

  // Results take the place of the page while there is something in the box.
  function search() {
    const text = q.value.trim(), on = !!text, was = !found.hidden; main.hidden = on; found.hidden = said.hidden = !on; body.classList.toggle('searching', on);
    if (!on) { found.replaceChildren(); said.textContent = ''; if (was) { live.forEach(o => o.box.isConnected && o.frame(0)); Me.search(null); } return; }
    const hits = window.find(list, Repos.SECTIONS, text).slice(0, 24), fresh = [];
    found.replaceChildren(...hits.map(t => { if (!cards.has(t.id)) { const n = live.length; cards.set(t.id, item(t)); fresh.push(live[n]); } return cards.get(t.id); }));
    Tiles.start(fresh); said.textContent = hits.length ? `${hits.length} project${hits.length > 1 ? 's' : ''}` : 'Nothing by that name yet. Try one word, like “memory”.';
    Me.search(hits.length);
  }
  const keep = () => history.replaceState(history.state, '', location.pathname + (q.value.trim() ? '?q=' + encodeURIComponent(q.value.trim()) : ''));
  q.addEventListener('input', () => { search(); keep(); });
  $('find').addEventListener('submit', e => { e.preventDefault(); const a = !found.hidden && found.querySelector('a.art'); if (a) a.click(); });
  addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== q && !e.metaKey && !e.ctrlKey) { e.preventDefault(); q.focus(); q.select(); }
    if (e.key === 'Escape' && q.value) { q.value = ''; search(); keep(); }
  });

  // Old links pointed at sections of one long page.
  const was = !topic && Repos.SECTIONS.find(s => '#' + s.id === location.hash); if (was) return location.replace(way(was));

  Tiles.ready.then(async () => {
    q.value = new URLSearchParams(location.search).get('q') || '';
    let repos = Data.savedList() || Repos.FALLBACK, schools = Data.savedSchools(); render(repos, Data.savedDetails(), schools);
    body.classList.add('ready');
    if (history.state && history.state.y) scrollTo({ top: history.state.y, behavior: 'instant' }); else if (location.hash.length > 1) { const e = $(decodeURIComponent(location.hash.slice(1))); if (e) e.scrollIntoView(); }
    const boxes = () => [...live.map((o, i) => { const b = o.box.getBoundingClientRect(); return { i, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }; }), ...Me.box()].filter(b => b.w);
    ball = Ball($('ball'), $('o'), boxes, (i, x, y) => i < 0 ? Me.ouch() : live[i] && live[i].hit(x, y)); ball.settle();
    Me.start(tab);
    Data.schools().then(s => { schools = s; render(repos, Data.savedDetails(), schools); });
    try { repos = await Data.list(); } catch (e) { console.warn('Showing the saved project list.', e.message); }
    const details = await Data.details(repos); render(repos, details, schools);
  });
})();
