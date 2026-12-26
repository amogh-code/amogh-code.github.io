// The small pixel person who lives on this page: swings along the topics, hides behind projects and talks too much.
(function () {
  const C = window.CAST, L = window.LINES, calm = matchMedia('(prefers-reduced-motion: reduce)'), SHEET = new URL('me.png', document.currentScript.src).href;
  const NAMES = ['me', 'spy', 'boss', 'okay', 'school', 'think', 'clean', 'awake'], POSE = { me: 'peek' }, REACH = { me: 34, spy: 48, boss: 46, okay: 50, school: 56, clean: 54 };
  const $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rad = Math.PI / 180;
  const make = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; return e; };
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private window */ } } };
  let P = 1, facts = { total: 0, list: [] }, pointer = { x: innerWidth / 2, y: innerHeight / 2, hand: 'mouse' }, hidden = store.get('me-off') === '1', caught = new Set((store.get('me-caught') || '').split(',').filter(n => NAMES.includes(n)));
  // One drawn pixel is a whole number of screen pixels, or it blurs.
  const size = () => { const d = devicePixelRatio || 1; P = Math.max(1, Math.round((innerWidth < 640 ? 1.3 : 1.6) * d)) / d; };
  size(); addEventListener('resize', size);

  /* one figure */
  function figure(host, who) {
    const el = make('me'), skin = make('skin'); el.append(skin); host.append(el);
    const f = { el, skin, who, x: 0, y: 0, sx: 1, sy: 1, r: 0, flip: 1, name: '' };
    f.show = n => { if (n === f.name && f.p === P) return f; f.name = n; f.p = P; const [x, y, w, h, ax, ay] = C[n]; f.w = w; f.h = h; f.ax = ax; f.ay = ay;
      skin.style.cssText = `width:${w * P}px;height:${h * P}px;margin:${-ay * P}px 0 0 ${-ax * P}px;transform-origin:${ax * P}px ${ay * P}px;background:url(${SHEET}) ${-x * P}px ${-y * P}px/${C.size[0] * P}px auto;image-rendering:pixelated`; return f; };
    f.draw = () => { if (f.mate) Object.assign(f.mate, { x: f.x + f.mate.dx, y: f.y + f.mate.dy }).draw(); el.style.transform = `translate(${f.x}px,${f.y}px)`; skin.style.transform = `rotate(${f.r}deg) scale(${f.flip * f.sx},${f.sy})`; return f; };
    f.to = h => { h.append(el); return f; };
    skin.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { e.preventDefault(); tapped(f); } });
    skin.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse') tapped(f); });
    return f;
  }

  /* places to be */
  const air = make('air'), low = make('low'), hang = make('hang'); let used = [];
  function wall(box) { // just behind a tile: what is below its top edge can't be seen
    const w = make('wall'), clip = make('clip'); w.style.cssText = `left:${box.offsetLeft}px;top:${box.offsetTop}px;width:${box.offsetWidth}px`; w.append(clip); box.parentNode.append(w); used.push(w); return { w, clip, box };
  }
  const clean = () => { used.forEach(w => w.remove()); used = []; [air, low, hang].forEach(h => h.replaceChildren()); now = null; };
  let now = null;

  const rects = (el, text) => { if (!text) return [el.getBoundingClientRect()]; const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()]; };
  function around() {
    const text = [], art = [], see = r => r.width && r.bottom > -60 && r.top < innerHeight + 60;
    document.querySelectorAll('.head h1,.head p,main h2,.say h3,.say p,.say>a,.names p').forEach(e => { if (e.offsetWidth && see(e.getBoundingClientRect())) text.push(...rects(e, true)); });
    document.querySelectorAll('#topics a,#find,#bored,#kin a').forEach(e => { const r = e.getBoundingClientRect(); if (r.right > 0 && r.left < innerWidth) text.push(r); });
    document.querySelectorAll('.art').forEach(e => { const r = e.getBoundingClientRect(); if (see(r)) art.push({ e, r }); });
    return { text, art };
  }
  const cross = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  // A top edge with nothing written in the space above it.
  function spots(wide, tall, not) {
    const { text, art } = around(), top = wide.matches ? 0 : $('rail').getBoundingClientRect().bottom, out = [];
    for (const { e, r } of art) {
      if (e === not || r.top - tall < top || r.top > innerHeight - 24 || r.width < wide + 8 || (e.closest('.swipe,.row') && innerWidth < 900)) continue;
      const n = Math.max(1, Math.min(9, Math.floor((r.width - wide) / 24)));
      for (let i = 0; i <= n; i++) {
        const x = 4 + wide / 2 + (r.width - wide - 8) * i / n, me = { left: r.left + x - wide / 2, right: r.left + x + wide / 2, top: r.top - tall, bottom: r.top - 1 };
        if (me.left > 0 && me.right < innerWidth && !text.some(t => cross(t, me)) && !art.some(a => a.e !== e && cross(a.r, me))) out.push({ box: e, x, r });
      }
    }
    return out;
  }
  function spot(wide, rows, not) { for (const k of [1, .8, .6]) { const s = spots(wide * P, rows * k * P, not); if (s.length) { const box = any([...new Set(s.map(o => o.box))]); return { ...any(s.filter(o => o.box === box)), rows: rows * k, all: s.filter(o => o.box === box) }; } } return null; }

  /* time */
  const STOP = {}; let run = 0, next = 0;
  function play(f, keep) {
    const id = ++run; clearTimeout(next); if (!keep) clean(); let last = 0;
    const alive = () => { if (id !== run || (now && !now.el.isConnected)) throw STOP; };
    const t = {
      tick: () => new Promise((ok, no) => requestAnimationFrame(n => { const dt = last ? Math.min(.034, (n - last) / 1000) : .016; last = n; try { alive(); ok(dt); } catch (e) { no(e); } })),
      rest: ms => new Promise((ok, no) => setTimeout(() => { last = 0; try { alive(); ok(); } catch (e) { no(e); } }, ms)),
      over: async (s, fn) => { let k = 0; while (k < 1) { k = Math.min(1, k + await t.tick() / s); fn(k); now && now.draw(); } },
    };
    f(t).catch(e => { if (e !== STOP) console.error(e); }).then(() => { if (id === run) { clean(); later(); } });
  }
  const later = (ms = rnd(3500, 8000)) => { clearTimeout(next); if (hidden || calm.matches) return; next = setTimeout(() => { if (document.hidden || document.activeElement === $('q')) return later(); play(cameo); }, ms); };
  const out = k => 1 - (1 - k) ** 3, back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, wave = k => Math.sin(Math.PI * k);

  /* talking */
  const said = new Map(), began = Date.now();
  function line(from) {
    const secs = Math.round((Date.now() - began) / 1000), seen = [...document.querySelectorAll('main .art')].filter(e => e.offsetWidth && e.getBoundingClientRect().bottom < 0).length;
    const hour = new Date().getHours(), late = hour > 21 || hour < 5, clock = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const time = secs < 90 ? `${secs} seconds` : `${Math.round(secs / 60)} minutes`, fits = s => !(s.includes('{seen}') && seen < 3) && !(s.includes('{time}') && secs < 25) && !(s.includes('{clock}') && !late) && !(s.includes('mouse') && pointer.hand !== 'mouse');
    const pool = from.filter(fits), least = Math.min(...pool.map(s => said.get(s) || 0)), s = any(pool.filter(s => (said.get(s) || 0) === least)); said.set(s, least + 1);
    return s.replace('{total}', facts.total).replace('{seen}', seen).replace('{time}', time).replace('{clock}', clock).replace('{hand}', pointer.hand);
  }
  // A bubble goes beside his head, wherever it covers the least writing.
  function say(host, text, f, link) {
    host.querySelectorAll('.says-it').forEach(e => e.remove());
    const b = make('says-it'); b.textContent = text; if (link) { const a = make('', 'a'); a.href = link.url; a.textContent = `Open ${link.title}`; b.append(a); } else b.setAttribute('aria-hidden', 'true');
    host.append(b); const o = host.getBoundingClientRect(), s = f.skin.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, { text: words, art } = around(), cx = s.left + s.width / 2, head = s.top + 14 * P, side = Math.min(s.width / 2, 22 * P) + 10;
    const tries = [['r', cx + side, head - h * .6], ['l', cx - side - w, head - h * .6], ['r', cx + side, head + 6], ['l', cx - side - w, head + 6], ['u', cx - w * .3, s.top - h - 12], ['v', cx - w * .7, s.top - h - 12]].map(([k, x, y]) => {
      const X = clamp(x, 8, innerWidth - w - 8), r = { left: X, right: X + w, top: y, bottom: y + h }; return { k, x: X, y, cost: Math.abs(X - x) * 60 + Math.max(0, 4 - y) * 400 + words.reduce((n, t) => n + 4 * cross(t, r), 0) + art.reduce((n, a) => n + .4 * cross(a.r, r), 0) + (k > 't' ? 500 : 0) + (X < cx && X + w > cx && k < 's' ? 9e4 : 0) }; });
    const best = tries.sort((a, c) => a.cost - c.cost)[0]; b.dataset.side = best.k; b.classList.toggle('below', best.y > head); b.style.left = best.x - o.left + 'px'; b.style.top = best.y - o.top + 'px'; b.style.setProperty('--tip', clamp(cx - best.x, 18, w - 18) + 'px');
    return Math.max(1900, 900 + text.length * 48);
  }
  function follow(host, x) { // the bubble walks along, but never off the screen
    const b = host.querySelector('.says-it'); if (!b) return; if (!b.from) b.from = { x, left: host.getBoundingClientRect().left + b.offsetLeft, w: b.offsetWidth };
    b.style.transform = `translateX(${clamp(b.from.left + x - b.from.x, 8, Math.max(8, innerWidth - b.from.w - 8)) - b.from.left}px)`;
  }
  const hush = host => host.querySelectorAll('.says-it').forEach(e => e.remove());
  const thump = (e, y = 5) => e && e.isConnected && e.animate([{ transform: 'none' }, { transform: `translateY(${y}px)` }, { transform: `translateY(${-y * .35}px)` }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  const topic = () => document.body.dataset.topic || '', floaty = () => topic() === 'space';

  /* swinging along the topics */
  const REST = 62, wide = matchMedia('(min-width:900px)'); // wide: the topics run down the side and their edge is a pole
  const grip = a => { const r = a.getBoundingClientRect(), o = $('rail').getBoundingClientRect(); return wide.matches ? { x: o.width - 1.5, y: r.bottom - o.top - 2 } : { x: clamp(r.left + r.width / 2, 24, innerWidth - 24) - o.left, y: Math.min(r.bottom, o.bottom) - o.top - 3 }; };
  let holding = null;
  const turn = (f, a, dir) => { f.flip = dir; return f.show('swing' + clamp(Math.round((70 - a) / 7), 0, 20)); };
  const dangle = (f, a, face = '') => f.show('hang' + clamp(Math.round((a + 10) / 5), 0, 4) + face);
  async function swing(t, f, path) {
    for (let i = 1; i < path.length; i++) {
      const A = path[i - 1], B = path[i], g = grip(A), h = grip(B), dir = Math.sign(h.x - g.x) || 1, D = Math.abs(h.x - g.x) / P, top = Math.asin(clamp(D * .8 / (2 * REST), .42, .9)) / rad, quick = path.length > 3 ? .8 : 1;
      const at = (p, k = 0) => { f.x = p.x; f.y = p.y + k; };
      if (i === 1) await t.over(.15, k => { at(grip(A)); turn(f, top * .75 * out(k), dir); });
      const from = i === 1 ? top * .75 : top * .85;
      await t.over(.3 * quick, k => { at(grip(A), 3 * wave(k)); const c = .55 * Math.cos(Math.PI * k) + .45 * (1 - 2 * k); turn(f, c > 0 ? c * from : c * top, dir); });
      await t.over(clamp(D / 700, .1, .2) * quick, k => { const a = grip(A), b = grip(B); f.x = a.x + (b.x - a.x) * k; f.y = a.y + (b.y - a.y) * k - wave(k) * (6 + D * .1) * P; turn(f, -top + top * 1.85 * k, dir); });
      holding = B; thump(B, 4); f.last = [top * .85, dir];
    }
    await settle(t, f, path[path.length - 1]);
  }
  async function settle(t, f, tab) {
    const [a0, dir] = f.last || [24, 1]; f.last = null;
    let s = 0; while (s < 2.1) { s += await t.tick(); const a = a0 * Math.cos(s * 6.2) * Math.exp(-1.7 * s), p = grip(tab); f.x = p.x; f.y = p.y; f.flip = dir; Math.abs(a) > 13 ? turn(f, a, dir) : dangle(f, a); f.draw(); }
  }
  // Down the pole in a spin, or up it hand over hand.
  async function pole(t, f, from, tab) {
    const to = grip(tab).y, dy = to - from, tabs = [...tab.parentNode.children].filter(a => a.offsetWidth); let passed = new Set(); f.x = grip(tab).x;
    const touch = () => tabs.forEach(a => { if (!passed.has(a) && a !== tab && Math.abs(grip(a).y - f.y) < 14) { passed.add(a); thump(a, dy > 0 ? 3 : -3); } });
    if (dy > 0) { const T = clamp(.22 + dy / 1100, .28, .75); f.show('slide'); await t.over(T, k => { f.y = from + dy * (k * k * .55 + k * .45); f.flip = Math.floor(k * T / .1) % 2 ? -1 : 1; f.show(k > .5 ? 'slidem' : 'slide'); touch(); }); f.last = [clamp(26 + dy / 9, 34, 66), -1]; }
    else { const n = Math.max(2, Math.round(-dy / 30)), T = clamp(n * .085, .22, .9); f.flip = 1; await t.over(T, k => { const s = k * n, i = Math.floor(s), u = s - i; f.y = from + dy * Math.min(1, (i + u * u * (3 - 2 * u)) / n); f.show('climb' + i % 4); touch(); }); f.last = [32, -1]; }
    holding = tab; thump(tab, dy > 0 ? 6 : -4); await settle(t, f, tab);
  }
  async function loiter(t, f, a) {
    const small = !wide.matches, talk = Math.random() < (small ? .35 : .75), words = topic() && Math.random() < .45 ? L.topics[topic()] || L.hang : L.hang; let s = 0, until = talk ? say(hang, line(words), f) / 1000 : small ? .1 : 1.6;
    while (s < until) { s += await t.tick(); const p = grip(a); f.x = p.x; f.y = p.y; if (s > 2.2 && s < 3.2) f.show('hail' + Math.floor(s * 6) % 2); else dangle(f, 6 * Math.sin(s * 2.2), s % 1.9 > 1.78 ? 'b' : talk && s < 1.3 && s * 7 % 2 < 1 ? 'm' : ''); f.draw(); }
    hush(hang);
  }
  // Through the air to a tile, and down behind it. x and y are on the page.
  async function leap(t, f, x, y, to) {
    f.to(air); const r = to.box.getBoundingClientRect(), x1 = r.left + scrollX + to.x, edge = r.top + scrollY, y1 = edge - 50 * P, far = Math.hypot(x1 - x, y1 - y), high = Math.max(60, Math.min(170, far * .4)) * (floaty() ? 1.5 : 1), T = clamp(.5 + far / 1900, .55, .95) * (floaty() ? 1.8 : 1);
    f.flip = x1 < x ? -1 : 1; f.r = 0; f.sx = f.sy = 1; const turns = far > 420 ? 2 : 1;
    await t.over(T, k => { f.x = x + (x1 - x) * k; f.y = y + (y1 - y) * k - 4 * high * k * (1 - k); k < .16 ? f.show('rise') : k > .84 ? f.show('fall') : f.show('tuck' + Math.floor((k - .16) / .68 * 8 * turns) % 8); });
    const w = wall(to.box); f.to(w.clip).show('fall'); let v = 4 * high / T * .7; f.x = to.x; f.y = -50 * P;
    while (f.y < 62 * P) { const dt = await t.tick(); v += (floaty() ? 900 : 2600) * dt; f.y += v * dt; f.draw(); }
    thump(to.box, 6); return w;
  }
  async function away(t, f) { // let go of the bar: behind a project if one is in reach, else straight down
    holding = null; const s = spot(44, 34), o = $('rail').getBoundingClientRect(), x = o.left + scrollX + f.x, y = o.top + scrollY + f.y + 56 * P;
    if (s) { const w = await leap(t, f, x, y, s); await t.rest(rnd(500, 1100)); return hide(t, 'me', s, w); }
    f.to(air).show('fall'); f.x = x; f.y = y; let v = -260; while (f.y < scrollY + innerHeight + 90 * P) { const dt = await t.tick(); v += 2600 * dt; f.y += v * dt; f.draw(); }
  }
  function travel(was, to, still) {
    if (hidden) return; if (!to) { holding = null; play(async t => { await t.rest(1200); await cameo(t); }); return; }
    if (still || calm.matches) { ++run; clean(); holding = null; if (!calm.matches) later(1500); return; }
    const tabs = [...to.parentNode.children].filter(a => a.offsetWidth), start = holding && holding.isConnected && holding.offsetWidth ? holding : was && was.offsetWidth ? was : null, near = start || tabs[tabs.indexOf(to) - 1] || tabs[tabs.indexOf(to) + 1] || to, a = tabs.indexOf(near), b = tabs.indexOf(to), n = Math.min(4, Math.abs(b - a)), kept = holding === near;
    const path = [near]; for (let i = 1; i <= n; i++) path.push(tabs[Math.round(a + (b - a) * i / n)]);
    play(async t => {
      const f = now = figure(hang, 'me'), g = grip(near); f.x = g.x; f.y = g.y; if (kept) dangle(f, 0).draw();
      if (wide.matches) { await pole(t, f, start ? grip(near).y : -$('rail').getBoundingClientRect().top - 60, to); await loiter(t, f, to); return away(t, f); }
      if (!start) { f.show('fall'); f.flip = b < a ? -1 : 1; await t.over(.3, k => { f.x = g.x; f.y = g.y + 60 * P - (1 - k * k) * 330; }); thump(near, 6); }
      else if (!kept) { f.show('hang2'); await t.over(.09, k => { f.y = grip(near).y - (1 - k) * 34 * P; }); }
      holding = near; await swing(t, f, path); await loiter(t, f, to); await away(t, f);
    });
  }

  /* hiding behind projects */
  let deck = ['spy', 'me'];
  const deal = () => { if (!deck.length) deck = [...NAMES].sort(() => Math.random() - .5); return deck.shift(); };
  function act(t, who) {
    if (who === 'awake') return rise(t, who);
    if (who === 'think') { const s = spot(58, 64); return s && s.rows > 60 ? sit(t, s) : null; }
    const s = spot(who === 'school' ? 74 : who === 'me' ? 44 : C[who][2] + 2, REACH[who]); return s && hide(t, who, s);
  }
  async function cameo(t) {
    const deep = scrollY > 60 && scrollY + innerHeight > document.documentElement.scrollHeight - 90;
    if (deep && !said.has('floor')) { said.set('floor', 1); return rise(t, 'clean', L.clean[2]); }
    for (let i = 0; i < 4; i++) { const show = act(t, deal()); if (show) return show; }
    if (Math.random() < .5) return rise(t, deal());
  }
  const words = who => who === 'me' || who === 'think' ? (L.topics[topic()] && Math.random() < .5 ? L.topics[topic()] : L[who]) : L[who];

  async function hide(t, who, s, w = wall(s.box)) {
    const f = now = figure(w.clip, who), up = s.rows, pose = POSE[who] || who; f.show(pose); f.x = s.x; f.flip = who === 'me' && s.x > s.r.width / 2 ? -1 : 1; f.home = { s, w };
    const y = v => (f.ay - v) * P, full = Math.min(up, f.ay + 1), lift = (a, b, sec, e = out) => t.over(sec, k => { f.y = y(a + (b - a) * e(k)); });
    f.y = y(0); f.draw();
    if (who === 'spy') {
      const g = [glint(f, 12, 18), glint(f, 26, 18)]; await lift(0, 25, .7); await look(t, f, g, .9, s); await lift(25, full, .25, back); const end = say(w.w, line(L.spy), f) / 1000; await look(t, f, g, end + .8, s, w.w); hush(w.w); await lift(full, 0, .22, k => k * k);
    } else if (who === 'okay') {
      await lift(0, full, .26, back); say(w.w, line(L.okay), f); await t.over(2.6, k => { f.r = 5 * Math.sin(k * 21) * (1 - k); }); hush(w.w); await lift(full, 0, .16, k => k * k);
    } else if (who === 'boss') {
      await lift(0, full, 1.5, k => k); await t.rest(700); const ms = say(w.w, line(L.boss), f); for (let i = 0; i < ms / 900; i++) { await t.rest(780); f.show('bossb'); f.draw(); await t.rest(120); f.show('boss'); f.draw(); } hush(w.w); await lift(full, 0, 1.8, k => k);
    } else if (who === 'school') {
      const xs = s.all.map(o => o.x), a = Math.min(...xs), b = Math.max(...xs), bag = figure(w.clip, 'school').show('bag'), dir = s.x < (a + b) / 2 ? 1 : -1; f.flip = dir; const from = dir > 0 ? a : b, far = Math.min(b - a, 260), T = Math.max(3, far / 60);
      let told = false; await t.over(T, k => { const v = full * Math.min(1, k * 7, (1 - k) * 7), step = Math.abs(Math.sin(k * T * 7)); f.x = from + dir * far * k; f.y = y(v) - step * 3 * P; f.r = Math.sin(k * T * 7) * 1.6; bag.flip = dir; bag.x = f.x - dir * 30 * P; bag.y = (bag.ay - v * .62) * P - Math.abs(Math.sin(k * T * 7 + 1)) * 2 * P; bag.r = dir * 12; bag.draw();
        if (!told && k > .16) { told = true; say(w.w, line(L.school), f); } follow(w.w, f.x); if (k > .84) hush(w.w); });
    } else if (who === 'clean') {
      await lift(0, full, .3, back); say(w.w, line(L.clean.filter(x => !/bottom/.test(x))), f); await t.over(2.8, k => { f.r = 3 * Math.sin(k * 14) * (1 - k); }); hush(w.w); await lift(full, 0, .2, k => k * k);
    } else {
      await lift(0, full * .55, .45); await t.rest(420); f.show('peekb').draw(); await t.rest(110); f.show('peek'); await lift(full * .55, full, .2, back); f.show('peekm').draw(); const ms = say(w.w, line(words('me')), f);
      for (let i = 0; i < ms / 260; i++) { f.show(i < 6 && i % 2 ? 'peekm' : i % 8 === 7 ? 'peekb' : 'peek').draw(); await t.rest(260); } hush(w.w); await flee(t, f, s);
    }
  }
  async function flee(t, f, s) { // out from behind this one, behind another
    const to = spot(44, 34, s.box), r = s.box.getBoundingClientRect(); if (!to) { const a = f.y; return t.over(.2, k => { f.y = a + k * k * 50 * P; }); }
    const y0 = f.y; await t.over(.14, k => { f.y = y0 + 18 * P * out(k); }); thump(s.box, 4);
    f.show('rise'); let v = -(floaty() ? 520 : 900); f.y = 30 * P; while (f.y > -52 * P) { const dt = await t.tick(); f.y += v * dt; f.draw(); }
    const w = await leap(t, f, r.left + scrollX + f.x, r.top + scrollY + f.y, to); if (Math.random() < .5) { await t.rest(500); f.show('peek'); f.x = to.x; await t.over(.4, k => { f.y = (f.ay - f.ay * .55 * out(k)) * P; }); await t.rest(700); await t.over(.15, k => { f.y = (f.ay * .45 + f.ay * .55 * k) * P; }); }
  }
  function glint(f, x, y) { const g = make('glint'); g.style.cssText = `width:${2 * P}px;height:${P}px`; f.skin.append(g); g.at = [x, y]; return g; }
  async function look(t, f, g, secs, s, bubble) { // sideways after the pointer, as far as there is room
    const xs = s.all.map(o => o.x), a = Math.min(...xs), b = Math.max(...xs), x0 = f.x; let k = 0;
    while (k < secs) { const dt = await t.tick(), r = s.box.getBoundingClientRect(), want = clamp(pointer.x - r.left, a, b); k += dt; const d = clamp((want - f.x) * 5, -150, 150); f.x += d * dt; f.r = clamp(d / 40, -4, 4); f.draw();
      const e = f.skin.getBoundingClientRect(), dx = clamp((pointer.x - e.left - e.width / 2) / 60, -3, 3), dy = clamp((pointer.y - e.top - 20 * P) / 90, -1, 1); for (const o of g) o.style.transform = `translate(${Math.round(C.lens[o.at[0] < 20 ? 0 : 1][0] + dx) * P}px,${Math.round(C.lens[0][1] + dy) * P}px)`;
      if (bubble) follow(bubble, f.x); }
  }
  async function sit(t, s) { // drops in, sits on the edge, leaves over the back
    const w = wall(s.box); w.w.classList.add('over'); const f = now = figure(w.w, 'think').show('think'); f.home = { s, w }; f.x = s.x; f.flip = s.x > s.r.width / 2 ? 1 : -1; const seat = 38 * P;
    await t.over(.42, k => { f.y = seat - (1 - k * k) * 420; }); thump(s.box, 7); await t.over(.34, k => { f.sy = 1 - .16 * wave(k); f.sx = 1 + .1 * wave(k); });
    await t.rest(900); const ms = say(w.w, line(words('think')), f); await t.over(ms / 1000, k => { f.sy = 1 + .008 * Math.sin(k * ms / 300); }); hush(w.w); await t.rest(700);
    await t.over(.5, k => { f.r = -f.flip * 9 * k * k; }); w.w.classList.remove('over'); f.to(w.clip); await t.over(.4, k => { f.r = -f.flip * (9 + 60 * k); f.y = seat + k * k * 150 * P; }); thump(s.box, 4);
  }
  function gap() { // where along the bottom of the window he covers the least
    const { text, art } = around(), all = [...text, ...art.map(a => a.r)], from = wide.matches ? $('rail').getBoundingClientRect().right + 90 : 70, at = [];
    for (let x = from; x < innerWidth - 90; x += 24) { const me = { left: x - 62, right: x + 62, top: innerHeight - 150, bottom: innerHeight }; at.push({ x, cost: all.reduce((n, r) => n + cross(me, r), 0) + Math.abs(x - innerWidth / 2) }); }
    return at.sort((a, b) => a.cost - b.cost)[0];
  }
  async function rise(t, who, text) { // from the bottom of the window
    const g = gap(); low.style.left = g ? g.x + 'px' : '';
    const f = now = figure(low, who).show(who === 'me' ? 'stand' : who), full = who === 'me' ? 66 : who === 'think' ? 98 : who === 'awake' ? 104 : REACH[who] + 14, y = v => (f.ay - v) * P; f.x = 0; f.y = y(0); if (who === 'awake') { f.x = -28 * P; f.mate = figure(low, who).show('wall'); f.mate.dx = 50 * P; f.mate.dy = 0; } // he leans on the wall he corrected
    await t.over(.34, k => { f.y = y(full * back(k)); }); const ms = say(low, text || line(words(who)), f); await t.over(ms / 1000 + .5, k => { f.r = 2 * Math.sin(k * 12) * (1 - k); }); hush(low); await t.over(.2, k => { f.y = y(full * (1 - k * k)); });
  }

  /* being caught */
  function tapped(f) {
    if (f.gone) return; f.gone = true; const who = f.who, first = !caught.has(who); caught.add(who); store.set('me-caught', [...caught].join()); faces(who);
    const host = f.el.closest('.wall') || f.el.parentNode, bag = who === 'school' && facts.list.length ? any(facts.list) : null;
    if (holding) { const a = holding; hush(hang); return play(async t => { say(hang, line(L.ouch), f); await t.over(.5, k => { f.r = 9 * Math.sin(k * 19) * (1 - k); }); hush(hang); f.r = 0; await away(t, f); if (first && caught.size === NAMES.length) await party(t); }, true); }
    play(async t => {
      const y0 = f.y, ms = say(host, bag ? 'Fine. Take this one.' : line(L.ouch), f, bag); await t.over(.3, k => { f.sy = 1 - .22 * wave(k); f.sx = 1 + .16 * wave(k); f.y = y0 - 9 * P * wave(k); }); await t.rest(bag ? 5200 : ms * .7); hush(host);
      if (who === 'me' && f.home && f.name.startsWith('peek')) await flee(t, f, f.home.s); else if (f.home && who === 'think') { host.classList.remove('over'); f.to(f.home.w.clip); await t.over(.4, k => { f.r = -f.flip * 70 * k; f.y = y0 + k * k * 150 * P; }); } else await t.over(.18, k => { f.y = y0 + k * k * 110 * P; });
      if (first && caught.size === NAMES.length) await party(t);
    }, true);

  }
  async function party(t) {
    clean(); low.style.left = ''; const gap = Math.min(64 * P, innerWidth / (NAMES.length + .4)), all = NAMES.map((n, i) => { const f = figure(low, n).show(n === 'me' ? 'stand' : n); f.x = (i - (NAMES.length - 1) / 2) * gap; f.y = 130 * P; return f; }); now = all[4]; let s = 0, told = false;
    while (s < 5.2) { s += await t.tick(); all.forEach((f, i) => { const k = clamp((s - i * .09) * 3, 0, 1), e = clamp((s - 4.6) * 2.6, 0, 1); f.y = (f.ay - 62 * back(k) * (1 - e)) * P - Math.abs(Math.sin(s * 6 + i * .7)) * 9 * P * (k === 1); f.draw(); }); if (!told && s > 1) { told = true; say(low, L.party, all[4]); } if (s > 4.5) hush(low); }
  }

  /* the row of faces in the footer */
  function faces(fresh) {
    const box = $('caught'); if (!box) return; const n = caught.size;
    if (!box.children.length) {
      const row = make('faces'), p = make('tally', 'p'), b = $('hide'); b.hidden = false;
      for (const who of NAMES) { const f = make('face', 'button'), [x, y, w] = C[who === 'me' ? 'stand' : who], c = C.faces[who]; f.type = 'button'; f.dataset.who = who; const i = make(''); i.style.cssText = `background:url(${SHEET}) ${15 - x - c[0]}px ${14 - y - c[1]}px/${C.size[0]}px auto;image-rendering:pixelated`; f.append(i); f.addEventListener('click', () => { if (caught.has(who) && !hidden) play(t => rise(t, who)); }); row.append(f); }
      b.addEventListener('click', () => { hidden = !hidden; store.set('me-off', hidden ? '1' : '0'); ++run; clean(); holding = null; faces(); if (!hidden) play(t => rise(t, 'me', 'I’m back.')); }); box.append(row, p);
    }
    box.querySelectorAll('.face').forEach(f => { const on = caught.has(f.dataset.who); f.classList.toggle('on', on); f.disabled = !on; f.setAttribute('aria-label', on ? 'Call this one back' : 'Not caught yet'); if (f.dataset.who === fresh) thump(f, -8); });
    box.querySelector('.tally').textContent = n === NAMES.length ? 'You caught all eight of me.' : n ? `${n} of 8 of me caught.` : 'Eight of me live here. Catch me.';
    $('hide').textContent = hidden ? 'Show me' : 'Hide me';
  }

  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.hand = e.pointerType === 'mouse' ? 'mouse' : 'thumb'; }, { passive: true });
  addEventListener('pointerdown', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.hand = e.pointerType === 'mouse' ? 'mouse' : 'thumb'; }, { passive: true });

  window.Me = {
    know: f => { facts = f; }, travel,
    start(tab) { $('rail').append(hang); document.body.append(air, low); faces(); if (hidden || calm.matches) return; const go = () => { const a = tab(); a && !document.body.classList.contains('searching') ? travel(null, a) : later(1400); }; const i = new Image(); i.onload = go; i.src = SHEET; },
    search(n) { if (hidden || calm.matches) return; ++run; clean(); holding = null; if (n === 0) play(async t => { await t.rest(500); await rise(t, 'clean', line(L.nothing)); }); else later(n === null ? 2500 : 6000); },
    box() { if (!now || !now.el.isConnected || now.gone) return []; const b = now.skin.getBoundingClientRect(); return [{ i: -1, x: b.left + scrollX + b.width * .2, y: b.top + scrollY, w: b.width * .6, h: b.height }]; },
    ouch() { if (now && !now.gone) { const keep = L.ouch; L.ouch = L.ball; tapped(now); L.ouch = keep; } },
    play: who => play(t => act(t, who) || rise(t, who)), party: () => play(party),
  };
})();
