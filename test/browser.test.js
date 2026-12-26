// Loads the page with GitHub's answer faked, checks tiles, the new-repo flow and the ball.
// NODE_PATH=$(npm root -g) node test/browser.test.js [folder for screenshots] [part ...]
// Parts: front, about, pages, topics, titles, move, schools, bored, sizes. Without one, all of them. Each can run on its own, side by side.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), NAMES = ['front', 'about', 'pages', 'topics', 'titles', 'move', 'schools', 'bored', 'sizes'], args = process.argv.slice(2), chosen = args.filter(a => NAMES.includes(a)), out = args.find(a => !NAMES.includes(a)), part = (name, f) => (!chosen.length || chosen.includes(name) ? f() : null);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const base = { has_pages: true, fork: false, archived: false, private: false, topics: [] };
const repos = [
  { ...base, name: 'foley', description: 'Record any sound', homepage: 'https://amogh-code.github.io/foley/', created_at: '2026-12-23T07:20:00Z' },
  { ...base, name: 'livestage', description: 'Talk, and the board draws it.', homepage: 'https://amogh-code.github.io/livestage/', created_at: '2026-12-23T07:22:00Z' },
  { ...base, name: 'ask-university', description: 'A free, open university', homepage: 'https://amogh-code.github.io/ask-university/', created_at: '2026-12-26T11:51:53Z' },
  { ...base, name: 'harsh-bday', description: 'Happy birthday', homepage: '', created_at: '2025-10-06T00:00:00Z' }];
const files = {
  foley: { 'project.json': JSON.stringify({ title: 'Foley', words: 'Noise orchestra', what: ['Record five seconds of anything and get a piece of music. Every sound comes from you.', 'Generated with SomeTool'], pictures: [{ src: 'shot.png', say: 'A spoon' }, { src: 'gone.png' }, { src: 'javascript:alert(1)' }], know: ['One.', 'Two.', 'Three.'], use: ['Press record. Allow the microphone first.', 'Make a noise.', 'Play it back.'], built: ['It cuts the recording into hits.'], stack: [{ name: 'JavaScript', why: 'runs it' }, { name: 'WebGL', why: 'draws it' }, { name: 'Web Audio API', why: 'plays every sound' }], research: [{ text: 'Finding the key of a tune.', source: 'Krumhansl', url: 'https://example.com/k' }, { text: 'Bad link', source: 'x', url: 'javascript:alert(1)' }], limits: ['Not tried in Safari.'] }) },
  livestage: { 'README.md': fs.readFileSync(path.join(__dirname, 'sample-readme.md'), 'utf8') } };
// ASK University's own lists, with nothing open unless a test says so.
const SUBJECTS = [['art', 'Art', 'FURER University'], ['biology', 'Biology', 'Natural Selection University'], ['music', 'Music', 'Bathroom University'], ['law', 'Law and politics', 'Kangaroo Court University']];
const lists = (open = []) => ({ 'schools.js': `export const SCHOOLS = ${JSON.stringify(SUBJECTS.map(([id, subject, name]) => ({ id, subject, name, line: 'A line.', words: [subject.toLowerCase()], open: open.includes(id) })))};`, 'live-projects.js': 'export const PROJECTS = `\nart|paintable|Paintable|x\nbiology|cell-city|Cell City|x\nbiology|evolution-arena|Evolution Arena|x\nbiology|extinction-web|Extinction Web|x\nmusic|foley|Foley|x\n`;' });
const innerRight = (b, w) => w - b.right;
let fail = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fail++; };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); s.end(fs.readFileSync(f)); }).listen(0);
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const open = async (opt, status = 200) => {
    const c = await b.newContext(opt), p = await c.newPage(); p.errs = []; p.repos = opt.repos || repos; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load/.test(m.text()) && p.errs.push(m.text()));
    await p.route('https://api.github.com/**', r => r.fulfill({ status, json: p.repos, headers: { 'access-control-allow-origin': '*' } }));
    await p.route(/^https:\/\/(amogh-code\.github\.io|miyog\.si)\//, r => /woff2$/.test(r.request().url()) ? r.fulfill({ path: path.join(root, 'fonts/ui.woff2'), headers: { 'access-control-allow-origin': '*' } }) : /shot\.png$/.test(r.request().url()) ? r.fulfill({ path: path.join(root, 'card.png') }) : /\.png$/.test(r.request().url()) ? r.fulfill({ status: 404 }) : r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#1a47b8;color:#fff;font:700 160px sans-serif;padding:60px">The project itself' }));
    await p.route(/ask-university\/(js\/|[a-z]+\/$)/, r => { const f = new URL(r.request().url()).pathname.split('ask-university/')[1], cors = { 'access-control-allow-origin': '*' }; return opt.noSchools ? r.abort() : f.startsWith('js/') ? r.fulfill({ contentType: 'text/javascript', headers: cors, body: lists(opt.open)[f.slice(3)] || '' }) : r.fulfill({ status: (opt.dead || []).includes(f.slice(0, -1)) ? 404 : 200, body: '', headers: cors }); });
    await p.route('https://raw.githubusercontent.com/**', r => { const [, , repo, , file] = new URL(r.request().url()).pathname.split('/'), b = (files[repo] || {})[file]; return r.fulfill({ status: b ? 200 : 404, body: b || '', headers: { 'access-control-allow-origin': '*' } }); });
    await p.goto(url + (opt.path || '')); await p.waitForSelector('.ready'); await p.waitForTimeout(opt.wait || 3200); return p;
  };
  // Closes the page before it, so nothing is left running behind the one being tested.
  const oneByOne = () => { let last; return async (...a) => { if (last) await last.context().close(); return (last = await open(...a)); }; };
  const shot = (p, n, o = {}) => out && p.screenshot({ path: path.join(out, n), ...o });
  const more = [['onion-watch', 'Tracks onion prices across Indian markets'], ['nightBus', ''], ['tiny-planet', 'Spin a planet'], ['exam-countdown', 'Counts down to board exams']].map(([name, description], i) => ({ ...base, name, description, homepage: '', created_at: `2027-01-0${i + 1}T00:00:00Z` }));
  // Independent scenes run side by side.
  await Promise.all([part('front', async () => {
    let p = await open({ viewport: { width: 1280, height: 900 } });
  const words = () => p.$$eval('article h3', e => e.map(x => x.lastChild.textContent));
    const search = async t => { await p.fill('#q', t); await p.waitForTimeout(150); return p.$$eval('#found article', e => e.map(x => x.querySelector('.hidden').textContent.replace(': ', ''))); };
  ok((await p.$$eval('#topics a', e => e.filter(x => x.offsetWidth).map(x => x.getAttribute('aria-label')).join())) === 'Know yourself,Universities,Make and play,A to Z', 'the bar lists the titles that have something in them');
  ok((await p.$$('.door')).length === 4 && (await p.getAttribute('#q', 'placeholder')) === 'Search 7 projects', 'three repos and four sites, behind four doors');
  ok((await words()).every(w => w.split(' ').length === 2), 'every caption is two words: ' + (await words()).join(', '));
  await shot(p, 'desktop.png', { fullPage: true });
  for (const [i, n] of [[0, 'curves'], [1, 'questions']]) { const t = (await p.$$('.art'))[i]; await t.scrollIntoViewIfNeeded(); const r = await t.boundingBox(); await p.mouse.move(r.x + r.width * .3, r.y + r.height * .5); await p.mouse.move(r.x + r.width * .62, r.y + r.height * .55, { steps: 12 }); await p.waitForTimeout(500); if (out) await t.screenshot({ path: path.join(out, 'hover-' + n + '.png') }); }
  await p.evaluate(() => scrollTo(0, 0)); await p.mouse.move(5, 5);
  const at = () => p.$eval('#ball', e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + scrollY + r.height / 2]; });
  const h = await at(); await p.mouse.move(...h); await p.mouse.down(); await p.mouse.move(h[0] + 60, h[1] + 10, { steps: 4 }); await p.mouse.up();
  await p.waitForTimeout(700); const m = await at(); ok(Math.hypot(m[0] - h[0], m[1] - h[1]) > 60, 'ball flies'); await shot(p, 'ball.png');
  let home = false; for (let i = 0; i < 40 && !home; i++) { await p.waitForTimeout(500); const n = await at(); home = Math.hypot(n[0] - h[0], n[1] - h[1]) < 1; } ok(home, 'ball comes home');
  ok(await p.$eval('body', e => e.scrollWidth <= innerWidth), 'no sideways scroll'); ok(!p.errs.length, 'no errors ' + p.errs);

  p.repos = [...repos, ...more];
  await p.reload(); await p.waitForTimeout(3600);
  ok((await p.getAttribute('#q', 'placeholder')) === 'Search 11 projects', 'new repos appear on reload'); await shot(p, 'new.png', { fullPage: true });
  ok((await search('onion')).join() === 'Onion watch', 'search finds a repo that was never listed'); ok(await p.isHidden('main'), 'results take the place of the page'); ok(/\?q=onion$/.test(p.url()), 'a search has its own address');
  ok((await search('fooley'))[0] === 'Foley', 'search forgives a typo'); ok(!(await search('zzzz')).length && (await p.innerText('#said')).includes('Nothing'), 'and says when there is nothing');
  await p.keyboard.press('Escape'); ok(await p.isVisible('main') && !(await p.inputValue('#q')), 'Escape brings the page back');
  }),
  part('about', () => Promise.all([['foley', 'Research behind it'], ['livestage', 'What to say'], ['onion-watch', 'Tracks onion prices'], ['theask', 'nothing is taken on faith'], ['miyog', 'like a machine']].map(async ([n, want]) => {
    const p = await open({ viewport: { width: 1280, height: 900 }, path: 'about/?' + n, repos: [...repos, ...more] }), txt = await p.textContent('main');
    ok(txt.includes(want), n + ' has its own page'); ok(!/SomeTool/.test(txt), n + ' page drops tool footers'); ok(!(await p.$$('a[href^="javascript"]')).length && !p.errs.length, n + ' page is safe ' + p.errs);
    ok(!(await p.$$('details[open]')).length && (await p.innerText('main')).length < 700, n + ' page opens with few words');
    if (n !== 'theask') ok(await p.$eval('.window iframe', f => Math.abs(f.getBoundingClientRect().width - f.parentNode.clientWidth) < 2), n + ' runs in its window');
    if (n === 'foley') {
      await p.evaluate(() => document.querySelector('.stack').scrollIntoView({ block: 'center' })); await p.waitForTimeout(1500);
      await p.click('.pile button >> nth=0'); ok((await p.innerText('.says')) === 'plays every sound', 'a poked block says what it does'); await p.waitForTimeout(1500);
      ok((await p.$$('.pictures figure')).length === 1, 'pictures from project.json show, broken ones do not');
    }
    await p.evaluate(() => scrollTo(0, 0)); await shot(p, 'about-' + n + '.png', { fullPage: true }); await p.context().close();
  }))),
  part('pages', async () => {
    const open = oneByOne(); let p;
  p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, path: 'about/?foley' }); ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), 'story fits a phone'); await shot(p, 'about-phone.png');
  p = await open({ viewport: { width: 1280, height: 900 }, path: 'about/?harsh-bday' }); ok((await p.innerText('main')).includes('Nothing here'), 'a repo that is not listed gets no page');
  p = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); await shot(p, 'phone.png'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), 'fits a phone'); ok(!p.errs.length, 'no errors on phone ' + p.errs);
  p = await open({ viewport: { width: 1280, height: 900 } }, 403); ok((await p.$$eval('article h3', e => e.length)) === 13 && await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight) && +(await p.getAttribute('#q', 'placeholder')).match(/\d+/)[0] > 55, 'GitHub refusing still shows everything, on one screen'); await shot(p, 'all.png', { fullPage: true }); await shot(p, '../card.png', { clip: { x: 0, y: 0, width: 1280, height: 672 } });
  ok((await p.$$eval('.door a', a => a.map(x => x.getAttribute('aria-label').split(':')[0]).join())) === 'Know yourself,Universities,Maths and science,The world,Make and play,A to Z', 'the doors are the titles');
  ok(await p.isHidden('#topics [data-id=mind]'), 'subtitles stay folded'); await p.click('#topics [data-id=you]'); await p.waitForSelector('#page .title'); ok((await p.$$eval('.title h2 a', e => e.map(a => a.firstChild.textContent).join())) === 'Tests of you,Psychology,Philosophy,Learning and memory' && (await p.$$('.title article')).length === 18 && await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'a title shows a row for each topic, on one screen'); await shot(p, 'title.png');
  ok((await p.$$eval('#topics .sub', e => e.filter(a => a.offsetWidth).map(a => a.textContent).join())) === 'Tests of you,Psychology,Philosophy,Learning and memory', 'only the open title shows its subtitles');
  await p.click('.title h2 a >> nth=1'); await p.waitForSelector('.ready #page .best'); ok(/\/in\/psychology\/$/.test(p.url()) && (await p.$eval('#topics [aria-current=page]', a => a.textContent)) === 'Psychology', 'a topic opens its own page');
  ok((await p.$$('.best article')).length === 3 && (await p.$$('.small article')).length >= 5, 'the best three first'); await p.fill('#q', 'saturn'); await p.waitForTimeout(150); ok((await p.$$('#found article')).length === 1, 'a topic page searches everything too'); await shot(p, 'topic.png');
  p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, path: '#space', wait: 600 }, 403); ok(/\/in\/space\/$/.test(p.url()), 'an old link to a section goes to its page');
  p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, 403); ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), 'the full front page fits a phone'); await shot(p, 'phone-all.png', { fullPage: true });
  }),
  ...['topics', 'titles'].map(half => part(half, async () => {
  const { SECTIONS, GROUPS } = require('../sections.js'), phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, wait: 200 }, sideways = () => document.documentElement.scrollWidth <= innerWidth, bar = () => { const e = document.getElementById('topics'); return e.scrollWidth <= e.clientWidth + 1; };
  const todo = half === 'topics' ? SECTIONS.filter(s => s.id !== 'schools').map(s => async () => { const n = await open({ ...phone, path: `in/${s.slug}/` }, 403), kin = await n.$$eval('#kin a', e => e.map(a => a.textContent)), all = SECTIONS.filter(x => x.group === s.group && x.rows.length).map(x => x.name); const got = [n.errs.length, (await n.$$('#page article')).length, await n.evaluate(sideways), await n.evaluate(bar), s.rows.length ? kin.join() : all.join()]; ok(got.join('|') === [0, s.rows.length, true, true, all.join()].join('|'), `${s.name} fits a phone with all ${s.rows.length}, and shows the topics beside it: ${got.join(' | ')} ${n.errs}`); await n.context().close(); }) : GROUPS.flatMap(g => [[390, 844], [1000, 760], [1280, 800], [1440, 900]].map(([width, height]) => async () => { const n = await open({ ...(width < 900 ? phone : { wait: 200 }), viewport: { width, height }, path: `in/${g.slug}/` }, 403); ok(!n.errs.length && await n.evaluate(sideways) && await n.evaluate(bar) && (width < 1280 || await n.evaluate(() => document.documentElement.scrollHeight <= innerHeight)), `${g.name} fits ${width} x ${height} ${n.errs}`); await n.context().close(); }));
  for (const next of todo) await next();
  })),
  part('move', async () => {
  const open = oneByOne(); let p; // Moving about, and the small pixel person.
  p = await open({ viewport: { width: 1280, height: 800 } }, 403); const b0 = await p.$eval('#q', e => e.getBoundingClientRect().toJSON()); const b1 = await p.$eval('#bored', e => e.getBoundingClientRect().toJSON()); ok(b0.top < 40 && innerRight(b1, 1280) < 40 && b1.left > b0.right && b1.left - b0.right < 24, 'search sits in the top right corner, with I’m bored beside it');
  await p.evaluate(() => { window.same = 1; }); await p.click('#topics [data-id=you]'); await p.waitForTimeout(700); ok(await p.evaluate(() => window.same === 1 && document.title.startsWith('Know yourself')), 'a title opens without a new page load'); await p.click('#topics [data-id=mind]'); await p.waitForTimeout(700); ok(await p.evaluate(() => window.same === 1 && document.title.startsWith('Psychology')), 'a topic opens without a new page load');
  await p.click('#topics [data-id=make]'); const seen = new Set(), xs = []; for (let i = 0; i < 30; i++) { const m = await p.$eval('.hang .me', e => [e.style.transform, e.firstChild.style.backgroundPosition]).catch(() => null); if (m) { seen.add(m[1]); xs.push(parseFloat(m[0].split(',')[1])); } await p.waitForTimeout(40); }
  ok(seen.size > 8 && xs.at(-1) - xs[0] > 100, `slides down to the title (${seen.size} drawings)`); await shot(p, 'swing.png');
  await p.goBack(); await p.waitForTimeout(400); ok(/psychology/.test(p.url()) && (await p.innerText('#name')) === 'Psychology', 'back goes back'); await p.goBack(); await p.goBack(); await p.waitForTimeout(600); ok((await p.innerText('#name')) === 'Start with yourself', 'and to the front page');
  await p.evaluate(() => [...document.querySelectorAll('#topics a')].pop().click()); await p.waitForTimeout(600); ok((await p.$$('.names li')).length > 55, 'A to Z lists every project'); ok(await p.$$eval('.names li p', e => e.every(x => x.textContent.length > 15)), 'each with a line');
  for (const who of ['spy', 'boss', 'okay', 'school', 'think', 'clean', 'awake', 'me']) { await p.evaluate(w => Me.play(w), who); await p.waitForTimeout(650); await p.evaluate(() => { const e = document.querySelector('.skin'); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' })); }); await p.waitForTimeout(250); }
  ok((await p.$$('.face.on')).length === 8 && (await p.innerText('.tally')).includes('all eight'), 'all eight can be caught'); ok(await p.waitForFunction(() => document.querySelectorAll('.low .me').length === 8, null, { timeout: 12000 }).catch(() => 0), 'and then they all come out');
  await p.evaluate(() => document.getElementById('hide').click()); await p.waitForTimeout(200); await p.reload(); await p.waitForTimeout(3500); ok(!(await p.$$('.me')).length, 'told to hide, stays hidden'); ok(!p.errs.length, 'no errors ' + p.errs);
  p = await open({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, path: 'in/psychology/' }, 403); await p.evaluate(() => scrollTo({ top: 400, behavior: 'instant' })); await p.tap('#topics [data-id=world]'); await p.waitForTimeout(500); ok((await p.innerText('#name')) === 'The world' && await p.evaluate(() => Math.abs(document.getElementById('rail').getBoundingClientRect().top) < 3 && !!document.querySelector('.hang .me')), 'on a phone the bar stays put and he swings along it');
  p = await open({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }); await shot(p, 'calm.png', { fullPage: true });
  }),
  part('schools', async () => {
    const open = oneByOne();
    const at = { viewport: { width: 1280, height: 800 }, path: 'in/universities/', wait: 900 }, tiles = p => p.$$eval('.campus>div article', e => e.map(x => x.querySelector('.hidden').textContent.replace(': ', '')).join()), tools = p => p.$$eval('.beside article', e => e.map(x => x.querySelector('.hidden').textContent.replace(': ', '')).join());
    let p = await open(at, 403); ok((await tiles(p)) === 'ASK University' && (await p.innerText('.soon')) === '4 universities are being built. None is finished yet.', 'with no school open: ASK University, and one plain line'); ok((await tools(p)) === 'Cell city,No Blueprint,Evolution Arena,Extinction Web'.replace('No Blueprint,', ''), 'tools stand apart, by subject: ' + await tools(p));
    await p.selectOption('.beside select', 'music'); ok((await tools(p)) === 'Foley' && await p.evaluate(() => Tiles.live.length === document.querySelectorAll('.art').length), 'another subject shows its tools');
    p = await open({ ...at, open: ['biology', 'music', 'law'], dead: ['law'] }, 403); ok((await tiles(p)) === 'ASK University,Natural Selection University,Bathroom University', 'open schools appear by themselves; one whose page is missing does not'); ok((await p.innerText('.soon')) === '2 more are being built.' && !p.errs.length, 'and the rest are counted ' + p.errs); await shot(p, 'schools.png');
    ok(await p.$$eval('.campus>div .art', e => e.every(a => a.href.includes('/ask-university/'))), 'no tool among the universities'); await p.fill('#q', 'biology'); await p.waitForTimeout(150); ok((await p.$eval('#found .hidden', e => e.textContent)).startsWith('Natural Selection'), 'search finds an open school');
    p = await open({ ...at, noSchools: true }, 403); ok((await tiles(p)) === 'ASK University' && !(await p.$('.soon')) && !(await p.$('.beside')) && !p.errs.length, 'without the list, ASK University still stands and nothing is made up');
  }),
  ...['bored', 'sizes'].map(half => part(half, async () => {
    const name = p => p.getAttribute('.top', 'aria-label'), go = async (o = {}) => { const p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, path: 'bored/', wait: 500, ...o }, 403); return p; };
    const still = p => p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(), d = r('#deck'), over = b => b.height && Math.min(b.right, d.right) - Math.max(b.left, d.left) > 1 && Math.min(b.bottom, d.bottom) - Math.max(b.top, d.top) > 1; return document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth && d.left >= 0 && d.right <= innerWidth && r('#keys').bottom <= innerHeight && d.bottom <= innerHeight && !['header', 'nav', '#keys'].some(e => over(r(e))); });
    const drag = async (p, by, ms = 0) => { const b = await p.locator('.top').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height * .4; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + by / 2, y + 4, { steps: 4 }); await p.mouse.move(x + by, y + 8, { steps: 4 }); if (ms) await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(550); };
    if (half === 'bored') {
    let p = await go(), a = await name(p); ok(await still(p), 'the deck fits a phone without scrolling'); await shot(p, 'deck.png');
    await drag(p, 40, 200); ok((await name(p)) === a && await p.$eval('.top', e => Math.abs(new DOMMatrix(getComputedStyle(e).transform).e) < 2), 'a small drag springs back');
    await drag(p, 170, 200); const b = await name(p); ok(b !== a && (await p.evaluate(() => history.state.said[0][1])) === true, 'a swipe to the right is a yes'); await drag(p, -170); ok((await p.evaluate(() => history.state.said[1][1])) === false, 'to the left is a no');
    await p.tap('#undo'); await p.waitForTimeout(500); ok((await name(p)) === b && await p.isDisabled('#undo'), 'one step back');
    let n = 1; while (await p.locator('.top').count() && n < 25) { await p.tap(n % 3 ? '#yes' : '#no'); n++; await p.waitForTimeout(130); } await p.waitForSelector('.answer'); await p.waitForTimeout(500); ok(n >= 10 && n <= 20, `an answer after ${n} cards`); ok(await still(p) && !p.errs.length, 'which fits too ' + p.errs); await shot(p, 'answer.png');
    const first = await p.innerText('.answer h2'); ok(/^(University|Tool)$/.test(await p.innerText('.kind')) && (await p.innerText('.why')).length < 90, 'it says what it is, and why'); await p.tap('text=Something else'); ok((await p.innerText('.answer h2')) !== first, 'something else is something else');
    await p.reload(); await p.waitForSelector('.answer'); ok((await p.innerText('.answer h2')) !== first, 'coming back keeps the answer'); await p.tap('text=Start again'); await p.waitForTimeout(300); ok(await p.locator('.top').count() === 1 && !(await p.evaluate(() => history.state.said.length)), 'and it starts again'); await p.context().close();
    p = await go({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false, reducedMotion: 'reduce' }); a = await name(p); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250); ok((await name(p)) !== a && !(await p.$('.gone')), 'reduced motion: no flying'); await p.keyboard.press('Backspace'); await p.waitForTimeout(100); ok((await name(p)) === a, 'Backspace undoes');
    } else for (const [say, o] of [['a small phone', { viewport: { width: 360, height: 560 } }], ['a phone on its side', { viewport: { width: 740, height: 360 } }], ['1000 x 760', { viewport: { width: 1000, height: 760 }, isMobile: false }], ['1440 x 900', { viewport: { width: 1440, height: 900 }, isMobile: false }]]) { const q = await go(o); const one = await still(q); for (let i = 0; i < 25 && await q.locator('.top').count(); i++) { await q.keyboard.press('ArrowLeft'); await q.waitForTimeout(60); } await q.waitForSelector('.answer'); await q.waitForTimeout(500); await shot(q, 'deck-' + say.replace(/ /g, '') + '.png'); ok(one && await still(q) && !q.errs.length, say + ' fits, by keyboard, all noes ' + q.errs); await q.context().close(); }
  }))]);
  await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
