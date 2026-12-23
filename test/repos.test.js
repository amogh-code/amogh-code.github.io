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
  assert.deepEqual(R.tiles(R.FALLBACK).filter(own).map(t => t.id), ['foley', 'livestage']);
});
test('projects that got their own name keep their tile', () => {
  const names = { countercheck: 'seesaw', 'keystone-habits': 'bricks', 'second-look': 'tangle', ebb: 'cards', unsaid: 'eyes', 'negotiation-gym': 'tug' };
  const t = R.tiles(Object.keys(names).map(n => repo(n, { homepage: 'https://x.com' })));
  for (const [n, art] of Object.entries(names)) assert.equal(t.find(x => x.id === n).art, art);
  assert.equal(t.filter(x => !x.url).length, 4);
});
test('sites with their own address are always listed, and only once', () => {
  assert.deepEqual(R.tiles([]).filter(t => t.url).map(t => [t.id, t.words]), [['theask', 'Question everything'], ['miyog', 'Inventing invention']]);
  assert.equal(R.tiles([repo('miyog', { homepage: 'miyog.si' })]).filter(t => /miyog/.test(t.url)).length, 1);
});
test('newest first, and art never repeats side by side', () => {
  const list = ['one', 'two', 'three', 'four', 'five'].map((n, i) => repo(n, { homepage: 'https://x.com', created_at: `2027-01-0${i + 1}T00:00:00Z` }));
  const t = R.tiles(list).filter(own);
  assert.deepEqual(t.map(x => x.id), ['five', 'four', 'three', 'two', 'one']);
  t.slice(1).forEach((x, i) => assert.notEqual(x.art, t[i].art));
});
test('always exactly two words', () => {
  const cases = { 'Board-Exam-Countdown': 'Does literally what it says it will do', hackathon: 'green calculator', x: '', RideConnect: null, 'price-watch': 'A tool that tracks onion prices across Indian markets.', solo: 'solo' };
  for (const [n, d] of Object.entries(cases)) { const w = R.twoWords(repo(n, { description: d })); console.log(n, '=>', w); assert.equal(w.split(' ').length, 2); }
  assert.equal(R.twoWords(repo('q', { description: 'Something long', topics: ['is-exam-countdown'] })), 'Exam countdown');
});
test('a finished project replaces its coming-soon tile', () => {
  const t = R.tiles([repo('inkling', { homepage: 'https://x.com', description: 'Upload a page of handwriting and get a detailed report' })]);
  assert.equal(t[0].art, 'slant'); assert.equal(t[0].title, 'Inkling'); assert.equal(t[0].words, 'Reads handwriting');
  assert.equal(t.filter(x => x.art === 'slant').length, 1);
  const all = R.tiles([
    repo('iq', { homepage: 'https://x.com', description: 'An intelligence test nobody has seen', created_at: '2027-01-01' }),
    repo('eq', { homepage: 'https://x.com', description: 'An emotional intelligence test', created_at: '2027-01-02' }),
    repo('cq', { homepage: 'https://x.com', description: 'A creative intelligence test', created_at: '2027-01-03' })]);
  assert.deepEqual(all.slice(0, 3).map(x => x.art), ['circles', 'eyes', 'angle']);
});
test('similar projects do not steal a coming-soon tile', () => {
  const names = ['forgetting-map', 'memory-palace-3d', 'lifelong-recall', 'bias-arcade', 'confidence-calibrator', 'cue-lab', 'attention-fitness'];
  const t = R.tiles(names.map(n => repo(n, { homepage: 'https://x.com', description: 'Spaced repetition for memory, habits, decisions and cognitive bias. A test.' })));
  assert.equal(t.filter(x => !x.url).length, 10);
});
test('project.json sets the title and words, but only if there are exactly two', () => {
  const r = [repo('gym', { homepage: 'https://x.com', description: 'A negotiation gym' })];
  assert.equal(R.tiles(r)[0].art, 'tug');
  assert.deepEqual((({ title, words }) => [title, words])(R.tiles(r, { gym: { title: 'Haggle', words: 'talk tough' } })[0]), ['Haggle', 'Talk tough']);
  assert.equal(R.tiles(r, { gym: { words: 'far too many words' } })[0].words, 'Haggling gym');
});
