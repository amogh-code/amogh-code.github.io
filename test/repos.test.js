const test = require('node:test'), assert = require('node:assert');
const R = require('../repos.js');
const repo = (name, o = {}) => ({ name, description: '', homepage: '', has_pages: false, fork: false, archived: false, private: false, created_at: '2027-01-05T00:00:00Z', topics: [], ...o });
const own = t => t.url && !R.SITES.some(s => s.name === t.id);
const ids = list => R.tiles(list).filter(own).map(t => t.id);

test('a repo with a website appears, one without does not', () => {
  assert.deepEqual(ids([repo('a', { homepage: 'https://a.com' }), repo('b')]), ['a']);
});
test('a new repo with GitHub Pages appears without the website field; an old one does not', () => {
  assert.equal(R.link(repo('fresh', { has_pages: true })), 'https://amogh-code.github.io/fresh/');
  assert.equal(R.link(repo('harsh-bday', { has_pages: true, created_at: '2025-10-06T00:00:00Z' })), null);
});
test('forks, archived, private, hidden and the home page itself stay off', () => {
  const h = { homepage: 'https://x.com' };
  assert.deepEqual(ids([repo('f', { ...h, fork: true }), repo('z', { ...h, archived: true }), repo('p', { ...h, private: true }), repo('h', { ...h, topics: ['hide'] }), repo('amogh-code.github.io', h), repo('3dprintsindia', h)]), []);
});
test('unsafe addresses are refused, bare domains are fixed', () => {
  assert.equal(R.link(repo('x', { homepage: 'javascript:alert(1)' })), null);
  assert.equal(R.link(repo('x', { homepage: 'miyog.si' })), 'https://miyog.si/');
});
test('a link to our own Pages waits until Pages is on', () => {
  const h = { homepage: 'https://amogh-code.github.io/Keystone-habits/' };
  assert.equal(R.link(repo('keystone-habits', h)), null);
  assert.equal(R.link(repo('keystone-habits', { ...h, has_pages: true })), 'https://amogh-code.github.io/Keystone-habits/');
});
test('without GitHub every listed project still shows, each with two words and one short line', () => {
  const t = R.tiles(R.FALLBACK), rows = R.SECTIONS.flatMap(s => s.rows);
  assert.deepEqual(t.map(x => x.id), rows.map(r => r[0])); assert.equal(new Set(t.map(x => x.id)).size, t.length);
  for (const x of t) { assert.equal(x.words.split(' ').length, 2, x.id); assert.notEqual(x.words.toLowerCase(), x.title.toLowerCase()); assert.ok(x.line.length > 20 && x.line.length <= 90, x.id + ' ' + x.line.length); assert.match(x.line, /[.?]$/); }
  assert.equal(t[0].section, 'mind'); assert.equal(t.find(x => x.section === 'philosophy').id, 'theask'); assert.equal(t.at(-1).id, 'destroyherbalifeindia');
  for (const id of R.FEATURED.flat()) assert.ok(t.some(x => x.id === id), id);
});
test('sites with their own address are always listed, and only once', () => {
  assert.deepEqual(R.tiles([]).map(t => [t.id, t.words]), [['theask', 'Question everything'], ['miyog', 'Inventing invention'], ['destroyherbalifeindia', 'Proof first']]);
  assert.equal(R.tiles([repo('miyog', { homepage: 'miyog.si' })]).filter(t => /miyog/.test(t.url)).length, 1);
});
const x = { homepage: 'https://x.com' }, where = (r, d) => R.tiles([r], d ? { [r.name]: d } : {}).find(t => t.id === r.name).section;
test('a new project picks its section: project.json, then a topic, then its description', () => {
  assert.equal(where(repo('a', { ...x, description: 'Find planets in telescope data' })), 'space');
  assert.equal(where(repo('a', { ...x, description: 'Find planets', topics: ['in-maths'] })), 'maths');
  assert.equal(where(repo('a', { ...x, topics: ['in-maths'] }), { section: 'sound' }), 'sound');
  assert.equal(where(repo('a', { ...x }), { what: 'Tariffs ripple through trade.' }), 'power');
  assert.equal(where(repo('a', { ...x, description: 'Zzz' })), 'new');
  assert.equal(where(repo('a', { ...x, description: 'An ethics puzzle about free will' })), 'philosophy');
  assert.equal(where(repo('a', { ...x, description: 'Zzz' }), { section: 'startups' }), 'startups');
  assert.equal(where(repo('a', { ...x, description: 'Zzz' }), { section: 'nonsense' }), 'new');
});
test('wow decides how high a new project stands, newest first among equals', () => {
  const list = ['old', 'mid', 'big', 'new'].map((n, i) => repo(n, { ...x, created_at: `2027-01-0${i + 1}T00:00:00Z` }));
  const d = { old: { section: 'space' }, mid: { section: 'space', wow: 1 }, big: { section: 'space', wow: 3 }, new: { section: 'space' } };
  assert.deepEqual(R.tiles(list, d).filter(own).map(t => t.id), ['big', 'new', 'old', 'mid']);
  const s = R.tiles([...R.FALLBACK, ...list], d).filter(t => t.section === 'space').map(t => t.id);
  assert.deepEqual(s, ['mission-architect', 'arcadia', 'exoplanet-hunter', 'big', 'universe-tuner', 'near-miss', 'new', 'old', 'sky-tonight', 'panchang', 'mid']);
});
test('the line: project.json first, then ours, then the first sentence, then the description', () => {
  const line = (r, d) => R.tiles([r], { [r.name]: d }).find(t => t.id === r.name).line;
  assert.equal(line(repo('foley', x), { line: 'Mine.', what: 'No. Not this.' }), 'Mine.');
  assert.match(line(repo('foley', x), { what: 'No. Not this.' }), /^Record any sound/);
  assert.equal(line(repo('a', x), { what: ['First bit. Second bit.'] }), 'First bit.');
  assert.equal(line(repo('a', { ...x, description: 'Said on GitHub' }), {}), 'Said on GitHub');
});
test('the same drawing never repeats within three tiles', () => {
  const t = R.tiles([...R.FALLBACK, ...Array.from({ length: 12 }, (_, i) => repo('n' + i, { ...x, topics: ['in-mind'] }))]);
  t.forEach((a, i) => t.slice(i + 1, i + 3).forEach(b => assert.notEqual(a.art, b.art, a.id + ' ' + b.id)));
});
test('always exactly two words', () => {
  const cases = { 'Board-Exam-Countdown': 'Does literally what it says it will do', hackathon: 'green calculator', x: '', RideConnect: null, 'price-watch': 'A tool that tracks onion prices across Indian markets.', solo: 'solo' };
  for (const [n, d] of Object.entries(cases)) { const w = R.twoWords(repo(n, { description: d })); console.log(n, '=>', w); assert.equal(w.split(' ').length, 2); }
  assert.equal(R.twoWords(repo('q', { description: 'Something long', topics: ['is-exam-countdown'] })), 'Exam countdown');
});
test('project.json sets the title and words, but only if there are exactly two', () => {
  const r = [repo('gym', { homepage: 'https://x.com', description: 'A negotiation gym' })];
  const get = d => { const { title, words } = R.tiles(r, { gym: d }).find(t => t.id === 'gym'); return [title, words]; };
  assert.deepEqual(get({ title: 'Haggle', words: 'talk tough' }), ['Haggle', 'Talk tough']);
  assert.equal(get({ words: 'far too many words' })[1].split(' ').length, 2);
});

test('only new and changed repos are asked for their project.json', () => {
  const p = { ...x, pushed_at: '2027-03-01T00:00:00Z' };
  assert.deepEqual(R.stale(R.FALLBACK), []);
  assert.deepEqual(R.stale([repo('a', p), repo('foley', p), repo('ebb', { ...x, pushed_at: '2026-01-01T00:00:00Z' }), repo('nolink', { pushed_at: p.pushed_at })]), ['a', 'foley']);
  assert.deepEqual(R.stale([repo('a', p)], { a: p.pushed_at }), []);
});
test('every topic has its own page, and it is up to date', async () => {
  const { page, path } = await import('../make-pages.mjs'), fs = require('node:fs'), slugs = R.SECTIONS.map(s => s.slug);
  assert.equal(new Set(slugs).size, slugs.length); assert.deepEqual(fs.readdirSync(__dirname + '/../in').sort(), [...slugs].sort());
  for (const s of [R.AZ, ...R.SECTIONS]) assert.equal(fs.readFileSync(`${__dirname}/../${path(s)}index.html`, 'utf8'), page(s), s.slug + ': run node make-pages.mjs');
});

test('A to Z lists every project once, in order, and forgets a leading "The"', () => {
  const list = R.tiles(R.FALLBACK, {}), all = R.catalogue(list), flat = all.flatMap(([, t]) => t);
  assert.equal(flat.length, list.length); assert.equal(new Set(flat.map(t => t.id)).size, list.length);
  assert.deepEqual(all.map(([l]) => l), all.map(([l]) => l).sort()); assert.ok(all[0][0] === 'A' && all[0][1].some(t => t.id === 'theask')); assert.ok(flat.every(t => t.line || t.words));
});
