(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, laptop = matchMedia('(min-width:821px)');

  // Start: the button's colour floods the screen, then the project opens.
  const enter = (a, x, y) => {
    document.body.style.setProperty('--x', x + 'px'); document.body.style.setProperty('--y', y + 'px');
    document.body.classList.add('leaving'); setTimeout(() => { location.href = a.href; }, calm ? 0 : 380);
  };
  for (const a of $$('a[data-start]')) a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); const b = a.getBoundingClientRect(); enter(a, e.clientX || b.left + b.width / 2, e.clientY || b.top + b.height / 2);
  });
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));
  addEventListener('keydown', e => { if (e.key === 'Enter' && document.activeElement === document.body) $('.hero .go').click(); });
  const warm = () => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = 'play.html'; document.head.append(l); };
  const net = navigator.connection || {};
  if (!document.body.dataset.heavy && !net.saveData) addEventListener('load', () => setTimeout(warm, 1200)); 

  const float = $('.float'), seen = new Set();
  const io = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); float.classList.toggle('show', !seen.size); });
  $$('.hero .go,.end .go').forEach(a => io.observe(a));

  // Steps: point at one on a laptop, swipe on a phone.
  const steps = $$('.steps li'), show = li => steps.forEach(s => { s.classList.toggle('on', s === li); $('button', s).setAttribute('aria-expanded', s === li); });
  steps.forEach((li, i) => {
    const b = $('button', li);
    b.addEventListener('click', () => { if (laptop.matches) show(li); else li.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' }); });
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && laptop.matches) show(li); });
    b.addEventListener('keydown', e => { const n = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (n && steps[i + n]) { e.preventDefault(); $('button', steps[i + n]).focus(); show(steps[i + n]); } });
  });

  // Guess first.
  const g = $('.guess'); if (!g) return;
  const range = $('input', g), out = $('output', g), cells = $$('.dots i', g), mine = $('.mine b', g), truth = +g.dataset.truth, unit = g.dataset.unit || '', done = () => g.classList.contains('done');
  const say = v => (g.dataset.pre || '') + (+v).toLocaleString('en-IN') + unit;
  if (range) {
    const top = +range.max;
    const draw = () => { const v = +range.value; out.textContent = say(v); cells.forEach((c, i) => c.classList.toggle('me', i < Math.round(v / top * cells.length))); if (mine) mine.parentNode.style.setProperty('--v', v / top * 100); };
    range.addEventListener('input', () => { g.classList.add('touched'); draw(); }); draw();
    $('.check', g).addEventListener('click', () => {
      if (!g.classList.contains('touched')) return range.focus();
      g.classList.add('done'); range.disabled = true;
      const n = Math.round(truth / top * cells.length), pace = Math.min(18, 900 / Math.max(1, n));
      cells.slice(0, n).forEach((c, i) => calm ? c.classList.add('yes') : setTimeout(() => c.classList.add('yes'), i * pace));
      const from = +range.value, t0 = performance.now(), tick = t => { const k = calm ? 1 : Math.min(1, (t - t0) / 900), v = from + (truth - from) * (1 - (1 - k) ** 3); out.textContent = say(k < 1 ? Math.round(v) : truth); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  } else $$('.picks button', g).forEach((b, i) => b.addEventListener('click', () => {
    if (done()) return; b.classList.add('mine'); $$('.picks button', g)[truth].classList.add('yes'); g.classList.add('done');
  }));
})();
