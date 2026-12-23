// Shared by the six sample worlds: a sharp canvas, a loop that rests when nobody can see it, and one way to grab things.
// Everything you can see is different in each world and lives in its own page.
(function () {
  const framed = self !== top;
  if (framed) document.documentElement.classList.add('framed');

  // Moves a number like something with mass on a spring. Call step(dt), read x.
  window.Weight = function (x, stiffness = 170, damping = 13) {
    return { x, v: 0, to: x, step(dt) { for (let i = 0; i < 4; i++) { this.v += ((this.to - this.x) * stiffness - this.v * damping) * dt / 4; this.x += this.v * dt / 4; } return this.x; } };
  };

  // toy: { layout(w), draw(w, dt), grab(x, y), move(x, y, w), drop(w), key(name, w) }
  window.World = function (toy) {
    const canvas = document.querySelector('canvas'), g = canvas.getContext('2d');
    const w = { g, W: 0, H: 0, wide: true, framed, held: false, hx: 0, hy: 0, t: 0, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
    let seen = false, last = 0;

    function size() {
      const d = Math.min(2, devicePixelRatio || 1), b = canvas.getBoundingClientRect();
      w.W = b.width; w.H = b.height; w.wide = b.width > b.height * 1.1;
      canvas.width = b.width * d; canvas.height = b.height * d; g.setTransform(d, 0, 0, d, 0, 0);
      toy.layout(w); draw(0.016);
    }
    function draw(dt) { g.clearRect(0, 0, w.W, w.H); g.save(); toy.draw(w, dt); g.restore(); }
    function loop(now) {
      if (!seen) { last = 0; return; }
      const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016); last = now; w.t += dt;
      draw(dt); requestAnimationFrame(loop);
    }
    const at = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };

    canvas.addEventListener('pointerdown', e => {
      const [x, y] = at(e); if (!toy.grab(x, y, w)) return;
      canvas.setPointerCapture(e.pointerId); canvas.classList.add('held'); w.held = true; w.hx = x; w.hy = y; toy.move(x, y, w);
    });
    canvas.addEventListener('pointermove', e => { const [x, y] = at(e); if (w.held) { w.hx = x; w.hy = y; toy.move(x, y, w); } else canvas.classList.toggle('grab', !!toy.grab(x, y, w, true)); });
    const drop = () => { if (!w.held) return; w.held = false; canvas.classList.remove('held'); if (toy.drop) toy.drop(w); };
    canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
    // A finger on the toy moves the toy. A finger anywhere else scrolls the page.
    canvas.addEventListener('touchstart', e => { const [x, y] = at(e.touches[0]); if (toy.grab(x, y, w, true)) e.preventDefault(); }, { passive: false });
    canvas.addEventListener('keydown', e => { if (toy.key && toy.key(e.key, w)) e.preventDefault(); });

    new IntersectionObserver(e => { const now = e[e.length - 1].isIntersecting; if (now && !seen) { seen = true; requestAnimationFrame(loop); } seen = now; }).observe(canvas);
    addEventListener('resize', size);
    document.fonts.ready.then(size); size();
    return w;
  };
})();
