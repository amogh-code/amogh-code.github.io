// One page for every project: /about/?repo-name, filled from the repo's project.json, or its README.
(function () {
  const main = document.getElementById('story');
  let id = ''; try { id = decodeURIComponent(location.search.slice(1).split('&')[0]); } catch (e) { /* bad address */ }

  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const web = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } };
  const lines = v => (Array.isArray(v) ? v : [v]).filter(x => typeof x === 'string' && x.trim() && !Repos.CREDIT.test(x));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anchor = (text, href) => { const a = make('a', text); a.href = href; return a; };

  // Words stay folded away until someone wants them. Pictures come first.
  function fold(name, nodes) {
    if (!nodes.length) return;
    const d = make('details'), body = make('div');
    body.append(...nodes); d.append(make('summary', name), body); folds.append(d);
  }
  const folds = make('div', '', 'folds');
  const paras = v => lines(v).map(x => make('p', x));
  const { first } = Repos;

  // Sites elsewhere that allow being shown in a window. theask.club refuses, so it gets its drawing.
  const FRAMES = ['miyog.si', 'destroyherbalifeindia.online'];

  // The project itself, running in a small window. It only plays in full when opened.
  function live(t, d) {
    const host = new URL(t.url).hostname;
    if (host !== location.hostname && host !== `${Repos.USER}.github.io` && !FRAMES.includes(host)) return Tiles.add(t).box;
    const a = make('a', '', 'window'), f = make('iframe');
    a.href = t.url; a.dataset.busy = ''; a.setAttribute('aria-label', 'Open ' + t.title);
    f.src = (d && typeof d.play === 'string' && web(new URL(d.play, t.url).href)) || t.url; f.tabIndex = -1; f.title = t.title; f.setAttribute('aria-hidden', 'true');
    f.allow = "camera 'none'; microphone 'none'; geolocation 'none'; autoplay 'none'";
    a.append(f);
    new ResizeObserver(() => { const w = a.clientWidth, base = w < 560 ? 390 : 1280; f.style.width = base + 'px'; f.style.height = a.clientHeight * base / w + 'px'; f.style.transform = `scale(${w / base})`; }).observe(a);
    return a;
  }

  function pictures(list, url) {
    const box = make('div', '', 'pictures');
    for (const p of Array.isArray(list) ? list.slice(0, 8) : []) {
      let src = null; try { src = web(new URL(typeof p === 'string' ? p : p.src, url).href); } catch (e) { continue; }
      if (!src) continue;
      const fig = make('figure'), film = /\.(mp4|webm)$/i.test(new URL(src).pathname), el = make(film ? 'video' : 'img');
      if (film) { el.muted = el.loop = el.playsInline = true; el.autoplay = !calm; el.controls = calm; } else { el.loading = 'lazy'; el.alt = p.say || ''; }
      el.src = src; el.addEventListener('error', () => fig.remove()); fig.append(el);
      if (typeof p.say === 'string') fig.append(make('figcaption', p.say));
      box.append(fig);
    }
    if (box.children.length) main.append(box);
  }

  function steps(v) {
    const all = lines(v); if (!all.length) return;
    const ol = make('ol', '', 'steps'); all.forEach(x => ol.append(make('li', first(x)))); main.append(make('h2', 'How to use it'), ol);
    if (all.some(x => first(x) !== x.trim())) { const full = make('ol'); all.forEach(x => full.append(make('li', x))); fold('Every step in full', [full]); }
  }

  // The stack is a stack: blocks drop into a pile, and the one you poke says what it does.
  function stack(v) {
    const parts = (Array.isArray(v) ? v : []).map(s => (typeof s === 'string' ? { name: s, why: '' } : { name: s && s.name, why: s && typeof s.why === 'string' ? s.why : '' })).filter(s => typeof s.name === 'string' && s.name && !Repos.CREDIT.test(s.name + ' ' + s.why));
    if (!parts.length) return;
    const box = make('div', '', 'stack'), pile = make('div', '', 'pile'), says = make('p', '', 'says'); says.setAttribute('aria-live', 'polite');
    const blocks = parts.map((p, i) => {
      const b = make('button', p.name); b.type = 'button'; b.style.marginLeft = [0, 26, -18, 12, -30, 20, -8][i % 7] + 'px'; pile.prepend(b);
      const put = y => { b.style.transform = y ? `translateY(${y}px)` : ''; };
      b.addEventListener('click', () => {
        blocks.forEach(o => o.b.classList.toggle('on', o.b === b)); says.textContent = p.why || p.name;
        if (!calm && window.Amogh) blocks.slice(i).forEach((o, k) => o.hop(-10 - k * 9)); // the ones on top get thrown higher
      });
      let s = null; const hop = from => { if (s) s.stop(); s = Amogh.spring({ from, to: 0, stiffness: 240, damping: 11, onUpdate: put }); };
      return { b, put, hop };
    });
    blocks[0].b.classList.add('on'); says.textContent = parts[0].why || parts[0].name;
    box.append(pile, says); main.append(make('h2', 'The stack'), box);
    if (calm) return;
    blocks.forEach(o => { o.b.style.opacity = 0; });
    const io = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; io.disconnect(); blocks.forEach((o, i) => setTimeout(() => { o.b.style.opacity = 1; if (window.Amogh) o.hop(-260); }, i * 110)); }, { threshold: 0.3 });
    io.observe(pile);
  }

  function fromJson(d, t) {
    const what = lines(d.what);
    if (what.length) { const lead = first(what[0]), rest = [what[0].trim().slice(lead.length).trim(), ...what.slice(1)].filter(Boolean); main.append(make('p', lead, 'lead')); fold('More about it', rest.map(x => make('p', x))); }
    pictures(d.pictures, t.url);
    steps(d.use);
    stack(d.stack);
    fold('How it was built', paras(d.built));
    const found = [];
    for (const r of Array.isArray(d.research) ? d.research : []) {
      const text = typeof r === 'string' ? r : r && r.text; if (typeof text !== 'string' || Repos.CREDIT.test(text)) continue;
      const p = make('p', text), url = r && web(r.url);
      if (r && (r.source || url)) { p.append(' '); const c = make('cite'); c.append(url ? anchor(r.source || new URL(url).hostname, url) : r.source); p.append(c); }
      found.push(p);
    }
    fold('Research behind it', found);
    fold('Still rough', paras(d.limits));
    const know = lines(d.know).slice(0, 3);
    if (know.length === 3) { const k = make('now-you-know'); k.append(...know.map(x => make('p', x))); main.append(folds, k); }
  }

  // Enough Markdown for a README. Everything goes in as text, never as HTML.
  function inline(el, text) {
    const re = /!\[[^\]]*\]\([^)]*\)|\[([^\]]+)\]\(([^)\s]+)[^)]*\)|\*\*([^*]+)\*\*|`([^`]+)`|<?(https?:\/\/[^\s<>)]+)>?/g;
    let at = 0, m;
    while ((m = re.exec(text))) {
      el.append(text.slice(at, m.index)); at = re.lastIndex;
      if (m[1]) { const u = web(m[2]); el.append(u ? anchor(m[1].replace(/[*`]/g, ''), u) : m[1]); }
      else if (m[3]) el.append(make('strong', m[3]));
      else if (m[4]) el.append(make('code', m[4]));
      else if (m[5]) el.append(anchor(m[5].replace(/^https?:\/\//, '').replace(/\/$/, ''), m[5]));
    }
    el.append(text.slice(at)); return el;
  }
  function fromReadme(md) {
    let led = false, name = 'What it is', nodes = [], list = null, para = [];
    const flush = () => { if (para.length) { const t = para.join(' ').replace(/<[^>]+>/g, ''); if (t.trim() && !Repos.CREDIT.test(t)) nodes.push(inline(make('p'), t)); para = []; } };
    const close = () => { flush(); if (!led && nodes[0] && nodes[0].tagName === 'P' && /^built by/i.test(nodes[0].textContent)) nodes.shift(); if (!led && nodes[0] && nodes[0].tagName === 'P') { led = true; nodes[0].className = 'lead'; main.append(nodes.shift()); if (name === 'What it is') name = 'More about it'; } fold(name, nodes); nodes = []; list = null; };
    let code = null;
    for (const raw of md.replace(/\r/g, '').split('\n')) {
      if (/^\s*```/.test(raw)) { flush(); if (code) { nodes.push(make('pre', code.join('\n'))); code = null; } else code = []; list = null; continue; }
      if (code) { code.push(raw); continue; }
      const h = raw.match(/^(#{1,6})\s+(.*?)#*$/), li = raw.match(/^\s*(?:[-*+]|(\d+)[.)])\s+(.*)/);
      if (h) { if (h[1].length <= 2) { close(); if (h[1].length === 2) name = h[2].trim(); } else { flush(); list = null; nodes.push(inline(make('h3'), h[2])); } }
      else if (/^\s*\|/.test(raw)) {
        if (/^[\s|:-]+$/.test(raw)) { if (list) list.lastChild && list.lastChild.remove(); continue; }
        flush(); if (!list) nodes.push(list = make('ul'));
        list.append(inline(make('li'), raw.split('|').map(x => x.trim()).filter(Boolean).join(': ')));
      } else if (li) { flush(); const tag = li[1] ? 'OL' : 'UL'; if (!list || list.tagName !== tag) nodes.push(list = make(tag)); if (!Repos.CREDIT.test(li[2])) list.append(inline(make('li'), li[2])); }
      else if (!raw.trim()) { flush(); list = null; }
      else if (list && /^\s+/.test(raw) && list.lastChild) inline(list.lastChild, ' ' + raw.trim());
      else { list = null; para.push(raw.trim()); }
    }
    close();
  }

  function missing() {
    main.replaceChildren(make('h1', 'Nothing here'), make('p', 'This project isn’t on the list, or its link was taken down.'));
    document.body.classList.add('ready');
  }

  Tiles.ready.then(async () => {
    let repos = Data.savedList();
    const has = () => repos && Repos.tiles(repos).some(t => t.url && t.id === id);
    if (!has()) { try { repos = await Data.list(); } catch (e) { repos = repos || Repos.FALLBACK; } }
    if (!has()) return missing();
    const d = await Data.detail(id), t = Repos.tiles(repos, d ? { [id]: d } : Data.savedDetails()).find(t => t.id === id);

    document.title = `${t.title}: ${t.words.toLowerCase()}`;
    const topic = Repos.SECTIONS.find(s => s.id === t.section); document.querySelector('nav').append(' ', anchor(topic.name, `../in/${topic.slug}/`));
    setTimeout(() => window.Amogh && Amogh.refresh(), 100);
    const h = make('h1'), name = make('span', t.title + ': ', 'hidden'), go = make('p', '', 'go'), open = anchor('Open ' + t.title, t.url);
    h.append(name, t.words); open.className = 'open';
    go.append(open);
    if (repos.some(r => r.name === id && r.homepage !== '') || !Repos.SITES.some(s => s.name === id)) go.append(anchor('See code', `https://github.com/${Repos.USER}/${encodeURIComponent(id)}`));
    else if (d && web(d.code)) go.append(anchor('See code', web(d.code)));
    main.replaceChildren(h, live(t, d), go);
    Tiles.start();
    if (d) fromJson(d, t);
    if (!main.querySelector('.lead')) { const md = await Data.readme(id); if (md) fromReadme(md); }
    if (!main.querySelector('.lead')) main.append(make('p', (repos.find(r => r.name === id) || {}).description || 'No write-up yet. Open it and see.', 'lead'));
    if (folds.children.length && !folds.isConnected) main.append(folds);
    document.body.classList.add('ready');
  });
})();
