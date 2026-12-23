// Puts a toy in a box on the page and keeps it running while it is on screen.
(function () {
  const { W, H, make } = Toys, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const live = [];

  function build(p) {
    const box = document.createElement(p.url ? 'a' : 'div'), canvas = document.createElement('canvas');
    box.className = p.url ? 'art' : 'art soon';
    if (p.url) { box.href = p.url; box.setAttribute('aria-label', `Open ${p.title}`); }
    canvas.setAttribute('aria-hidden', 'true');
    box.append(canvas);

    const ctx = canvas.getContext('2d'), toy = make[p.art](p.title);
    const ptr = { x: 0, y: 0, in: false, vx: 0, vy: 0 };
    const o = { box, toy, seen: false, t: 0 };
    let px = 0, py = 0;

    o.frame = dt => {
      const w = canvas.clientWidth, s = Math.min(2, devicePixelRatio || 1) * w / W;
      if (!w) return;
      const cw = Math.round(W * s), ch = Math.round(H * s);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      if (dt) { const k = 0.4; ptr.vx += ((ptr.x - px) / dt - ptr.vx) * k; ptr.vy += ((ptr.y - py) / dt - ptr.vy) * k; px = ptr.x; py = ptr.y; }
      o.t += dt;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
      ctx.setTransform(cw / W, 0, 0, ch / H, 0, 0); ctx.fillStyle = ctx.strokeStyle = '#000';
      toy.draw(ctx, o.t, dt, ptr);
    };
    const local = (x, y) => { const b = canvas.getBoundingClientRect(); return [(x - b.left) * W / b.width, (y - b.top) * H / b.height]; };
    box.addEventListener('pointermove', e => {
      [ptr.x, ptr.y] = local(e.clientX, e.clientY);
      if (!ptr.in) { px = ptr.x; py = ptr.y; ptr.vx = ptr.vy = 0; ptr.in = true; }
    });
    const leave = () => { ptr.in = false; ptr.vx = ptr.vy = 0; };
    box.addEventListener('pointerleave', leave); box.addEventListener('pointercancel', leave);
    if (!p.url) box.addEventListener('click', e => toy.poke(...local(e.clientX, e.clientY)));
    if (p.url) box.addEventListener('focus', () => { if (!calm.matches) toy.poke(W / 2, H / 2); });
    o.hit = (x, y) => toy.poke(...local(x - scrollX, y - scrollY));
    o.awake = () => o.seen && (!calm.matches || ptr.in);
    if (calm.matches) o.t = toy.still === undefined ? 0.01 : toy.still;
    return o;
  }

  const watch = new IntersectionObserver(es => es.forEach(e => { const o = live.find(o => o.box === e.target); if (o) o.seen = e.isIntersecting; }), { rootMargin: '80px' });
  function add(p) { const o = build(p); live.push(o); return o; }
  function start() { live.forEach(o => { o.frame(0); watch.observe(o.box); }); }
  function clear() { watch.disconnect(); live.length = 0; }

  let before = performance.now();
  requestAnimationFrame(function loop(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - before) / 1000)); before = now;
    for (const o of live) if (o.awake()) o.frame(dt);
    requestAnimationFrame(loop);
  });
  addEventListener('resize', () => live.forEach(o => o.frame(0)));

  const faces = ['600 20px ui', '700 20px ui', ...['anton', 'kalam', 'aurore', 'modak', 'shrikhand', 'dela', 'bowlby'].map(f => `20px ${f}`)];
  const ready = Promise.all(faces.map(f => document.fonts.load(f).catch(() => {})));
  window.Tiles = { live, add, start, clear, ready };
})();
