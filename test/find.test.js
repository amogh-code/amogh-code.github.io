const test = require('node:test'), assert = require('node:assert');
const R = require('../repos.js'), find = require('../find.js');
const all = R.tiles(R.FALLBACK), ids = q => find(all, R.SECTIONS, q).map(t => t.id);

test('every project is found by its name, by its two words, and with a letter wrong', () => {
  for (const t of all) {
    assert.equal(ids(t.title)[0], t.id, t.title); assert.ok(ids(t.words).slice(0, 3).includes(t.id), t.words);
    const w = t.title.split(/[ -]/).sort((a, b) => b.length - a.length)[0].replace(/\W/g, ''); if (w.length > 5) assert.ok(ids(w.slice(0, 2) + w.slice(3)).slice(0, 4).includes(t.id), w);
  }
});
test('it understands what people would type', () => {
  assert.deepEqual(ids('iq').slice().sort(), ['crease', 'fulgurite', 'longhand', 'novum', 'unsaid']);
  assert.equal(ids('saturn')[0], 'mission-architect'); assert.equal(ids('diwali')[0], 'panchang'); assert.ok(ids('trains').includes('rail-pulse'));
  assert.ok(ids('psychology').length >= 8); assert.equal(ids('the ask')[0], 'theask'); assert.ok(ids('habit').includes('keystone-habits')); assert.equal(ids('escher').length, 0);
});
test('nothing typed, or nonsense, finds nothing', () => { for (const q of ['', '  ', '?!', 'zzqqx', 'memory zzqqx']) assert.deepEqual(ids(q), []); });
test('200 projects are searched in a blink', () => {
  const many = Array.from({ length: 4 }, () => all.map(t => ({ ...t }))).flat(); find(many, R.SECTIONS, 'warm'); const t0 = performance.now(); for (let i = 0; i < 20; i++) find(many, R.SECTIONS, 'memry palace'); assert.ok((performance.now() - t0) / 20 < 16);
});
