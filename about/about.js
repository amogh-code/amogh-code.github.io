// One page for every project: /about/?repo-name, filled from the repo's project.json, or its README.
(function () {
  const main = document.getElementById('story');
  let id = ''; try { id = decodeURIComponent(location.search.slice(1).split('&')[0]); } catch (e) { /* bad address */ }

  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const web = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } };
  const lines = v => (Array.isArray(v) ? v : [v]).filter(x => typeof x === 'string' && x.trim() && !Repos.CREDIT.test(x));
  const anchor = (text, href) => { const a = make('a', text); a.href = href; return a; };

  function section(name, nodes) {
    if (!nodes.length) return;
    const s = make('section'), body = make('div');
    body.append(...nodes); s.append(make('h2', name), body); main.append(s);
  }
  const paras = v => lines(v).map(x => make('p', x));
  function items(tag, v) { const l = lines(v); if (!l.length) return []; const e = make(tag); l.forEach(x => e.append(make('li', x))); return [e]; }

  function fromJson(d) {
    section('What it is', paras(d.what));
    section('How to use it', items('ol', d.use));
    section('How it was built', paras(d.built));
    const dl = make('dl');
    for (const s of Array.isArray(d.stack) ? d.stack : []) {
      const name = typeof s === 'string' ? s : s && s.name; if (!name) continue;
      const why = typeof s === 'object' && typeof s.why === 'string' ? s.why : '';
      if (Repos.CREDIT.test(name + ' ' + why)) continue;
      dl.append(make('dt', name)); if (why) dl.append(make('dd', why));
    }
    section('Stack', dl.children.length ? [dl] : []);
    const found = [];
    for (const r of Array.isArray(d.research) ? d.research : []) {
      const text = typeof r === 'string' ? r : r && r.text; if (typeof text !== 'string' || Repos.CREDIT.test(text)) continue;
      const p = make('p', text), url = r && web(r.url);
      if (r && (r.source || url)) { p.append(' '); const c = make('cite'); c.append(url ? anchor(r.source || new URL(url).hostname, url) : r.source); p.append(c); }
      found.push(p);
    }
    section('Research behind it', found);
    section('Still rough', paras(d.limits));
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
    let name = 'What it is', nodes = [], list = null, para = [];
    const flush = () => { if (para.length) { const t = para.join(' ').replace(/<[^>]+>/g, ''); if (t.trim() && !Repos.CREDIT.test(t)) nodes.push(inline(make('p'), t)); para = []; } };
    const close = () => { flush(); section(name, nodes); nodes = []; list = null; };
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
    const h = make('h1'), name = make('span', t.title + ': ', 'hidden'), go = make('p', '', 'go'), open = anchor('Open ' + t.title, t.url);
    h.append(name, t.words); open.className = 'open';
    go.append(open, anchor('See code', `https://github.com/${Repos.USER}/${encodeURIComponent(id)}`));
    main.replaceChildren(Tiles.add(t).box, h, go);
    Tiles.start();
    if (d) fromJson(d);
    if (!main.querySelector('section')) { const md = await Data.readme(id); if (md) fromReadme(md); }
    if (!main.querySelector('section')) { const r = repos.find(r => r.name === id); section('What it is', paras(r.description || 'No write-up yet. Open it and see.')); }
    document.body.classList.add('ready');
  });
})();
