(function () {
  const grid = document.getElementById('grid'), { live } = Tiles;
  let shown = '';

  function item(p) {
    const el = document.createElement('article'), h = document.createElement('h2'), name = document.createElement('span'), o = Tiles.add(p);
    name.className = 'hidden'; name.textContent = p.title + ': ';
    h.append(name, p.words); el.append(o.box, h);
    if (p.url) {
      const a = document.createElement('a'), of = document.createElement('span');
      a.href = 'about/?' + encodeURIComponent(p.id); a.textContent = 'Full story';
      of.className = 'hidden'; of.textContent = ' of ' + p.title; a.append(of); el.append(a);
    }
    return el;
  }

  function render(repos, details) {
    const list = Repos.tiles(repos, details), key = JSON.stringify(list);
    if (key === shown) return;
    shown = key; Tiles.clear();
    grid.replaceChildren(...list.map(item));
    Tiles.start();
  }

  Tiles.ready.then(async () => {
    render(Data.savedList() || Repos.FALLBACK, Data.savedDetails());
    const boxes = () => live.map((o, i) => { const b = o.box.getBoundingClientRect(); return { i, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }; });
    const ball = Ball(document.getElementById('ball'), document.getElementById('o'), boxes, (i, x, y) => live[i] && live[i].hit(x, y));
    document.body.classList.add('ready'); ball.settle();

    let repos = Data.savedList() || Repos.FALLBACK;
    try { repos = await Data.list(); } catch (e) { console.warn('Showing the saved project list.', e.message); }
    render(repos, Data.savedDetails());
    const names = Repos.tiles(repos).filter(t => t.url).map(t => t.id);
    render(repos, { ...Data.savedDetails(), ...(await Data.details(names)) });
  });
})();
