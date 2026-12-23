// The drawings. Each one is a small working toy, black ink on white, drawn in a 480 x 180 box.
// A toy is made with (title) and returns { draw(ctx, t, dt, p), poke(x, y) }.
// p is the pointer: { x, y, in, vx, vy }.
(function () {
  const W = 480, H = 180, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

  const scratch = document.createElement('canvas').getContext('2d');

  // Largest size at which the title fits the box, on one line or two.
  function fit(title, font, maxW = 410, maxH = 118, lead = 0.95) {
    const words = title.split(' ');
    const options = [[title]];
    for (let i = 1; i < words.length; i++) options.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
    let best = null;
    scratch.font = `100px ${font}`;
    for (const lines of options) {
      const m = lines.map(l => scratch.measureText(l));
      const w = Math.max(...m.map(x => x.width));
      const up = Math.max(...m.map(x => x.actualBoundingBoxAscent));
      const down = Math.max(...m.map(x => x.actualBoundingBoxDescent));
      const h = up + down + (lines.length - 1) * 100 * lead;
      const size = 100 * Math.min(maxW / w, maxH / h);
      if (!best || size > best.size) best = { size, lines, up: up / 100, h: h / 100 };
    }
    const { size, lines, up, h } = best;
    const top = (H - h * size) / 2 + up * size;
    return { font: `${size}px ${font}`, size, rows: lines.map((text, i) => ({ text, y: top + i * size * lead })) };
  }

  function print(ctx, f, method = 'fillText') {
    ctx.font = f.font; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    for (const r of f.rows) ctx[method](r.text, W / 2, r.y);
  }

  function stamp(f, scale) {
    const c = document.createElement('canvas');
    c.width = W * scale; c.height = H * scale;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.scale(scale, scale); print(x, f);
    return c;
  }

  // How much ink there is around (x, y), 0 to 1.
  function inkMap(f, cell) {
    const c = stamp(f, 1), d = c.getContext('2d').getImageData(0, 0, W, H).data;
    return (x, y) => {
      let sum = 0, n = 0;
      for (let j = y - cell / 2; j < y + cell / 2; j += 2) for (let i = x - cell / 2; i < x + cell / 2; i += 2) {
        const a = i | 0, b = j | 0; n++;
        if (a >= 0 && b >= 0 && a < W && b < H) sum += d[(b * W + a) * 4 + 3];
      }
      return sum / n / 255;
    };
  }

  // Foley: the word is a plucked string.
  function strings(title) {
    const img = stamp(fit(title, 'anton', 380, 122), 3);
    const N = 240, sw = W / N, u = new Float32Array(N), v = new Float32Array(N);
    let next = 0.3;
    const pluck = (x, a) => { for (let i = 0; i < N; i++) v[i] += a * Math.exp(-(((i * sw - x) / 13) ** 2)); };
    return {
      poke: x => pluck(x, 620),
      draw(ctx, t, dt, p) {
        if (p.in) pluck(p.x, clamp(p.vy, -900, 900) * dt * 6 + clamp(p.vx, -900, 900) * dt * 2.5);
        else if (t > next) { pluck(rnd(90, 390), rnd(260, 420) * (Math.random() < 0.5 ? -1 : 1)); next = t + rnd(1.6, 3); }
        const steps = 8, h = dt / steps;
        for (let s = 0; s < steps; s++) {
          for (let i = 1; i < N - 1; i++) v[i] += ((u[i - 1] + u[i + 1] - 2 * u[i]) * 26000 - u[i] * 60) * h;
          for (let i = 0; i < N; i++) { v[i] *= 1 - 1.5 * h; u[i] = clamp(u[i] + v[i] * h, -50, 50); }
          u[0] = u[N - 1] = 0;
        }
        for (let i = 0; i < N; i++) {
          const k = 1 + Math.abs(u[i]) / 110;
          ctx.drawImage(img, i * sw * 3, 0, sw * 3, H * 3, i * sw, H / 2 - (H / 2) * k + u[i], sw + 0.35, H * k);
        }
      },
    };
  }

  // LiveStage: the word is written, and doodles draw themselves around it.
  const line = (...p) => p;
  const arc = (x, y, r, a = 0, b = TAU, ry = r) =>
    Array.from({ length: 25 }, (_, i) => { const k = a + (b - a) * i / 24; return [x + Math.cos(k) * r, y + Math.sin(k) * ry]; });
  const DOODLES = [
    [line([-10, 14], [-10, -8], [0, -26], [10, -8], [10, 14], [-10, 14]), arc(0, -5, 4), line([-10, 4], [-19, 17], [-10, 14]), line([10, 4], [19, 17], [10, 14]), line([-5, 19], [-3, 28], [0, 20], [3, 28], [5, 19])],
    [line([-24, -22], [-24, 22], [26, 22]), line([-15, 22], [-15, 8], [-7, 8], [-7, 22]), line([-1, 22], [-1, -3], [7, -3], [7, 22]), line([13, 22], [13, -17], [21, -17], [21, 22])],
    [arc(0, -7, 16, 2.2, 7.2), line([-9, 6], [-7, 14], [7, 14], [9, 6]), line([-6, 19], [6, 19]), line([-5, -5], [0, 1], [5, -5]), line([0, -30], [0, -35]), line([23, -16], [28, -19]), line([-23, -16], [-28, -19])],
    [line([-18, -8], [-14, 18], [10, 18], [14, -8], [-18, -8]), arc(16, 2, 8, -1.5, 1.7), line([-9, -15], [-5, -20], [-9, -25], [-5, -30]), line([3, -15], [7, -20], [3, -25], [7, -30])],
    [line([0, -25], [7, -8], [25, -7], [11, 5], [16, 23], [0, 13], [-16, 23], [-11, 5], [-25, -7], [-7, -8], [0, -25])],
    [arc(-13, 5, 10, 1.5, 4.6), arc(-1, -6, 13, 3.3, 5.9), arc(14, 5, 10, 4.5, 7.8), line([-13, 15], [14, 15])],
    [line([-22, -2], [0, -24], [22, -2]), line([-16, -7], [-16, 22], [16, 22], [16, -7]), line([-5, 22], [-5, 6], [5, 6], [5, 22])],
    [line([-28, 8], [-14, -6], [-2, 6], [22, -18]), line([10, -19], [23, -19], [22, -6])],
    [arc(0, 0, 22), arc(0, 2, 12, 0.3, 2.84), line([-8, -9], [-8, -4]), line([8, -9], [8, -4])],
  ];
  function trace(ctx, paths, k) {
    const len = p => p.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
    let left = paths.reduce((s, p) => s + len(p), 0) * k;
    for (const p of paths) {
      if (left <= 0) return;
      ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
      for (let i = 1; i < p.length && left > 0; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], d = Math.hypot(x1 - x0, y1 - y0) || 1e-6, f = Math.min(1, left / d);
        ctx.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); left -= d;
      }
      ctx.stroke();
    }
  }
  function doodles(title) {
    const f = fit(title, 'kalam', 290, 66);
    const spots = [[48, 48], [432, 134], [430, 46], [50, 134], [240, 28], [165, 153], [318, 153]];
    const on = spots.map((s, i) => ({ s, d: i % DOODLES.length, born: 0.5 + i * 0.32, tilt: rnd(-0.16, 0.16) }));
    let turn = 0, next = 4, upcoming = spots.length, start = 0;
    const ink = [];
    const redraw = (o, t) => { o.d = upcoming++ % DOODLES.length; o.born = t; o.tilt = rnd(-0.16, 0.16); };
    let now = 0;
    return {
      still: 6,
      poke: () => { start = now; on.forEach((o, i) => redraw(o, now + i * 0.09)); },
      draw(ctx, t, dt, p) {
        now = t;
        if (t > next) { redraw(on[turn++ % on.length], t); next = t + (p.in ? 0.45 : 1.5); }
        ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 2.6;
        for (const o of on) {
          ctx.save(); ctx.translate(...o.s); ctx.rotate(o.tilt); ctx.scale(0.84, 0.84);
          trace(ctx, DOODLES[o.d], clamp((t - o.born) / 0.75, 0, 1)); ctx.restore();
        }
        const k = clamp((t - start) / 0.9, 0, 1);
        ctx.save(); ctx.beginPath(); ctx.rect(70, 0, 340 * k, H); ctx.clip(); print(ctx, f); ctx.restore();
        if (p.in) ink.push([p.x, p.y, t]);
        while (ink.length && t - ink[0][2] > 0.9) ink.shift();
        for (let i = 1; i < ink.length; i++) {
          ctx.lineWidth = 5 * (1 - (t - ink[i][2]) / 0.9);
          ctx.beginPath(); ctx.moveTo(ink[i - 1][0], ink[i - 1][1]); ctx.lineTo(ink[i][0], ink[i][1]); ctx.stroke();
        }
      },
    };
  }

  // Handwriting: the slant follows the pointer and gets measured.
  function slant(title) {
    const f = fit(title, 'aurore', 290, 92), MID = 192;
    let s = 0.2, vs = 0, tilt = 0;
    return {
      poke: x => { vs += x < W / 2 ? 5 : -5; },
      draw(ctx, t, dt, p) {
        const want = p.in ? (p.x - W / 2) / 330 : 0.16 + 0.22 * Math.sin(t * 0.8);
        vs += ((want - s) * 60 - vs * 7) * dt; s += vs * dt;
        tilt += ((p.in ? (p.y - H / 2) / 1100 : 0) - tilt) * Math.min(1, dt * 6);
        const base = f.rows[f.rows.length - 1].y;
        ctx.lineWidth = 1;
        for (let y = base - 128; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        const a = Math.atan(s), x = 418, R = 66;
        ctx.fillStyle = '#fff'; ctx.fillRect(x - 44, 0, 88, H); ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.moveTo(x - 26, base); ctx.lineTo(x + 26, base); ctx.stroke();
        ctx.save(); ctx.translate(MID, base); ctx.rotate(tilt); ctx.transform(1, 0, -s, 1, 0, 0); ctx.translate(-W / 2, -base);
        ctx.lineWidth = 1.3; print(ctx, f); print(ctx, f, 'strokeText'); ctx.restore();
        ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - R); ctx.stroke(); ctx.setLineDash([]);
        ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + Math.sin(a) * R, base - Math.cos(a) * R); ctx.stroke();
        ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, base, 42, -Math.PI / 2 + Math.min(0, a), -Math.PI / 2 + Math.max(0, a)); ctx.stroke();
        ctx.font = '600 20px ui'; ctx.textAlign = 'center'; ctx.fillText(Math.round(a * 57.3) + '°', x + 3, base + 28);
      },
    };
  }

  // Intelligence: a cloud of dots that only reads as a word from one angle.
  function angle(title) {
    const ink = inkMap(fit(title, 'dela', 424, 110), 2), pts = [];
    for (let y = 2; y < H; y += 2.9) for (let x = 2; x < W; x += 2.9) if (ink(x, y) > 0.5) pts.push([x - W / 2, y - H / 2, rnd(-150, 150)]);
    let a = 0, b = 0, kick = 0;
    return {
      still: 0,
      poke: () => { kick = TAU; },
      draw(ctx, t, dt, p) {
        const wa = p.in ? (p.x - W / 2) / 210 : 1.2 * Math.sin(t * 0.5) ** 9, wb = p.in ? (p.y - H / 2) / 260 : 0.4 * Math.sin(t * 0.5) ** 9;
        const k = Math.min(1, dt * 7); a += (wa - a) * k; b += (wb - b) * k; kick *= Math.exp(-dt * 2.4);
        const ca = Math.cos(a + kick), sa = Math.sin(a + kick), cb = Math.cos(b), sb = Math.sin(b);
        ctx.beginPath();
        for (const [x, y, z] of pts) {
          const X = x * ca + z * sa, Z = z * ca - x * sa, Y = y * cb - Z * sb;
          const r = clamp(1.45 + (Z * cb + y * sb) / 260, 0.7, 2.5);
          ctx.moveTo(W / 2 + X + r, H / 2 + Y); ctx.arc(W / 2 + X, H / 2 + Y, r, 0, TAU);
        }
        ctx.fill();
      },
    };
  }

  // Emotional: letters lean towards a gentle hand and run from a fast one.
  function eyes(title) {
    const f = fit(title, 'modak', 372, 100), L = [], GAP = 5;
    scratch.font = f.font;
    for (const r of f.rows) {
      let x = W / 2 - (scratch.measureText(r.text).width + GAP * (r.text.length - 1)) / 2;
      for (const ch of r.text) {
        const w = scratch.measureText(ch).width;
        if (ch !== ' ') L.push({ ch, x: x + w / 2, y: r.y, w, dx: 0, dy: 0, vx: 0, vy: 0, blink: rnd(1, 5), top: scratch.measureText(ch).actualBoundingBoxAscent });
        x += w + GAP;
      }
    }
    let fear = 0;
    return {
      poke(x, y) { fear = 1; for (const l of L) { const d = l.x - x; l.vx += clamp(9000 / (d || 1), -420, 420); l.vy -= rnd(150, 420); } },
      draw(ctx, t, dt, p) {
        fear = Math.max(fear * Math.exp(-dt * 1.8), p.in ? clamp((Math.hypot(p.vx, p.vy) - 350) / 900, 0, 1) : 0);
        const lx = p.in ? p.x : W / 2 + 260 * Math.sin(t * 0.7), ly = p.in ? p.y : 90 + 50 * Math.sin(t * 1.1);
        for (const l of L) {
          const cx = l.x + l.dx, cy = l.y - f.size * 0.3 + l.dy;
          const ex = p.in ? p.x - cx : 0, ey = p.in ? p.y - cy : 0, d = Math.hypot(ex, ey) + 1, near = Math.exp(-((d / 95) ** 2));
          const pull = p.in ? near * (fear > 0.15 ? -4200 * fear : 620) : 0;
          l.vx += (ex / d * pull - l.dx * 95 - l.vx * 9) * dt;
          l.vy += (ey / d * pull - l.dy * 95 - l.vy * 9) * dt;
          l.dx += l.vx * dt; l.dy += l.vy * dt;
          if (t > l.blink + 0.13) l.blink = t + rnd(1.5, 5);
          ctx.save(); ctx.translate(l.x + l.dx, l.y + l.dy); ctx.rotate(clamp(l.dx / 90, -0.35, 0.35));
          ctx.font = f.font; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(l.ch, 0, 0);
          const r = clamp(l.w * 0.19, 5, f.size * 0.1) * (1 + fear * 0.45), y = -l.top - r * 0.1, shut = t > l.blink;
          for (const side of [-1, 1]) {
            const x = side * r * 1.08;
            ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(x, y, r, shut ? r * 0.15 : r, 0, 0, TAU); ctx.fill(); ctx.stroke();
            if (shut) continue;
            const q = Math.atan2(ly - (l.y + l.dy + y), lx - (l.x + l.dx + x));
            ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x + Math.cos(q) * r * 0.42, y + Math.sin(q) * r * 0.42, r * (0.52 - fear * 0.2), 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
      },
    };
  }

  // Creative: the classic exercise. Here is a circle, how many things can it be?
  const THINGS = [
    c => { dot(c, -6, -4, 2.4); dot(c, 6, -4, 2.4); curve(c, 0, 1, 9, 0.3, 2.84); },
    c => { seg(c, 0, 0, 0, -12); seg(c, 0, 0, 8, 4); for (let i = 0; i < 12; i++) ray(c, i / 12, 15, 17); },
    c => { seg(c, -19, 0, 19, 0); seg(c, 0, -19, 0, 19); curve(c, -25, 0, 17, -0.85, 0.85); curve(c, 25, 0, 17, 2.29, 3.99); },
    c => { curve(c, 0, 0, 5, 0, TAU); for (let i = 0; i < 10; i++) ray(c, i / 10, 5, 19); },
    c => { dot(c, 0, 0, 9); c.fillStyle = '#fff'; dot(c, 3, -3, 3); c.fillStyle = '#000'; },
    c => { for (let i = 0; i < 12; i++) ray(c, i / 12, 23, 28); },
    c => { c.beginPath(); c.ellipse(0, 0, 29, 7, -0.35, -0.55, Math.PI + 0.55); c.stroke(); },
    c => { for (const [x, y] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) dot(c, x, y, 2.4); curve(c, 0, 0, 14, 0, TAU); },
    c => { dot(c, 0, 0, 19); c.strokeStyle = c.fillStyle = '#fff'; curve(c, 0, 0, 14, 0, TAU); curve(c, 0, 0, 10, 0, TAU); dot(c, 0, 0, 5); c.strokeStyle = c.fillStyle = '#000'; dot(c, 0, 0, 1.5); },
    c => { curve(c, 0, 0, 15, 0, TAU); for (let i = 0; i < 8; i++) ray(c, i / 8, 0, 15); },
    c => { c.beginPath(); c.moveTo(-17, -9); c.lineTo(-17, -26); c.lineTo(-6, -18); c.moveTo(17, -9); c.lineTo(17, -26); c.lineTo(6, -18); c.stroke(); dot(c, -6, -3, 2); dot(c, 6, -3, 2); dot(c, 0, 3, 2); seg(c, -24, 2, -10, 4); seg(c, 24, 2, 10, 4); },
    c => { c.beginPath(); c.ellipse(0, 0, 8, 19, 0, 0, TAU); c.stroke(); seg(c, -19, 0, 19, 0); curve(c, 0, -26, 20, 0.75, 2.39); curve(c, 0, 26, 20, 3.89, 5.53); },
    c => { seg(c, 0, -19, 3, -27); c.beginPath(); c.ellipse(9, -26, 6, 3, -0.4, 0, TAU); c.fill(); },
    c => { dot(c, 0, 0, 4); dot(c, -7, -6, 2); dot(c, -1, -9, 2); dot(c, 6, -6, 2); },
  ];
  const seg = (c, a, b, x, y) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); };
  const ray = (c, k, a, b) => seg(c, Math.cos(k * TAU) * a, Math.sin(k * TAU) * a, Math.cos(k * TAU) * b, Math.sin(k * TAU) * b);
  const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const curve = (c, x, y, r, a, b) => { c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
  function circles(title) {
    const f = fit(title, 'shrikhand', 330, 52), C = [];
    for (const y of [34, 148]) for (let i = 0; i < 7; i++) C.push({ x: 48 + i * 64, y, k: C.length % 3 === 1 ? -1 : C.length % THINGS.length, born: -1 });
    let next = 1, deal = 5, now = 0;
    const change = (c, t) => { c.k = c.k >= 0 && Math.random() < 0.25 ? -1 : deal++ % THINGS.length; c.born = t; };
    return {
      poke: () => C.forEach((c, i) => { change(c, now + (i % 7) * 0.04); }),
      draw(ctx, t, dt, p) {
        now = t;
        if (t > next) { change(C[(Math.random() * C.length) | 0], t); next = t + 0.8; }
        ctx.lineCap = 'round'; print(ctx, f);
        for (const c of C) {
          const over = p.in && Math.hypot(p.x - c.x, p.y - c.y) < 26;
          if (over && !c.over) change(c, t);
          c.over = over;
          const q = clamp((t - c.born) / 0.35, 0, 1), s = 1 + Math.sin(q * Math.PI) * 0.28;
          ctx.save(); ctx.translate(c.x, c.y); ctx.scale(s * 0.88, s * 0.88); ctx.lineWidth = 2.4;
          curve(ctx, 0, 0, 19, 0, TAU);
          if (c.k >= 0) { ctx.lineWidth = 2; THINGS[c.k](ctx); }
          ctx.restore();
        }
      },
    };
  }

  // Bangalore: autorickshaws, potholes, and a horn that works.
  function rickshaw(c, honk) {
    c.fillStyle = '#fff'; c.beginPath(); // body: tub at the back, scooter nose at the front
    c.moveTo(-28, -6); c.lineTo(-29, -21); c.lineTo(-7, -21); c.lineTo(-4, -9); c.lineTo(9, -9); c.lineTo(12, -21);
    c.quadraticCurveTo(24, -20, 26, -6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#000'; c.beginPath(); // canvas hood
    c.moveTo(-30, -21); c.quadraticCurveTo(-33, -42, -16, -42); c.lineTo(4, -42); c.quadraticCurveTo(9, -42, 10, -37); c.lineTo(-17, -36); c.lineTo(-19, -21); c.fill();
    seg(c, 8, -40, 14, -21); // windscreen
    dot(c, 2, -29, 3.6); seg(c, 1, -25, -1, -14); seg(c, 1, -22, 11, -20); // driver
    for (const [x, r] of [[-18, 6.5], [18, 6.5]]) { dot(c, x, -4, r); c.fillStyle = '#fff'; dot(c, x, -4, 2.4); c.fillStyle = '#000'; }
    dot(c, 25, -15, 2);
    if (honk > 0) for (const q of [-0.5, 0, 0.5]) seg(c, 31 + Math.cos(q) * 4, -15 + Math.sin(q) * 8, 31 + Math.cos(q) * (6 + honk * 12), -15 + Math.sin(q) * (12 + honk * 16));
  }
  function traffic(title) {
    const f = fit(title, 'bowlby', 400, 66), shift = -30, ROAD = 156, holes = [118, 352];
    const cars = [0, 1, 2, 3, 4].map(i => ({ x: i * 112 - 30, v: 0, y: 0, vy: 0, honk: 0, want: rnd(26, 60), next: rnd(1, 3) }));
    const honkAll = () => cars.forEach(c => { c.honk = 1; c.vy = -rnd(60, 130); });
    return {
      still: 0,
      poke: honkAll,
      draw(ctx, t, dt, p) {
        ctx.save(); ctx.translate(0, shift); print(ctx, f); ctx.restore();
        ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-5, ROAD);
        for (const h of holes) { ctx.lineTo(h - 13, ROAD); ctx.quadraticCurveTo(h, ROAD + 15, h + 13, ROAD); }
        ctx.lineTo(W + 5, ROAD); ctx.stroke();
        for (const c of cars) {
          if (t > c.next) { c.want = Math.random() < 0.3 ? 0 : rnd(20, 75); c.next = t + rnd(0.6, 2.2); }
          const gap = Math.min(...cars.filter(o => o !== c).map(o => ((o.x - c.x) % 580 + 580) % 580));
          const near = p.in && Math.abs(p.x - c.x) < 34 && p.y > 90;
          if (near && c.honk < 0.1) { c.honk = 1; c.vy = -90; }
          const goal = gap < 66 ? 0 : p.in ? c.want * 1.7 + 20 : c.want;
          c.v += (goal - c.v) * Math.min(1, dt * (gap < 66 ? 14 : 3));
          c.x += c.v * dt; if (c.x > W + 45) c.x -= 580;
          const dip = holes.reduce((s, h) => s + 8 * (Math.exp(-(((c.x - 17 - h) / 9) ** 2)) + Math.exp(-(((c.x + 19 - h) / 9) ** 2))), 0);
          c.vy += ((dip - c.y) * 420 - c.vy * 13) * dt; c.y += c.vy * dt; c.honk *= Math.exp(-dt * 3.2);
          ctx.save(); ctx.translate(c.x, ROAD - 4 + c.y); ctx.rotate(clamp(c.vy / 900, -0.12, 0.12)); rickshaw(ctx, c.honk > 0.08 ? c.honk : 0); ctx.restore();
        }
      },
    };
  }

  // Negotiation: two sides pull on the same word.
  function tug(title) {
    const f = fit(title, 'anton', 330, 96), img = stamp(f, 3);
    scratch.font = f.font;
    const w = Math.max(...f.rows.map(r => scratch.measureText(r.text).width)) + 4, L = (W - w) / 2, N = 150;
    let d = 0.5, v = 0;
    return {
      poke: x => { v += x < W / 2 ? -3.2 : 3.2; },
      draw(ctx, t, dt, p) {
        const want = p.in ? clamp(1 - p.x / W, 0.2, 0.8) : 0.5 + 0.17 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1);
        v += ((want - d) * 90 - v * 8) * dt; d = clamp(d + v * dt, 0.14, 0.86);
        const g = Math.log(d) / Math.log(0.5), at = u => u ** g, sw = w / N;
        for (let i = 0; i < N; i++) {
          const a = at(i / N), b = at((i + 1) / N), k = clamp(((b - a) * N) ** -0.35, 0.72, 1.4);
          ctx.drawImage(img, (L + i * sw) * 3, 0, sw * 3, H * 3, L + a * w, H / 2 - (H / 2) * k, (b - a) * w + 0.4, H * k);
        }
        const x = L + d * w; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (const s of [-1, 1]) {
          const e = s < 0 ? L - 8 : L + w + 8, far = s < 0 ? -4 : W + 4, pull = (s < 0 ? 1 - d : d) * 9;
          for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(e, H / 2 + (k ? 4 : -4)); ctx.lineTo(far, H / 2 + (k ? 4 : -4)); ctx.stroke(); }
          for (let q = e + s * (6 + pull); Math.abs(q - e) < Math.abs(far - e); q += s * 11) seg(ctx, q, H / 2 - 4, q + 5, H / 2 + 4);
        }
        ctx.beginPath(); ctx.moveTo(x, 146); ctx.lineTo(x - 9, 161); ctx.lineTo(x + 9, 161); ctx.fill();
        seg(ctx, L, 161, L + w, 161);
      },
    };
  }

  // Habit: the word is laid brick by brick.
  function bricks(title) {
    const bw = 10, bh = 5, ink = inkMap(fit(title, 'dela', 424, 116), 5), B = [];
    for (let r = 0, y = H - 4; y > 0; y -= bh, r++) for (let x = (r % 2) * bw / 2; x < W; x += bw) {
      // each brick is cut to where the letter is
      let a = -1, b = -1;
      for (let q = 0; q < bw; q += 2) if (ink(x + q + 1, y) > 0.5) { if (a < 0) a = q; b = q + 2; }
      if (a >= 0) B.push({ x: x + a, y, w: b - a, at: 0, off: 0, v: 0 });
    }
    B.forEach((b, i) => { b.at = (i / B.length) * 2.4 + rnd(0.12); });
    let now = 0;
    const knock = b => { b.at = now + rnd(0.7, 1.7); b.gone = now; b.vx = rnd(-60, 60); };
    return {
      still: 5,
      poke: (x, y) => B.forEach(b => { if (Math.hypot(b.x - x, b.y - y) < 80) knock(b); }),
      draw(ctx, t, dt, p) {
        now = t;
        if (Math.random() < dt * 1.5) knock(B[(Math.random() * B.length) | 0]);
        for (const b of B) {
          if (p.in && t > b.at + 0.4 && Math.hypot(b.x + b.w / 2 - p.x, b.y - p.y) < 20) knock(b);
          let dx = 0, dy = 0;
          if (t < b.at) { if (b.gone === undefined) continue; const q = t - b.gone; dx = b.vx * q; dy = 480 * q * q - 50 * q; if (b.y + dy > H + 10) continue; }
          else { const q = clamp((t - b.at) / 0.28, 0, 1); dy = -(1 - q) * (1 - q) * 70; }
          ctx.fillRect(b.x + dx + 0.5, b.y + dy - bh / 2 + 0.5, b.w - 1, bh - 1);
        }
      },
    };
  }

  // Thought: a knot that combs out into a straight line.
  function tangle(title) {
    const f = fit(title, 'kalam', 330, 92), N = 700, low = Math.min(162, f.rows[f.rows.length - 1].y + 24);
    const m = new Float32Array(N).fill(1); let mood = 1, seed = rnd(9);
    return {
      still: 3,
      poke: () => { m.fill(1); seed = rnd(9); mood = 1; },
      draw(ctx, t, dt, p) {
        print(ctx, f);
        mood = p.in ? 0 : (t % 9 < 3.2 ? 1 : 0);
        ctx.lineWidth = 2.2; ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const s = i / N, front = p.in ? 1 : clamp((t % 9 - 3.2) * 1.4 - s, 0, 1);
          m[i] += ((mood ? 1 : front > 0 ? 0 : m[i]) - m[i]) * Math.min(1, dt * (mood ? 2.4 : 3.2));
          const a = s * 46 + seed + t * 0.12;
          const kx = W / 2 + 150 * Math.sin(a * 0.73) + 38 * Math.sin(a * 2.9), ky = H / 2 + 46 * Math.sin(a * 1.31 + 1) + 20 * Math.sin(a * 3.7);
          const x = 62 + 356 * s, y = low + (p.in ? 7 * Math.exp(-(((x - p.x) / 30) ** 2)) * Math.sin(t * 14) : 0);
          const q = m[i]; ctx.lineTo(x + (kx - x) * q, y + (ky - y) * q);
        }
        ctx.stroke();
      },
    };
  }

  // Decision: a ball that tips the word one way or the other.
  function seesaw(title) {
    const f = fit(title, 'bowlby', 340, 62), last = f.rows[f.rows.length - 1].y;
    let a = 0, va = 0, u = 60, vu = 0, y = -40, vy = 0, off = false;
    const drop = x => { u = x; vu = 0; y = -120; vy = 0; off = false; };
    return {
      poke: x => drop(clamp(x - W / 2, -170, 170)),
      draw(ctx, t, dt, p) {
        const top = -f.h * f.size - 11, on = !off && y >= 0;
        const want = p.in ? clamp((p.x - W / 2) / 1300, -0.17, 0.17) : on ? clamp(u / 900, -0.17, 0.17) : 0;
        va += ((want - a) * 60 - va * 6) * dt; a += va * dt;
        if (!on) { vy += 900 * dt; y += vy * dt; if (!off && y >= 0) { y = 0; va += u * 0.004; } if (off) { u += vu * dt; if (y > 200) drop(rnd(-130, 130)); } }
        else { y = 0; vu += Math.sin(a) * 620 * dt; vu *= Math.exp(-dt * 0.5); u += vu * dt; if (Math.abs(u) > 186) { off = true; vy = 0; y = 0.01; } }
        ctx.save(); ctx.translate(W / 2, 128); ctx.rotate(a);
        ctx.fillRect(-190, -4, 380, 5);
        ctx.save(); ctx.translate(-W / 2, -8 - last); print(ctx, f); ctx.restore();
        dot(ctx, u, top + y - 8, 9); ctx.fillStyle = '#fff'; dot(ctx, u + 5 * Math.cos(u / 9), top + y - 8 + 5 * Math.sin(u / 9), 2); ctx.fillStyle = '#000';
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(W / 2, 129); ctx.lineTo(W / 2 - 17, 156); ctx.lineTo(W / 2 + 17, 156); ctx.fill();
      },
    };
  }

  // Memory: letters on cards that keep turning over.
  function cards(title) {
    const n = title.length, cw = Math.min(66, 430 / n), ch = Math.min(96, cw * 1.6), left = W / 2 - cw * n / 2;
    const C = [...title].map((l, i) => ({ l, x: left + cw * (i + 0.5), a: 0, to: 0, back: 0 }));
    let next = 1.2, now = 0; const turn = (c, t, hold) => { c.to = 1; c.back = t + hold; };
    return {
      still: 0,
      poke: () => C.forEach((c, i) => turn(c, now, 0.7 + i * 0.12)),
      draw(ctx, t, dt, p) {
        now = t; ctx.textAlign = 'center'; ctx.lineWidth = 2.5;
        if (t > next) { turn(C[(Math.random() * n) | 0], t, rnd(0.9, 1.8)); next = t + rnd(0.5, 1); }
        for (const c of C) {
          if (c.l === ' ') continue;
          if (p.in && Math.abs(p.x - c.x) < cw / 2 && Math.abs(p.y - H / 2) < ch / 2) turn(c, t, 0.9);
          if (c.to && t > c.back) c.to = 0;
          c.a += (c.to - c.a) * Math.min(1, dt * 11);
          const s = Math.cos(c.a * Math.PI), lift = Math.sin(c.a * Math.PI) * 10, w = (cw - 6) * Math.max(0.04, Math.abs(s));
          ctx.save(); ctx.translate(c.x, H / 2 - lift);
          ctx.beginPath(); ctx.roundRect(-w / 2, -ch / 2, w, ch, [Math.min(7, w / 2)]);
          if (s > 0) {
            ctx.stroke(); ctx.scale(Math.abs(s), 1); ctx.font = `${cw * 0.7}px bowlby`; ctx.textBaseline = 'alphabetic'; ctx.fillText(c.l, 0, cw * 0.25);
          } else {
            ctx.fill(); ctx.stroke(); ctx.scale(Math.abs(s), 1); ctx.fillStyle = '#fff';
            for (let y = -ch / 2 + 11; y < ch / 2 - 6; y += 9) for (let x = -cw / 2 + 11; x < cw / 2 - 7; x += 9) dot(ctx, x, y, 1.5);
            ctx.fillStyle = '#000';
          }
          ctx.restore();
        }
      },
    };
  }

  // The four below are for any new repo, together with bricks, tug, cards and seesaw.

  function dots(title) {
    const cell = 6, ink = inkMap(fit(title, 'dela', 420, 124), cell), G = [];
    for (let y = 3; y < H; y += cell) for (let x = 3; x < W; x += cell) G.push([x, y, ink(x, y)]);
    let hit = null;
    return {
      poke: (x, y) => { hit = { x, y, r: 0 }; },
      draw(ctx, t, dt, p) {
        if (hit && (hit.r += dt * 420) > 620) hit = null;
        const px = p.in ? p.x : 240 + 270 * Math.cos(t * 0.6), py = p.in ? p.y : 90 + 60 * Math.sin(t * 0.9);
        ctx.beginPath();
        for (const [x, y, k] of G) {
          let near = Math.exp(-(((x - px) ** 2 + (y - py) ** 2) / 2600));
          if (hit) near = Math.max(near, Math.exp(-(((Math.hypot(x - hit.x, y - hit.y) - hit.r) / 26) ** 2)));
          const r = k > 0.35 ? 2.95 - near * 0.95 : 0.45 + near * 1.75;
          ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
        }
        ctx.fill();
      },
    };
  }

  function echo(title) {
    const f = fit(title, 'bowlby', 340, 84);
    let x = 5, y = 3, boost = 0;
    return {
      poke: () => { boost = 1; },
      draw(ctx, t, dt, p) {
        const wx = p.in ? (p.x - W / 2) / 34 : 5 * Math.cos(t * 0.8), wy = p.in ? (p.y - H / 2) / 22 : 3.6 * Math.sin(t * 0.8);
        const k = Math.min(1, dt * 6); x += (wx - x) * k; y += (wy - y) * k; boost *= Math.exp(-dt * 3);
        ctx.lineWidth = 2; ctx.lineJoin = 'round';
        for (let i = 11; i >= 0; i--) {
          const s = i * 1.15 * (1 + boost * 2);
          ctx.save(); ctx.translate(x * s, y * s); ctx.fillStyle = i ? '#fff' : '#000'; ctx.strokeStyle = i ? '#000' : '#fff'; ctx.lineWidth = i ? 2 : 7;
          print(ctx, f, 'strokeText'); print(ctx, f); ctx.restore();
        }
      },
    };
  }

  function needles(title) {
    const cell = 7.5, ink = inkMap(fit(title, 'dela', 420, 128), cell), G = [];
    for (let y = 3.75; y < H; y += cell) for (let x = 6; x < W; x += cell) G.push({ x, y, k: ink(x, y), a: 0, v: 0 });
    return {
      poke: () => G.forEach(g => { g.v += rnd(-30, 30); }),
      draw(ctx, t, dt, p) {
        const px = p.in ? p.x : 240 + 300 * Math.cos(t * 0.5), py = p.in ? p.y : 90 + 150 * Math.sin(t * 0.5);
        ctx.lineCap = 'round';
        for (const heavy of [false, true]) {
          ctx.lineWidth = heavy ? 4.6 : 1; ctx.beginPath();
          for (const g of G) {
            if ((g.k > 0.42) !== heavy) continue;
            const to = Math.atan2(g.y - py, g.x - px), d = Math.atan2(Math.sin(2 * (to - g.a)), Math.cos(2 * (to - g.a))) / 2;
            g.v += (d * 70 - g.v * 7) * dt; g.a += g.v * dt;
            const l = heavy ? 2.1 : 2.6, c = Math.cos(g.a) * l, s = Math.sin(g.a) * l;
            ctx.moveTo(g.x - c, g.y - s); ctx.lineTo(g.x + c, g.y + s);
          }
          ctx.stroke();
        }
      },
    };
  }

  function slices(title) {
    const img = stamp(fit(title, 'anton', 400, 134), 3), N = 18, h = H / N, o = new Float32Array(N), v = new Float32Array(N);
    return {
      poke: (x, y) => { for (let i = 0; i < N; i++) v[i] += (i % 2 ? 1 : -1) * 900 * Math.exp(-(((i * h - y) / 50) ** 2)); },
      draw(ctx, t, dt, p) {
        for (let i = 0; i < N; i++) {
          const y = i * h + h / 2;
          const want = p.in ? (p.x - W / 2) * 0.55 * Math.exp(-(((y - p.y) / 24) ** 2)) : 9 * Math.sin(t * 1.3 + i * 0.42) * Math.sin(t * 0.5) ** 2;
          v[i] += ((want - o[i]) * 130 - v[i] * 11) * dt; o[i] += v[i] * dt;
          ctx.drawImage(img, 0, i * h * 3, W * 3, h * 3, o[i], i * h, W, h + 0.3);
        }
      },
    };
  }

  // The Ask: a field of questions. Come close and they stand up straight and become answers.
  function questions(title) {
    const f = fit(title, 'bowlby', 330, 96), Q = [];
    scratch.font = f.font; const half = Math.max(...f.rows.map(r => scratch.measureText(r.text).width)) / 2 + 13, tall = f.size * 0.36 * f.rows.length + 15;
    for (let y = 22, r = 0; y < H; y += 34, r++) for (let x = 14 + (r % 2) * 17; x < W; x += 34) if (Math.abs(x - W / 2) > half || Math.abs(y - H / 2) > tall) Q.push({ x, y, a: rnd(-0.9, 0.9), rest: rnd(-0.9, 0.9), v: 0, up: 0 });
    return {
      poke: (x, y) => Q.forEach(q => { q.up = Math.max(q.up, 1.6 * Math.exp(-Math.hypot(q.x - x, q.y - y) / 90)); q.v += rnd(-9, 9); }),
      draw(ctx, t, dt, p) {
        const px = p.in ? p.x : 240 + 260 * Math.cos(t * 0.45), py = p.in ? p.y : 90 + 80 * Math.sin(t * 0.9);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (const q of Q) {
          const near = Math.hypot(q.x - px, q.y - py) < 62; q.up = clamp(q.up + (near ? 5 : -0.8) * dt, 0, 1.6);
          const sure = q.up > 0.5; q.v += (((sure ? 0 : q.rest) - q.a) * 160 - q.v * 9) * dt; q.a += q.v * dt;
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.font = `700 ${sure ? 32 : 23}px ui`; ctx.fillText(sure ? '!' : '?', 0, 0); ctx.restore();
        }
        ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 20; print(ctx, f, 'strokeText'); print(ctx, f); ctx.strokeStyle = '#000';
      },
    };
  }

  // MIYOG: every S-curve grows out of the one before it, and each climbs higher.
  function curves(title) {
    const f = fit(title, 'dela', 300, 74), N = 7; let far = 0, v = 0, kick = 0;
    const at = (i, u) => { const x0 = -30 + i * 62, h = 34 + i * 13, y0 = 172 - i * 13; return [x0 + u * 150, y0 - h / (1 + Math.exp(-(u - 0.5) * 11))]; };
    return {
      poke: () => { kick = 1; },
      draw(ctx, t, dt, p) {
        const want = p.in ? clamp(p.x / W, 0, 1) * (N + 0.4) : (N + 0.4) * (0.5 - 0.5 * Math.cos(t * 0.5));
        kick *= Math.exp(-dt * 2); v += ((want - far) * 60 - v * 10) * dt; far += v * dt;
        ctx.lineCap = ctx.lineJoin = 'round';
        for (let i = 0; i < N; i++) {
          const grown = clamp(far - i, 0, 1); ctx.lineWidth = 2; ctx.globalAlpha = 0.18; ctx.beginPath(); for (let u = 0; u <= 1.001; u += 0.04) ctx.lineTo(...at(i, u)); ctx.stroke(); ctx.globalAlpha = 1;
          if (!grown) continue;
          ctx.lineWidth = 5; ctx.beginPath(); for (let u = 0; u <= grown + 0.001; u += 0.02) { const [x, y] = at(i, u); ctx.lineTo(x, y + kick * 7 * Math.sin(u * 14 + t * 22)); } ctx.stroke();
          if (grown < 1) { const [x, y] = at(i, grown); ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); }
        }
        ctx.save(); ctx.translate(-68, -42); ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 18; print(ctx, f, 'strokeText'); print(ctx, f); ctx.restore();
      },
    };
  }

  window.Toys = { W, H, make: { strings, doodles, slant, angle, eyes, circles, traffic, tug, bricks, tangle, seesaw, cards, dots, echo, needles, slices, questions, curves } };
})();
