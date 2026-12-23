// The page that explains the signature. The dot itself comes from ../signature.js, as it would on any project.
(function () {
  const WORLDS = [
    ['tide', 'Tides'],
    ['angles', 'Geometry'],
    ['tabla', 'Drums'],
    ['money', 'Prices'],
    ['bits', 'Computers'],
    ['cell', 'Blood'],
  ];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('worlds').append(...WORLDS.map(([id, about]) => {
    const box = document.createElement('div'), frame = document.createElement('iframe'), line = document.createElement('p'), a = document.createElement('a');
    frame.src = `worlds/${id}.html`; frame.loading = 'lazy'; frame.title = about;
    a.href = frame.src; a.textContent = 'Open it';
    line.append(about, a); box.append(frame, line); return box;
  }));

  // A word that gets hit is knocked away from the dot and swings back.
  for (const word of document.querySelectorAll('h1 span')) {
    let swing = null;
    word.addEventListener('amogh:hit', e => {
      const b = word.getBoundingClientRect(), { x, y, speed } = e.detail, k = Math.min(1, speed / 1600);
      const dx = (b.left + b.width / 2 - x) / b.width, dy = (b.top + b.height / 2 - y) / b.height;
      if (swing) swing.stop();
      swing = Amogh.spring({ from: 1, to: 0, stiffness: 260, damping: 7, onUpdate: v => { word.style.transform = v ? `translate(${dx * v * k * 34}px,${dy * v * k * 60}px) rotate(${dx * dy * v * k * -26}deg)` : ''; } });
    });
  }

  for (const b of document.querySelectorAll('[data-copy]')) b.addEventListener('click', async () => {
    const code = document.getElementById(b.dataset.copy);
    try { await navigator.clipboard.writeText(code.textContent); b.textContent = 'Copied'; }
    catch (e) { getSelection().selectAllChildren(code); b.textContent = 'Selected'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 1600);
  });

  // Three weights on the same spring. Heavier means slower, exactly as it would on a real one.
  const canvas = document.getElementById('weights'), g = canvas.getContext('2d'), W = 480, H = 300;
  const items = [[92, 1, 23], [218, 5, 35], [372, 20, 54]].map(([x, kg, r]) => ({ x, kg, r, y: 0, v: 0, rest: 172 - r * 0.45 }));
  let held = null, hy = 0, off = 0, seen = false, last = 0, scale = 1;
  function size() { const b = canvas.clientWidth, d = Math.min(2, devicePixelRatio || 1); scale = b / W; canvas.width = b * d; canvas.height = H * scale * d; g.setTransform(scale * d, 0, 0, scale * d, 0, 0); draw(); }
  function draw() {
    g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.fillStyle = '#000'; g.fillRect(0, 0, W, 16);
    for (const o of items) {
      const y = o.rest + o.y, top = y - o.r - 9, n = 9; g.lineWidth = 3.5; g.beginPath(); g.moveTo(o.x, 16); g.lineTo(o.x, 24);
      for (let i = 0; i < n * 2; i++) g.lineTo(o.x + (i % 2 ? 11 : -11), 24 + (top - 32) * (i + 0.5) / (n * 2)); g.lineTo(o.x, top - 8); g.lineTo(o.x, top + 4); g.stroke();
      const s = 1 + Math.max(-0.12, Math.min(0.12, o.v / 6000)); g.save(); g.translate(o.x, y); g.scale(1 / s, s); g.beginPath(); g.arc(0, 0, o.r, 0, 7); g.fill(); g.restore();
      g.fillStyle = '#fff'; g.font = `700 ${o.r * 0.62}px ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.kg + ' kg', o.x, y + 1); g.fillStyle = '#000';
    }
  }
  function loop(now) {
    if (!seen) { last = 0; return; }
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016) / 4; last = now;
    for (const o of items) for (let i = 0; i < 4; i++) {
      const k = 900, pull = o === held ? (hy - off - o.rest - o.y) * 1500 - o.v * 60 : 0;
      o.v += (-o.y * k - o.v * (1.6 + o.kg * 0.75) + pull) / o.kg * dt; o.y = Math.max(-60, Math.min(H - o.rest - o.r, o.y + o.v * dt));
      if (o.y >= H - o.rest - o.r && o.v > 0) o.v *= -0.4;
    }
    draw(); requestAnimationFrame(loop);
  }
  const at = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / scale, (e.clientY - b.top) / scale]; };
  const find = (x, y) => items.find(o => Math.hypot(x - o.x, y - o.rest - o.y) < o.r + 14);
  canvas.addEventListener('pointerdown', e => { const [x, y] = at(e); held = find(x, y); if (!held) return; canvas.setPointerCapture(e.pointerId); canvas.classList.add('held'); hy = y; off = y - held.rest - held.y; });
  canvas.addEventListener('pointermove', e => { const [x, y] = at(e); if (held) hy = y; else canvas.classList.toggle('grab', !!find(x, y)); });
  const drop = () => { held = null; canvas.classList.remove('held'); };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('touchstart', e => { const [x, y] = at(e.touches[0]); if (find(x, y)) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('keydown', e => { const o = items[e.key - 1]; if (o) o.v += 700 / Math.sqrt(o.kg); });
  new IntersectionObserver(e => {
    const now = e[e.length - 1].isIntersecting;
    if (now && !seen) { seen = true; if (!calm) for (const o of items) o.y = 46; requestAnimationFrame(loop); }
    seen = now;
  }, { threshold: 0.4 }).observe(canvas);
  addEventListener('resize', size); document.fonts.ready.then(size); size();
})();
