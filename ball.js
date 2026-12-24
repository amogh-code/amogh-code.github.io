// The "o" in Amogh is a ball. Throw it: it bounces off the tiles, then finds its way home.
(function () {
  const G = 2300, BOUNCE = 0.72;

  window.Ball = function (el, home, getBoxes, onHit) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let x = 0, y = 0, vx = 0, vy = 0, r = 10, spin = 0, state = 'home', still = 0, trip = null, last = 0, trail = [];

    const spot = () => { const b = home.getBoundingClientRect(); return { x: b.left + scrollX + b.width / 2, y: b.top + scrollY + b.height / 2, r: b.width / 2 }; };
    const paint = () => { el.style.transform = `translate(${x - r}px, ${y - r}px) rotate(${spin}rad)`; };
    const settle = () => { el.classList.add('home'); home.classList.remove('gone'); const h = spot(); x = h.x; y = h.y; r = h.r; spin = vx = vy = 0; state = 'home'; el.style.width = el.style.height = r * 2 + 'px'; paint(); };
    const wake = () => { el.classList.remove('home'); home.classList.add('gone'); if (!last) { last = performance.now(); requestAnimationFrame(step); } };

    function launch(a, b) { vx = a; vy = b; still = 0; state = 'free'; wake(); }
    function goHome() { const h = spot(); trip = { x0: x, y0: y, t: 0, d: Math.min(1.1, 0.45 + Math.hypot(h.x - x, h.y - y) / 1800) }; state = 'trip'; wake(); }

    function collide(b) {
      const cx = Math.max(b.x, Math.min(x, b.x + b.w)), cy = Math.max(b.y, Math.min(y, b.y + b.h));
      let nx = x - cx, ny = y - cy, d = Math.hypot(nx, ny);
      if (d >= r) return false;
      if (d < 1e-6) { // centre got inside: leave by the nearest side
        const s = [[x - b.x, -1, 0], [b.x + b.w - x, 1, 0], [y - b.y, 0, -1], [b.y + b.h - y, 0, 1]].sort((p, q) => p[0] - q[0])[0];
        x += s[1] * (s[0] + r); y += s[2] * (s[0] + r); nx = s[1]; ny = s[2];
      } else { nx /= d; ny /= d; x += nx * (r - d); y += ny * (r - d); }
      const into = vx * nx + vy * ny;
      if (into < 0) {
        const k = into < -90 ? 1 + BOUNCE : 1;
        vx -= k * into * nx; vy -= k * into * ny;
        if (into < -260) onHit(b.i, x - nx * r, y - ny * r);
      }
      return ny < -0.7;
    }

    function step(now) {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (state === 'free') {
        const boxes = getBoxes(), n = 6, h = dt / n, right = document.documentElement.clientWidth, floor = document.body.offsetHeight;
        let down = false;
        for (let i = 0; i < n; i++) {
          vy += G * h; x += vx * h; y += vy * h;
          if (x < r) { x = r; vx = Math.abs(vx) * BOUNCE; }
          if (x > right - r) { x = right - r; vx = -Math.abs(vx) * BOUNCE; }
          if (y > floor - r) { y = floor - r; vy = vy > 90 ? -vy * BOUNCE : 0; down = true; }
          for (const b of boxes) if (collide(b)) down = true;
        }
        if (down) vx *= Math.exp(-dt * 0.7);
        spin += vx * dt / r;
        still = down && Math.hypot(vx, vy) < 45 ? still + dt : 0;
        if (still > 1.8) goHome();
      } else if (state === 'trip') {
        trip.t += dt / trip.d;
        const h = spot(), k = Math.min(1, trip.t), e = k * k * (3 - 2 * k);
        x = trip.x0 + (h.x - trip.x0) * e; y = trip.y0 + (h.y - trip.y0) * e - Math.sin(k * Math.PI) * 90;
        if (k === 1) { settle(); last = 0; return; }
      } else if (state !== 'held') { last = 0; return; }
      paint(); requestAnimationFrame(step);
    }

    el.addEventListener('pointerdown', e => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); state = 'held'; trail = [[e.pageX, e.pageY, e.timeStamp]]; wake();
    });
    el.addEventListener('pointermove', e => {
      if (state !== 'held') return;
      x = e.pageX; y = e.pageY; trail.push([x, y, e.timeStamp]); if (trail.length > 6) trail.shift();
    });
    const drop = e => {
      if (state !== 'held') return;
      const [a, b] = [trail[0], trail[trail.length - 1]], dt = (b[2] - a[2]) / 1000;
      if (trail.length < 3 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 4) return launch((Math.random() < 0.5 ? -1 : 1) * (260 + Math.random() * 420), -760);
      const c = v => Math.max(-2600, Math.min(2600, v));
      launch(c((b[0] - a[0]) / dt), c((b[1] - a[1]) / dt));
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!calm.matches) launch(Math.random() * 1000 - 500, -760); }
    });
    for (const e of ['resize', 'scroll']) addEventListener(e, () => { if (state === 'home') settle(); }, { passive: true });
    settle();
    return { settle: () => { if (state === 'home') settle(); } };
  };
})();
