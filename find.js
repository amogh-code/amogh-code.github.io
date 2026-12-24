// Search over every project. No DOM in here, so test/find.test.js can run it in Node.
(function (root) {
  const plain = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const SMALL = new Set('a an the of in on to for and or is it my me i with about something some game project thing'.split(' '));

  // One letter wrong, missing, extra, or two swapped.
  function close(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  const typo = (word, q) => q.length > 3 && (close(word, q) || (word.length > q.length && close(word.slice(0, q.length), q)));

  const kept = new WeakMap();
  function words(t, topic) {
    if (!kept.has(t)) kept.set(t, [[plain(t.title), 10], [plain(t.words), 6], [[...plain(topic.name), ...plain(topic.short)], 5], [plain(t.line), 4], [plain(topic.tags), 3], [plain(t.id + ' ' + (t.more || '')), 2]]);
    return kept.get(t);
  }

  /** Every word typed has to be found somewhere. Names count most, then the two words, the topic and the line. */
  function find(tiles, topics, q) {
    let asked = plain(q); const big = asked.filter(w => !SMALL.has(w)); if (big.length) asked = big;
    if (!asked.length) return [];
    const of = Object.fromEntries(topics.map(s => [s.id, s]));
    return tiles.map((t, i) => {
      let sum = 0;
      for (const w of asked) {
        let best = 0;
        for (const [list, worth] of words(t, of[t.section])) for (const x of list) best = Math.max(best, x === w ? worth + 2 : x.startsWith(w) ? worth : typo(x, w) ? worth / 4 : 0);
        if (!best) return null;
        sum += best;
      }
      return { t, i, sum };
    }).filter(Boolean).sort((a, b) => b.sum - a.sum || a.i - b.i).map(x => x.t);
  }

  if (typeof module !== 'undefined') module.exports = find; else root.find = find;
})(this);
