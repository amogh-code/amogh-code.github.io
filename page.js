// The front page and every topic page. <body data-topic="mind"> makes it a topic page.
(function () {
  const $ = id => document.getElementById(id), main = $('page'), bar = $('topics'), q = $('q'), found = $('found'), said = $('said');
  const home = new URL('.', document.currentScript.src).pathname, topic = document.body.dataset.topic || '', { live } = Tiles;
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const way = s => `${home}in/${s.slug}/`;
  let list = [], groups = [], shown = '', cards = new Map();

  function item(p, tag) {
    const el = make('article'), about = make('div', '', 'say'), h = make('h3'), a = make('a', 'Full story');
    h.append(make('span', p.title + ': ', 'hidden'), p.words);
    a.href = `${home}about/?${encodeURIComponent(p.id)}`; a.append(make('span', ' of ' + p.title, 'hidden'));
    about.append(h); if (p.line) about.append(make('p', p.line)); about.append(a);
    el.append(Tiles.add(p).box, about); return el;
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

  function render(repos, details) {
    const next = Repos.tiles(repos, details), key = JSON.stringify(next);
    if (key === shown) return;
    shown = key; list = next; groups = Repos.grouped(list); Tiles.clear(); cards = new Map();
    main.replaceChildren(...(topic ? inside() : front()));
    bar.replaceChildren(...groups.map(s => { const a = make('a', s.short || s.name); a.href = way(s); if (s.id === topic) a.setAttribute('aria-current', 'page'); return a; }));
    const on = bar.querySelector('[aria-current]'); if (on) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    q.placeholder = `Search all ${list.length} projects`; Tiles.start(); search();
  }

  // Results take the place of the page while there is something in the box.
  function search() {
    const text = q.value.trim(), on = !!text; main.hidden = on; found.hidden = said.hidden = !on;
    if (!on) { found.replaceChildren(); said.textContent = ''; if (main.offsetWidth) live.forEach(o => o.box.isConnected && o.frame(0)); return; }
    const hits = window.find(list, Repos.SECTIONS, text).slice(0, 24), fresh = [];
    found.replaceChildren(...hits.map(t => { if (!cards.has(t.id)) { const n = live.length; cards.set(t.id, item(t)); fresh.push(live[n]); } return cards.get(t.id); }));
    Tiles.start(fresh); said.textContent = hits.length ? `${hits.length} project${hits.length > 1 ? 's' : ''}` : 'Nothing by that name yet. Try one word, like “memory”.';
  }
  const keep = () => history.replaceState(null, '', location.pathname + (q.value.trim() ? '?q=' + encodeURIComponent(q.value.trim()) : ''));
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
    document.body.classList.add('ready');
    if ($('ball')) {
      const boxes = () => live.map((o, i) => { const b = o.box.getBoundingClientRect(); return { i, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }; }).filter(b => b.w);
      Ball($('ball'), $('o'), boxes, (i, x, y) => live[i] && live[i].hit(x, y)).settle();
    }
    let repos = Data.savedList() || Repos.FALLBACK;
    try { repos = await Data.list(); } catch (e) { console.warn('Showing the saved project list.', e.message); }
    render(repos, await Data.details(repos));
  });
})();
