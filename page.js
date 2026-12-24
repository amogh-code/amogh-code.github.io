// The front page, the topic pages and A to Z. One script draws all of them, so moving between them never reloads.
(function () {
  const $ = id => document.getElementById(id), main = $('page'), bar = $('topics'), q = $('q'), found = $('found'), said = $('said'), body = document.body;
  const home = new URL('.', document.currentScript.src).pathname, { live } = Tiles, { AZ } = Repos, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const way = s => !s ? home : s === AZ ? `${home}${AZ.slug}/` : `${home}in/${s.slug}/`, places = [AZ, ...Repos.SECTIONS];
  let topic = body.dataset.topic || '', list = [], groups = [], shown = '', cards = new Map(), ball;

  function item(p, tag) {
    const el = make('article'), about = make('div', '', 'say'), h = make('h3'), a = make('a', 'Full story');
    h.append(make('span', p.title + ': ', 'hidden'), p.words);
    a.href = `${home}about/?${encodeURIComponent(p.id)}`; a.append(make('span', ' of ' + p.title, 'hidden'));
    about.append(h); if (p.line) about.append(make('p', p.line)); about.append(a);
    const o = Tiles.add(p); o.box.dataset.name = p.title; el.append(o.box, about); return el;
  }
  const grid = (tiles, cls) => { const g = make('div', '', 'grid ' + cls); g.append(...tiles.map(item)); return g; };

  // A topic is a black door. Behind it is its own page.
  function door(s) {
    const el = make('article', '', 'door'), o = Tiles.add({ url: way(s), title: s.short || s.name, art: s.art }), about = make('div', '', 'say'), n = s.tiles.length;
    o.box.setAttribute('aria-label', `${s.name}, ${n} project${n > 1 ? 's' : ''}`);
    about.append(make('p', s.who), make('p', `${n} project${n > 1 ? 's' : ''}`, 'count')); el.append(o.box, about); return el;
  }

  function front() {
    const [big, small] = Repos.FEATURED.map(ids => ids.map(id => list.find(t => t.id === id)).filter(Boolean));
    const head = (name, who) => { const h = make('header'); h.append(make('h2', name), make('p', who)); return h; };
    const a = make('section', '', 'featured'), b = make('section'), doors = make('div', '', 'grid doors');
    if (big.length) a.append(head('Start with yourself', 'Tests you haven’t taken before.'), grid(big, 'swipe'));
    if (small.length) a.append(grid(small, 'small'));
    doors.append(...groups.map(door)); b.append(head('Pick a topic', `${list.length} projects so far.`), doors);
    return a.children.length ? [a, b] : [b];
  }

  function inside() {
    const s = groups.find(s => s.id === topic); if (!s) return [make('p', 'Nothing here yet. Pick another topic.', 'none')];
    const best = s.tiles.length < 5 ? s.tiles.length : 3, out = [grid(s.tiles.slice(0, best), 'best')];
    if (s.tiles.length > best) out.push(grid(s.tiles.slice(best), 'small'));
    const el = make('section'); el.append(...out); return [el];
  }

  function catalogue() {
    const el = make('section', '', 'names'), jump = make('nav', '', 'letters'), all = Repos.catalogue(list); jump.setAttribute('aria-label', 'Letters');
    jump.append(...all.map(([l]) => { const a = make('a', l); a.href = '#' + l; return a; })); el.append(jump);
    for (const [l, tiles] of all) {
      const box = make('div', '', 'letter'), h = make('h2', l), ul = make('ul'); box.id = l; h.dataset.wall = '';
      ul.append(...tiles.map(t => { const li = make('li'), a = make('a', t.title), s = groups.find(s => s.id === t.section), w = make('a', s.short || s.name, 'where'); a.href = t.url; w.href = way(s); li.append(a, make('p', t.line || t.words), w); return li; }));
      box.append(h, ul); el.append(box);
    }
    return [el];
  }

  // Everything that depends on which page this is.
  function draw() {
    const s = places.find(s => s.id === topic);
    body.classList.toggle('inside', !!topic); body.dataset.topic = topic; $('name').textContent = s ? s.name : ''; $('who').textContent = s ? s.who : '';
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
    bar.replaceChildren(...[...groups, AZ].map(s => { const a = make('a', s.short || s.name); a.href = way(s); return a; }));
    q.placeholder = innerWidth < 640 ? 'Search' : `Search ${list.length} projects`; q.setAttribute('aria-label', `Search all ${list.length} projects`);
    draw(); if (tab()) middle(tab(), 'instant');
  }

  // Move to another page without loading one. The words slide the way he swings.
  let moving = 0;
  async function go(s, back) {
    const was = tab(), id = s ? s.id : '', mine = ++moving; if (id === topic && !q.value) return scrollTo({ top: 0 });
    const tabs = [...bar.children], to = tabs.find(a => a.pathname === way(s)), dir = !was || !to ? 0 : Math.sign(tabs.indexOf(to) - tabs.indexOf(was));
    const rail = $('rail'), room = $('who').parentNode, natural = () => room.offsetTop + room.offsetHeight, stuck = rail.getBoundingClientRect().top < 2, soft = !calm.matches && !back;
    q.value = ''; if (!back) { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', way(s)); }
    if (to && was) { was.removeAttribute('aria-current'); to.setAttribute('aria-current', 'page'); middle(to, soft ? 'smooth' : 'instant'); }
    if (soft) Me.travel(was, to); else Me.travel(null, to, true);
    const parts = [$('name'), $('who'), main], x = dir * 70;
    if (soft && main.offsetWidth) await Promise.all(parts.map(e => e.animate([{}, { transform: `translateX(${-x}px)`, opacity: 0 }], { duration: 110, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})));
    if (mine !== moving) return;
    const y = rail.getBoundingClientRect().top; topic = id; draw(); if (to && !was) middle(to, 'instant');
    if (back) scrollTo({ top: (history.state && history.state.y) || 0, behavior: 'instant' });
    else scrollTo({ top: was && to ? Math.max(0, natural() - (stuck ? 0 : y)) : 0, behavior: 'instant' });
    for (const e of parts) { e.getAnimations().forEach(a => a.cancel()); if (soft) e.animate([{ transform: `translate(${x}px, ${dir ? 0 : 24}px)`, opacity: 0 }, {}], { duration: 420, easing: 'cubic-bezier(.16,1.12,.3,1)' }); }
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
    if (!was) scrollTo({ top: 0, behavior: 'instant' }); Me.search(hits.length);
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
