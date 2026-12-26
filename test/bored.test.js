const test = require('node:test'), assert = require('node:assert');
const R = require('../repos.js'), P = require('../bored/pick.js'), fs = require('node:fs');
const OPEN = [{ id: 'biology', subject: 'Biology', name: 'Natural Selection University', line: 'Not one of your ancestors failed.', words: ['biology', 'animal', 'cell', 'evolution', 'creature'], open: true }, { id: 'music', subject: 'Music', name: 'Bathroom University', line: 'Everyone’s first concert hall.', words: ['music', 'sing', 'song', 'raga', 'sound'], open: true }];
const list = R.tiles(R.FALLBACK), full = [...list, ...R.schools(OPEN)];
// The same luck every time.
const dice = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
function play(all, likes, seed = 7) { const said = [], luck = dice(seed); for (let c; (c = P.next(all, said, luck));) said.push([c.id, !!likes(c)]); return { said, ...P.suggest(all, said) }; }
const fan = topic => c => (c.topics[topic] || 0) >= .4;

test('between 10 and 20 cards, never the same one twice', () => {
  for (let seed = 1; seed < 25; seed++) for (const likes of [() => true, () => false, fan('space'), fan('power'), c => c.i % 2]) {
    const { said } = play(list, likes, seed); assert.ok(said.length >= 10 && said.length <= 20, String(said.length)); assert.equal(new Set(said.map(a => a[0])).size, said.length);
  }
});
test('it starts broad', () => { const { said } = play(list, () => true); for (const [id] of said.slice(0, 6)) assert.ok(P.CARDS.find(c => c.id === id).wide, id); });
test('someone who likes one topic gets something from it, most of the time', () => {
  for (const topic of ['space', 'power', 'maths', 'mind', 'sound', 'india', 'earth', 'learn', 'computers', 'lab', 'tests', 'philosophy', 'tools']) {
    let hit = 0; for (let seed = 1; seed <= 20; seed++) hit += play(list, fan(topic), seed).p.section === topic; assert.ok(hit >= 14, `${topic}: ${hit} of 20`);
  }
});
test('different swipes give different answers', () => {
  const got = new Set(['space', 'power', 'maths', 'mind', 'sound', 'india', 'earth', 'learn', 'computers', 'lab'].map(t => play(list, fan(t)).p.id)); assert.ok(got.size >= 9, [...got].join());
});
test('someone who would love a project is led to it or close by, and most projects can come up', () => {
  const reached = new Set(); let near = 0, of = 0;
  for (const p of list) { if (['destroyherbalifeindia'].includes(p.id)) continue; for (let seed = 1; seed <= 5; seed++) { const r = play(list, c => P.about(c, p) >= .4, seed); reached.add(r.p.id); of++; near += r.p.section === p.section; } }
  console.log(`reached ${reached.size} of ${list.length - 1}, right topic ${Math.round(100 * near / of)}%`); assert.ok(reached.size >= 50); assert.ok(near / of > .7);
});
test('an open university can win, and is called one; a tool is called a tool', () => {
  const r = Array.from({ length: 20 }, (_, i) => play(full, c => fan('sound')(c) || c.id === 'learning-a-whole-subject', i + 1)); assert.ok(r.some(x => x.p.id === 'school-music' && x.kind === 'University'));
  assert.equal(play(full, fan('space')).kind, 'Tool'); assert.ok(!r.some(x => x.p.id === 'school-music' && x.kind !== 'University'));
});
test('a project nobody listed takes part by itself', () => {
  const repo = { name: 'moon-base', description: 'Build a base on the moon and look at the stars', homepage: 'https://x.com', has_pages: false, created_at: '2027-01-05T00:00:00Z', topics: [] }, l = R.tiles([...R.FALLBACK, repo]);
  const { said } = play(l, fan('space')); assert.ok(P.rank(l, said).slice(0, 12).some(x => x.p.id === 'moon-base'));
});
test('never Destroy Herbalife India, whatever is swiped, however often something else is asked for', () => {
  const { said } = play(list, fan('tools')), shown = []; for (let i = 0; i < list.length - 1; i++) { const { p } = P.suggest(list, said, shown); assert.notEqual(p.id, 'destroyherbalifeindia'); assert.ok(!shown.includes(p.id)); shown.push(p.id); }
  assert.notEqual(P.suggest(list, said, shown).p.id, 'destroyherbalifeindia');
});
test('the reason names what was really liked', () => {
  const r = play(list, fan('space')); assert.match(r.why, /^Because you said yes to “/); for (const [, s] of r.why.matchAll(/“(.+?)”/g)) assert.ok(r.said.some(([id, a]) => a && P.CARDS.find(c => c.id === id).say === s), s);
  assert.match(play(list, () => false).why, /said no to everything/); assert.equal(play(list, () => false).said.filter(a => a[1]).length, 0);
});
test('every card has a drawing, two or three short lines, and a topic that exists', () => {
  const toys = fs.readFileSync(__dirname + '/../toys.js', 'utf8'), ids = new Set(R.SECTIONS.map(s => s.id)); assert.equal(new Set(P.CARDS.map(c => c.id)).size, P.CARDS.length);
  for (const c of P.CARDS) { assert.ok(toys.includes(`function ${c.art}(`), c.art); assert.ok(c.lines.length <= 3 && c.say.length <= 26, c.say); for (const t of Object.keys(c.topics)) assert.ok(ids.has(t), t); assert.ok(list.some(p => P.about(c, p) > .3), c.say + ' leads nowhere'); }
});
