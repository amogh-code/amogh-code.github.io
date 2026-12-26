// The front page, the topic pages and A to Z. One script draws all of them, so moving between them never reloads.
(function () {
  const $ = id => document.getElementById(id), main = $('page'), bar = $('topics'), q = $('q'), found = $('found'), said = $('said'), body = document.body;
  const home = new URL('.', document.currentScript.src).pathname, { live } = Tiles, { AZ } = Repos, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const way = s => !s ? home : s === AZ ? `${home}${AZ.slug}/` : `${home}in/${s.slug}/`, places = [AZ, ...Repos.SECTIONS];
  let topic = body.dataset.topic || '', list = [], groups = [], shown = '', cards = new Map(), ball;

  function item(p, tag) {
    const el = make('article'), about = make('div', '', 'say'), h = make('h3'), a = make('a', 'More');
    h.append(make('span', p.title + ': ', 'hidden'), p.words);
    a.href = `${home}about/?${encodeURIComponent(p.id)}`; a.append(make('span', ' about ' + p.title, 'hidden'));
    about.append(h); if (p.line) about.append(make('p', p.line)); about.append(a);
    const o = Tiles.add(p); o.box.dataset.name = p.title; el.append(o.box, about); return el;
  }
  const grid = (tiles, cls) => { const g = make('div', '', 'grid ' + cls); g.append(...tiles.map(item)); return g; };

  // A topic is a black door. Behind it is its own page.
  function door(s) {
    const el = make('article', '', 'door'), o = Tiles.add({ url: way(s), title: s.name, art: s.art }), about = make('div', '', 'say'), n = s.tiles.length;
    o.box.setAttribute('aria-label', `${s.name}, ${n} project${n > 1 ? 's' : ''}`);
    about.append(make('p', s.who), make('p', `${n} project${n > 1 ? 's' : ''}`, 'count')); el.append(o.box, about); return el;
  }

  function front() {
    const [big, small] = Repos.FEATURED.map(ids => ids.map(id => list.find(t => t.id === id)).filter(Boolean));
    const a = make('section', '', 'featured'), fresh = make('section', '', 'landed'), latest = Repos.newest(list, 5), b = make('section', '', 'rooms'), doors = make('div', '', 'grid doors');
    if (big.length) a.append(grid(big, 'swipe'));
    if (small.length) a.append(grid(small, 'small'));
    if (latest.length) { fresh.append(make('h2', 'Just landed'), grid(latest, '')); a.append(fresh); }
    doors.append(...groups.map(door)); b.append(make('h2', 'Pick a topic'), doors);
    return a.children.length ? [a, b] : [b];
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

  // Everything that depends on which page this is.
  function draw() {
    const s = places.find(s => s.id === topic);
    body.dataset.topic = topic; $('name').textContent = s ? s.name : 'Start with yourself'; $('who').textContent = s ? s.who : 'Tests you haven’t taken before.';
    document.title = s ? `${s.name}: all my cool projects` : 'All my cool projects';
    Tiles.clear(); cards = new Map(); main.replaceChildren(...(!topic ? front() : topic === AZ.id ? catalogue() : inside()));
    for (const a of bar.children) a.pathname === way(s) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    Tiles.start(); search(); if (ball) ball.settle();
  }
  const tab = () => bar.querySelector('[aria-current]');
  const middle = (a, how) => bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: how });

  function render(repos, details) {
    const next = Repos.tiles(repos, details), key = JSON.stringify(next);
    if (key === shown) return;
    shown = key; list = next; groups = Repos.grouped(list); Me.know({ total: list.length, list });
    bar.replaceChildren(...[...groups, AZ].map((s, i, all) => { const a = make('a', s.name, i && all[i - 1].set !== s.set ? 'gap' : ''); a.href = way(s); return a; })); bar.style.setProperty('--n', groups.length + 1);
    q.placeholder = innerWidth < 1180 ? 'Search' : `Search ${list.length} projects`; q.setAttribute('aria-label', `Search all ${list.length} projects`);
    draw(); if (tab()) middle(tab(), 'instant');
  }

  // Move to another page without loading one. The words slide the way he swings.
  let moving = 0;
  async function go(s, back) {
    const was = tab(), id = s ? s.id : '', mine = ++moving; if (id === topic && !q.value) return scrollTo({ top: 0 });
    const tabs = [...bar.children], to = tabs.find(a => a.pathname === way(s)), dir = !was || !to ? 0 : Math.sign(tabs.indexOf(to) - tabs.indexOf(was));
    const by = document.querySelector('.by'), wide = matchMedia('(min-width:900px)').matches, natural = by.offsetTop + by.offsetHeight, y = scrollY, soft = !calm.matches && !back;
    q.value = ''; if (!back) { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', way(s)); }
    if (to && was) { was.removeAttribute('aria-current'); to.setAttribute('aria-current', 'page'); middle(to, soft ? 'smooth' : 'instant'); }
    if (soft) Me.travel(was, to); else Me.travel(null, to, true);
    const parts = [$('name'), $('who'), main], off = (d, far) => wide || !d ? `translateY(${(d || 1) * far * .6}px)` : `translateX(${d * far}px)`;
    if (soft && main.offsetWidth) await Promise.all(parts.map(e => e.animate([{}, { transform: off(-dir, 70), opacity: 0 }], { duration: 110, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})));
    if (mine !== moving) return;
    topic = id; draw(); if (to && !was) middle(to, 'instant');
    if (back) scrollTo({ top: (history.state && history.state.y) || 0, behavior: 'instant' });
    else scrollTo({ top: wide || !was || !to ? 0 : Math.min(y, natural), behavior: 'instant' });
    for (const e of parts) { e.getAnimations().forEach(a => a.cancel()); if (soft) e.animate([{ transform: off(dir, 70), opacity: 0 }, {}], { duration: 420, easing: 'cubic-bezier(.16,1.12,.3,1)' }); }
    if (!back && !was) $('name').setAttribute('tabindex', '-1'), $('name').focus({ preventScroll: true });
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
    render(Data.savedList() || Repos.FALLBACK, Data.savedDetails());
    body.classList.add('ready');
    if (history.state && history.state.y) scrollTo({ top: history.state.y, behavior: 'instant' }); else if (location.hash.length > 1) { const e = $(decodeURIComponent(location.hash.slice(1))); if (e) e.scrollIntoView(); }
    const boxes = () => [...live.map((o, i) => { const b = o.box.getBoundingClientRect(); return { i, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }; }), ...Me.box()].filter(b => b.w);
    ball = Ball($('ball'), $('o'), boxes, (i, x, y) => i < 0 ? Me.ouch() : live[i] && live[i].hit(x, y)); ball.settle();
    Me.start(tab());
    let repos = Data.savedList() || Repos.FALLBACK;
    try { repos = await Data.list(); } catch (e) { console.warn('Showing the saved project list.', e.message); }
    render(repos, await Data.details(repos));
  });
})();
