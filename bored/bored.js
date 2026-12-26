// The swipe deck: real drag, fling and spring back. What to show is decided in pick.js.
(function () {
  const $ = id => document.getElementById(id), deck = $('deck'), calm = matchMedia('(prefers-reduced-motion: reduce)'), body = document.body, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  let list = [], said = [], shown = [], top = null, under = {}, back = null, hand = 'ontouchstart' in window;

  /* one card: each line of it is one of the drawings from the front page */
  function card(c) {
    const el = make('div', '', 'card'); if (!c) { el.classList.add('last'); return { el, c, toys: [] }; }
    const toys = c.lines.map(l => Tiles.add({ title: l, art: c.art })); toys.forEach(o => { o.t = o.toy.still || 0; }); // some drawings build themselves up, and a card has to be readable at once
    el.append(...toys.map(o => o.box), make('b', 'Yes', 'stamp y'), make('b', 'No', 'stamp n')); el.setAttribute('role', 'img'); el.setAttribute('aria-label', c.say);
    return { el, c, toys, x: 0, y: 0, vx: 0, vy: 0, side: 1 };
  }
  const bin = k => { if (!k) return; k.toys.forEach(Tiles.drop); k.el.remove(); };
  const pose = k => `translate(${k.x}px,${k.y}px) rotate(${k.side * k.x / 19}deg)`;
  function paint(k) {
    k.el.style.transform = pose(k); const w = deck.offsetWidth, pull = clamp(k.x / (w * .28), -1, 1), [y, n] = k.el.querySelectorAll('.stamp'); y.style.opacity = Math.max(0, pull); n.style.opacity = Math.max(0, -pull);
    // The next card depends on the answer, so the one underneath is the one this side leads to.
    const way = k.x < 0 ? 'no' : 'yes'; for (const s of ['yes', 'no']) { const u = under[s]; if (!u) continue; const off = s !== way; if (u.el.classList.contains('off') !== off) { u.el.classList.toggle('off', off); if (!off) u.toys.forEach(o => o.frame(0)); } u.el.style.transform = `translateY(${9 * (1 - Math.abs(pull))}px) scale(${.965 + .035 * Math.abs(pull)})`; }
  }

  /* the next two, one for each answer, ready before they are needed */
  function deal() {
    for (const s of ['yes', 'no']) { bin(under[s]); const k = under[s] = card(Pick.next(list, [...said, [top.c.id, s === 'yes']])); k.el.classList.add('under'); k.el.setAttribute('aria-hidden', 'true'); if (s === 'no') k.el.classList.add('off'); deck.append(k.el); Tiles.start(k.toys); }
    paint(top);
  }
  function put(k) {
    top = k; k.el.className = 'card top'; k.el.removeAttribute('aria-hidden'); deck.append(k.el); Object.assign(k, { x: 0, y: 0, vx: 0, vy: 0 }); hold(k); paint(k);
    $('says').textContent = k.c.say; $('way').style.setProperty('--k', said.length / Pick.MOST); $('undo').disabled = !back;
  }
  const keep = () => history.replaceState({ said, shown }, '');

  /* under the thumb */
  function hold(k) {
    let from = null, trail = [];
    k.el.onpointerdown = e => { if (k !== top || e.button) return; k.el.setPointerCapture(e.pointerId); const b = deck.getBoundingClientRect(); k.free = 0; from = { x: e.clientX - k.x, y: e.clientY - k.y }; if (Math.abs(k.x) < 2) k.side = e.clientY > b.top + b.height * .6 ? -1 : 1; trail = [[e.timeStamp, e.clientX, e.clientY]]; };
    k.el.onpointermove = e => { if (!from) return; k.x = e.clientX - from.x; k.y = (e.clientY - from.y) * .7; trail.push([e.timeStamp, e.clientX, e.clientY]); trail = trail.filter(p => e.timeStamp - p[0] < 90); paint(k); };
    const drop = e => {
      if (!from) return; from = null; const [t, x, y] = trail[0], dt = Math.max(16, e.timeStamp - t); k.vx = trail.length > 1 ? (e.clientX - x) / dt : 0; k.vy = trail.length > 1 ? (e.clientY - y) / dt : 0; // pixels a millisecond
      const far = Math.abs(k.x) > deck.offsetWidth * .3 && k.vx * k.x > -.05, flick = Math.abs(k.vx) > .45 && Math.abs(k.x) > 18 && k.vx * k.x > 0;
      e.type === 'pointerup' && (far || flick) ? answer(k.x > 0) : home(k);
    };
    k.el.onpointerup = k.el.onpointercancel = drop;
  }
  // Back to the middle on a spring, carrying the speed it was let go with.
  function home(k) {
    if (calm.matches) { k.x = k.y = 0; return paint(k); }
    const run = k.free = Math.random(); let last = performance.now(), vx = k.vx * 1000, vy = k.vy * 1000;
    requestAnimationFrame(function step(now) {
      if (k.free !== run || k !== top) return; let dt = clamp((now - last) / 1000, .001, .032); last = now;
      for (let i = 0; i < 4; i++) { const h = dt / 4; vx += (-320 * k.x - 22 * vx) * h; vy += (-320 * k.y - 22 * vy) * h; k.x += vx * h; k.y += vy * h; }
      if (Math.hypot(k.x, k.y) < .4 && Math.hypot(vx, vy) < 8) k.x = k.y = 0; else requestAnimationFrame(step); paint(k);
    });
  }

  /* yes or no */
  function answer(yes) {
    const k = top; if (!k || body.classList.contains('done')) return; const dir = yes ? 1 : -1, slow = Math.abs(k.x) < 4, next = under[yes ? 'yes' : 'no']; k.free = 0;
    if (slow) k.side = 1; k.x = k.x || dir; if (k.x * dir < 0) k.x = dir; paint(k); const from = pose(k), stamp = k.el.querySelector(yes ? '.y' : '.n'); stamp.style.opacity = 1; k.el.querySelector(yes ? '.n' : '.y').style.opacity = 0;
    k.el.className = 'card gone'; k.el.onpointerdown = null; k.el.setAttribute('aria-hidden', 'true');
    const w = innerWidth / 2 + deck.offsetWidth, speed = Math.max(Math.abs(k.vx), 1.5), ms = clamp((w - Math.abs(k.x)) / speed, 180, 420), y = k.y + clamp(k.vy, -1.2, 1.2) * ms * .7;
    const fly = calm.matches ? k.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }) : k.el.animate([{ transform: from }, { transform: `translate(${dir * w}px,${y + (slow ? 40 : 0)}px) rotate(${k.side * dir * clamp(w / 19, 18, 34)}deg)` }], { duration: slow ? 380 : ms, easing: slow ? 'cubic-bezier(.5,-.15,.8,.6)' : 'linear', fill: 'forwards' });
    fly.finished.catch(() => {}).then(() => bin(k));
    said.push([k.c.id, yes]); back = { yes }; keep(); bin(under[yes ? 'no' : 'yes']); under = {};
    if (!next.c) { top = null; $('way').style.setProperty('--k', 1); $('undo').disabled = true; $('says').textContent = ''; deck.querySelector('.heap')?.remove(); next.el.classList.remove('off'); return setTimeout(() => { bin(next); result(true); }, calm.matches ? 0 : 520); }
    const was = next.el.style.transform; next.el.classList.remove('off'); put(next); next.toys.forEach(o => o.frame(0)); if (!calm.matches) next.el.animate([{ transform: was }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,1.5,.4,1)' });
    // Drawing two more cards takes a moment. Do it while nothing is being touched.
    const mine = next; (window.requestIdleCallback || setTimeout)(() => top === mine && !Object.keys(under).length && deal(), { timeout: 60 });
  }
  function press(yes) { if (!top) return; if (!Object.keys(under).length) deal(); answer(yes); }
  function undo() {
    if (!back || !top || !said.length) return; const yes = back.yes, [id] = said.pop(), c = Pick.CARDS.find(c => c.id === id); back = null; for (const s in under) bin(under[s]); under = {}; bin(top);
    const k = card(c); put(k); Tiles.start(k.toys); deal(); keep(); if (!calm.matches) k.el.animate([{ transform: `translate(${(yes ? 1 : -1) * (innerWidth / 2 + deck.offsetWidth)}px,30px) rotate(${yes ? 24 : -24}deg)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.1,.35,1)' });
    if (document.activeElement === body || $('undo').disabled) $('yes').focus({ preventScroll: true });
  }

  /* the answer */
  function result(fresh) {
    if (fresh) { const s = Pick.suggest(list, said, shown); if (shown.includes(s.p.id)) shown = []; shown.push(s.p.id); keep(); }
    const { p, kind, why } = Pick.suggest(list.filter(p => p.id === shown[shown.length - 1]), said), other = Pick.suggest(list, said, shown);
    Tiles.clear(); top = null; under = {}; body.classList.add('done'); $('title').textContent = 'Try this'; $('how').textContent = '';
    const el = make('article', '', 'answer'), o = Tiles.add(p), row = make('div', '', 'do'), open = make('a', 'Open it'), more = make('button', 'Something else'), again = make('button', 'Start again'); o.box.tabIndex = -1;
    open.href = p.url; open.setAttribute('aria-label', `Open ${p.title}`); more.type = again.type = 'button'; more.hidden = !other; more.onclick = () => { result(true); }; again.onclick = start; row.append(open, more, again);
    el.append(o.box, make('span', kind, 'kind'), make('h2', p.title), make('p', p.line || p.words, 'line'), make('p', why, 'why'), row); deck.replaceChildren(el); Tiles.start();
    $('says').textContent = `${kind}: ${p.title}. ${p.line || p.words} ${why}`; open.focus({ preventScroll: true });
    if (!calm.matches) el.animate([{ transform: 'translateY(40px) rotate(-3deg) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.2,1.5,.4,1)' });
  }

  function start() { said = []; shown = []; keep(); board(); $('title').focus({ preventScroll: true }); }
  function board() {
    Tiles.clear(); body.classList.remove('done'); back = null; under = {}; $('title').textContent = 'I’m bored'; $('how').textContent = hand ? 'Swipe right for yes, left for no.' : 'Swipe, or press the arrow keys.';
    deck.replaceChildren(make('div', '', 'heap')); const c = Pick.next(list, said); if (!c) return result(!shown.length); const k = card(c); put(k); Tiles.start(k.toys); deal();
  }

  $('yes').onclick = () => press(true); $('no').onclick = () => press(false); $('undo').onclick = undo;
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey ? e.key !== 'z' : e.altKey) return; const f = { ArrowRight: () => press(true), ArrowLeft: () => press(false), Backspace: undo, z: undo, u: undo }[e.key]; if (!f || e.repeat || !top) return; e.preventDefault(); f();
  });

  Tiles.ready.then(() => {
    let repos = Data.savedList() || Repos.FALLBACK, schools = Data.savedSchools(), details = Data.savedDetails(); const load = () => { list = [...Repos.tiles(repos, details), ...Repos.schools(schools.open)]; }; load();
    const s = history.state; if (s && Array.isArray(s.said)) { said = s.said.filter(a => Pick.CARDS.some(c => c.id === a[0])); shown = (s.shown || []).filter(id => list.some(p => p.id === id)); }
    board(); body.classList.add('ready');
    // New projects and universities join as soon as they are known. Cards already on the table stay.
    Data.schools().then(x => { schools = x; load(); }); Data.list().then(async x => { repos = x; load(); details = await Data.details(x); load(); }).catch(e => console.warn('Using the saved project list.', e.message));
  });
})();
