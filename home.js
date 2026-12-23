(function () {
  const page = document.getElementById('sections'), nav = document.getElementById('jump'), { live } = Tiles;
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  let shown = '';

  function item(p) {
    const el = make('article'), h = make('h3'), a = make('a', 'Full story');
    h.append(make('span', p.title + ': ', 'hidden'), p.words);
    a.href = 'about/?' + encodeURIComponent(p.id); a.append(make('span', ' of ' + p.title, 'hidden'));
    el.append(Tiles.add(p).box, h);
    if (p.line) el.append(make('p', p.line));
    el.append(a); return el;
  }

  function group(s) {
    const el = make('section'), head = make('header'), grid = make('div', '', 'grid');
    el.id = s.id; el.setAttribute('aria-labelledby', s.id + '-name');
    const h = make('h2', s.name, s.who ? '' : 'hidden'); h.id = s.id + '-name'; head.append(h);
    if (s.who) head.append(make('p', s.who));
    grid.append(...s.tiles.map(item)); el.append(head, grid); return el;
  }

  // The bar that follows you down and says where you are.
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) here(e.target.id); }), { rootMargin: '-25% 0px -70%' });
  function here(id) {
    for (const a of nav.children) {
      const on = a.hash === '#' + id; if (on === a.hasAttribute('aria-current')) continue;
      a.toggleAttribute('aria-current', on); if (!on) continue;
      a.setAttribute('aria-current', 'true'); nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
    }
  }

  function render(repos, details) {
    const list = Repos.tiles(repos, details), key = JSON.stringify(list);
    if (key === shown) return;
    shown = key; Tiles.clear(); seen.disconnect();
    const groups = Repos.grouped(list);
    page.replaceChildren(...groups.map(group));
    nav.replaceChildren(...groups.filter(s => s.who).map(s => { const a = make('a', s.short || s.name); a.href = '#' + s.id; return a; }));
    [...page.children].forEach(s => seen.observe(s)); Tiles.start();
  }

  Tiles.ready.then(async () => {
    render(Data.savedList() || Repos.FALLBACK, Data.savedDetails());
    const boxes = () => live.map((o, i) => { const b = o.box.getBoundingClientRect(); return { i, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }; });
    const ball = Ball(document.getElementById('ball'), document.getElementById('o'), boxes, (i, x, y) => live[i] && live[i].hit(x, y));
    document.body.classList.add('ready'); ball.settle();
    if (location.hash) { const s = document.getElementById(location.hash.slice(1)); if (s) s.scrollIntoView(); } // the sections weren't there when the browser looked

    let repos = Data.savedList() || Repos.FALLBACK;
    try { repos = await Data.list(); } catch (e) { console.warn('Showing the saved project list.', e.message); }
    const details = { ...Data.savedDetails(), ...(await Data.details(Repos.tiles(repos).map(t => t.id))) };
    render(repos, details);
  });
})();
