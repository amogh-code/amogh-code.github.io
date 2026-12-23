// Loads the page with GitHub's answer faked, checks tiles, the new-repo flow and the ball.
// NODE_PATH=$(npm root -g) node test/browser.test.js [folder for screenshots]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = process.argv[2];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const base = { has_pages: true, fork: false, archived: false, private: false, topics: [] };
const repos = [
  { ...base, name: 'foley', description: 'Record any sound', homepage: 'https://amogh-code.github.io/foley/', created_at: '2026-12-23T07:20:00Z' },
  { ...base, name: 'livestage', description: 'Talk, and the board draws it.', homepage: 'https://amogh-code.github.io/livestage/', created_at: '2026-12-23T07:22:00Z' },
  { ...base, name: 'harsh-bday', description: 'Happy birthday', homepage: '', created_at: '2025-10-06T00:00:00Z' }];
const files = {
  foley: { 'project.json': JSON.stringify({ title: 'Foley', words: 'Noise orchestra', what: ['Record five seconds of anything and get a piece of music. Every sound comes from you.', 'Generated with SomeTool'], pictures: [{ src: 'shot.png', say: 'A spoon' }, { src: 'gone.png' }, { src: 'javascript:alert(1)' }], know: ['One.', 'Two.', 'Three.'], use: ['Press record. Allow the microphone first.', 'Make a noise.', 'Play it back.'], built: ['It cuts the recording into hits.'], stack: [{ name: 'JavaScript', why: 'runs it' }, { name: 'WebGL', why: 'draws it' }, { name: 'Web Audio API', why: 'plays every sound' }], research: [{ text: 'Finding the key of a tune.', source: 'Krumhansl', url: 'https://example.com/k' }, { text: 'Bad link', source: 'x', url: 'javascript:alert(1)' }], limits: ['Not tried in Safari.'] }) },
  livestage: { 'README.md': fs.readFileSync(path.join(__dirname, 'sample-readme.md'), 'utf8') } };
let fail = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fail++; };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); s.end(fs.readFileSync(f)); }).listen(0);
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const open = async (opt, status = 200) => {
    const c = await b.newContext(opt), p = await c.newPage(); p.errs = []; p.repos = opt.repos || repos; p.on('pageerror', e => p.errs.push(e.message));
    await p.route('https://api.github.com/**', r => r.fulfill({ status, json: p.repos, headers: { 'access-control-allow-origin': '*' } }));
    await p.route(/^https:\/\/(amogh-code\.github\.io|miyog\.si)\//, r => /woff2$/.test(r.request().url()) ? r.fulfill({ path: path.join(root, 'fonts/ui.woff2'), headers: { 'access-control-allow-origin': '*' } }) : /shot\.png$/.test(r.request().url()) ? r.fulfill({ path: path.join(root, 'card.png') }) : /\.png$/.test(r.request().url()) ? r.fulfill({ status: 404 }) : r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#1a47b8;color:#fff;font:700 160px sans-serif;padding:60px">The project itself' }));
    await p.route('https://raw.githubusercontent.com/**', r => { const [, , repo, , file] = new URL(r.request().url()).pathname.split('/'), b = (files[repo] || {})[file]; return r.fulfill({ status: b ? 200 : 404, body: b || '', headers: { 'access-control-allow-origin': '*' } }); });
    await p.goto(url + (opt.path || '')); await p.waitForSelector('.ready'); await p.waitForTimeout(opt.wait || 3200); return p;
  };
  const shot = (p, n, o = {}) => out && p.screenshot({ path: path.join(out, n), ...o });
  const more = [['onion-watch', 'Tracks onion prices across Indian markets'], ['nightBus', ''], ['tiny-planet', 'Spin a planet'], ['exam-countdown', 'Counts down to board exams']].map(([name, description], i) => ({ ...base, name, description, homepage: '', created_at: `2027-01-0${i + 1}T00:00:00Z` }));
  // Independent scenes run side by side.
  await Promise.all([(async () => {
    let p = await open({ viewport: { width: 1280, height: 900 } });
  const words = () => p.$$eval('article h3', e => e.map(x => x.lastChild.textContent));
  ok((await p.$$('a.art')).length === 5, 'two repos and three sites are live');
  ok((await p.$$eval('article p', e => e.filter(x => x.textContent.length > 20).length)) === 5, 'each says what it is in a line');
  ok((await p.$$eval('#jump a', e => e.map(x => x.textContent).join())) === 'Music,Help', 'the bar lists the sections that have something in them');
  ok((await words()).every(w => w.split(' ').length === 2), 'every caption is two words: ' + (await words()).join(', '));
  await shot(p, 'desktop.png', { fullPage: true });
  for (const [i, n] of [[0, 'curves'], [1, 'questions'], [2, 'strings'], [3, 'doodles']]) { const t = (await p.$$('.art'))[i]; await t.scrollIntoViewIfNeeded(); const r = await t.boundingBox(); await p.mouse.move(r.x + r.width * .3, r.y + r.height * .5); await p.mouse.move(r.x + r.width * .62, r.y + r.height * .55, { steps: 12 }); await p.waitForTimeout(500); if (out) await t.screenshot({ path: path.join(out, 'hover-' + n + '.png') }); }
  await p.evaluate(() => scrollTo(0, 0)); await p.mouse.move(5, 5);
  const at = () => p.$eval('#ball', e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + scrollY + r.height / 2]; });
  const h = await at(); await p.mouse.move(...h); await p.mouse.down(); await p.mouse.move(h[0] + 60, h[1] + 10, { steps: 4 }); await p.mouse.up();
  await p.waitForTimeout(700); const m = await at(); ok(Math.hypot(m[0] - h[0], m[1] - h[1]) > 60, 'ball flies'); await shot(p, 'ball.png');
  let home = false; for (let i = 0; i < 40 && !home; i++) { await p.waitForTimeout(500); const n = await at(); home = Math.hypot(n[0] - h[0], n[1] - h[1]) < 1; } ok(home, 'ball comes home');
  ok(await p.$eval('body', e => e.scrollWidth <= innerWidth), 'no sideways scroll'); ok(!p.errs.length, 'no errors ' + p.errs);

  p.repos = [...repos, ...more];
  await p.reload(); await p.waitForTimeout(3600);
  ok((await p.$$('a.art')).length === 9, 'new repos appear on reload: ' + (await words()).join(', ')); await shot(p, 'new.png', { fullPage: true });
  })(),
  ...[['foley', 'Research behind it'], ['livestage', 'What to say'], ['onion-watch', 'Tracks onion prices'], ['theask', 'nothing is taken on faith'], ['miyog', 'like a machine']].map(async ([n, want]) => {
    const p = await open({ viewport: { width: 1280, height: 900 }, path: 'about/?' + n, repos: [...repos, ...more] }), txt = await p.textContent('main');
    ok(txt.includes(want), n + ' has its own page'); ok(!/SomeTool/.test(txt), n + ' page drops tool footers'); ok(!(await p.$$('a[href^="javascript"]')).length && !p.errs.length, n + ' page is safe ' + p.errs);
    ok(!(await p.$$('details[open]')).length && (await p.innerText('main')).length < 700, n + ' page opens with few words');
    if (n !== 'theask') ok(await p.$eval('.window iframe', f => Math.abs(f.getBoundingClientRect().width - f.parentNode.clientWidth) < 2), n + ' runs in its window');
    if (n === 'foley') {
      await p.evaluate(() => document.querySelector('.stack').scrollIntoView({ block: 'center' })); await p.waitForTimeout(1500);
      await p.click('.pile button >> nth=0'); ok((await p.innerText('.says')) === 'plays every sound', 'a poked block says what it does'); await p.waitForTimeout(1500);
      ok((await p.$$('.pictures figure')).length === 1, 'pictures from project.json show, broken ones do not');
    }
    await p.evaluate(() => scrollTo(0, 0)); await shot(p, 'about-' + n + '.png', { fullPage: true });
  }),
  (async () => {
    let p;
  p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, path: 'about/?foley' }); ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), 'story fits a phone'); await shot(p, 'about-phone.png');
  p = await open({ viewport: { width: 1280, height: 900 }, path: 'about/?harsh-bday' }); ok((await p.innerText('main')).includes('Nothing here'), 'a repo that is not listed gets no page');
  p = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); await shot(p, 'phone.png'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), 'fits a phone'); ok(!p.errs.length, 'no errors on phone ' + p.errs);
  p = await open({ viewport: { width: 1280, height: 900 } }, 403); const all = (await p.$$('a.art')).length; ok(all > 45, 'GitHub refusing still shows every project: ' + all); await shot(p, 'all.png', { fullPage: true }); await shot(p, '../card.png', { clip: { x: 40, y: 0, width: 1200, height: 630 } });
  await p.click('#jump a[href="#mind"]'); await p.waitForTimeout(1600);
  ok((await p.$eval('#jump [aria-current]', a => a.textContent)) === 'Psychology', 'the bar says where you are'); ok(await p.$eval('#mind h2', h => { const r = h.getBoundingClientRect(); return r.top > document.getElementById('jump').getBoundingClientRect().bottom && r.top < 200; }), 'the heading lands below the bar');
  ok(await p.$$eval('.grid', g => g.every(x => { const last = x.lastElementChild.getBoundingClientRect(), b = x.getBoundingClientRect(); return Math.abs(last.right - b.right) < 2; })), 'no section ends with a hole');
  p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, path: '#space' }, 403); ok(await p.$eval('#space h2', h => { const t = h.getBoundingClientRect().top; return t > 40 && t < 200; }), 'a link to a section opens there'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), 'every project fits a phone');
  p = await open({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }); await shot(p, 'calm.png', { fullPage: true });
  })()]);
  await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
