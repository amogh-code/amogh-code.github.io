// "I'm bored": which card comes next, and what to suggest at the end. Runs on the device, from the same list the page has.
// No DOM in here, so test/bored.test.js can run it in Node.
(function (root) {
  // Words on the card (a / starts a new line), drawing, how much each topic is about it (0 to 1), and word beginnings that give a project away.
  // `wide` cards come first. A new project needs nothing here: its topic and its own words place it.
  const CARDS = [
    ['Taking/things/apart', 'bricks', { computers: .8, lab: .6, earth: .3 }, 'machine chip inside switch unplug cell', 1],
    ['The/night/sky', 'dots', { space: 1 }, 'star satellite sky planet moon telescope', 1],
    ['Arguing/for fun', 'seesaw', { philosophy: .9, power: .6 }, 'haggl opponent negotiat bargain why vote', 1],
    ['Why/people/lie', 'eyes', { mind: .9, tests: .5 }, 'feeling thought handwriting secret psycholog', 1],
    ['A really/good/puzzle', 'cards', { maths: 1, computers: .5, tests: .3 }, 'proof pattern maths logic', 1],
    ['Loud/music', 'strings', { sound: .9 }, 'music raga sing sound note', 1],
    ['Being/in charge', 'tug', { power: 1 }, 'run policies decide bank steer', 1],
    ['Wild/animals', 'slices', { earth: .9 }, 'animal species moth creature bod wildlife', 1],
    ['Knowing/who/I am', 'tangle', { tests: 1, mind: .6 }, 'test yourself mind own', 1],
    ['Really/old/stories', 'echo', { learn: .6, india: .4 }, 'history past years ancient ashoka century', 1],
    ['Making/things/myself', 'doodles', { tools: 1, sound: .4 }, 'paint build picture draw sew make free', 1],
    ['Indian/trains', 'traffic', { india: 1 }, 'train india bengaluru auto diwali', 1],

    ['Living/on Mars', 'slices', { space: .6 }, 'mars colony'],
    ['Things/that go/boom', 'echo', { lab: .6, space: .4 }, 'asteroid smash reaction chemi break explo'],
    ['Aliens', 'eyes', { space: .8 }, 'planet starlight exoplanet'],
    ['Rockets', 'strings', { space: .7 }, 'mission saturn rocket orbit'],
    ['Playing/god', 'angle', { earth: .5, space: .4 }, 'gravity nature evolv evolution grow world universe seed'],
    ['The smell/of rain', 'dots', { earth: .5, india: .3 }, 'rain monsoon drought climate weather'],
    ['The deep/blue sea', 'slices', { earth: .5 }, 'ocean sea bottle current'],
    ['Rivers', 'curves', { india: .5, earth: .4 }, 'river dam water'],
    ['Strange/creatures', 'eyes', { earth: .7 }, 'breed evolv evolution moth bod animal'],
    ['Tiny/things', 'needles', { lab: .5, earth: .3 }, 'cell molecule atom ant tablet tiny'],
    ['Disasters', 'tug', { power: .3, earth: .3 }, 'virus outbreak drought asteroid breaks pandemic extinct'],
    ['Good/food', 'bricks', { india: .4 }, 'food dinner thali cook farm'],
    ['Money', 'echo', { power: .8 }, 'money bank tariff price bill econom business'],
    ['Elections', 'seesaw', { power: .7 }, 'vote voting election countr politic'],
    ['Getting/a bargain', 'tug', { power: .5 }, 'haggl bargain negotiat price'],
    ['Bad/drivers', 'traffic', { india: .7 }, 'drive auto traffic'],
    ['Secrets', 'eyes', { computers: .5 }, 'privacy private secret birthday tamper record'],
    ['Breaking/stuff', 'slices', { computers: .4, lab: .3 }, 'smash break tamper lose piece broken'],
    ['Robots', 'bricks', { computers: .8 }, 'machine breed evolv robot walks'],
    ['A neat/spreadsheet', 'cards', { computers: .4, tools: .5 }, 'spreadsheet table column decision list data'],
    ['Building/worlds', 'angle', { computers: .5 }, 'world land town seed colony simulation'],
    ['Pure/luck', 'seesaw', { maths: .8 }, 'chance random luck number probab'],
    ['Numbers', 'needles', { maths: 1 }, 'number maths equation sum count'],
    ['Shapes', 'angle', { maths: .7 }, 'cut turn move stretch shape geometry equation'],
    ['Mixing/potions', 'circles', { lab: 1 }, 'chemi reaction bottle experiment molecule'],
    ['Medicine', 'strings', { lab: .5 }, 'medic tablet virus health drug disease anatom'],
    ['Big/questions', 'questions', { philosophy: 1 }, 'idea why faith meaning ethic'],
    ['Inventing/things', 'curves', { philosophy: .3, tools: .5, computers: .3 }, 'invent creativ design build engineer'],
    ['Asking/why', 'questions', { philosophy: .8, mind: .4 }, 'why asking explain'],
    ['Other/people’s/feelings', 'tangle', { mind: .4, tests: .3 }, 'feeling emotion people ira'],
    ['Magic/tricks', 'cards', { mind: .5 }, 'magic trick miss attention'],
    ['Being/right', 'seesaw', { tests: .3, mind: .3 }, 'sure confiden wrong mistake bias'],
    ['Doing it/tomorrow', 'tangle', { mind: .4 }, 'procrastinat delay put habit'],
    ['Better/habits', 'bricks', { mind: .5, learn: .3 }, 'habit skill sleep learn'],
    ['Messy/handwriting', 'slant', { tests: .4 }, 'handwriting write letter'],
    ['Remembering/everything', 'dots', { learn: .8 }, 'memory remember recall forget palace'],
    ['Passing/exams', 'needles', { learn: .7, mind: .2 }, 'exam study learn marks textbook'],
    ['Teaching/someone', 'doodles', { learn: .6 }, 'teach learn explain fraction student'],
    ['Sleeping/in', 'curves', { learn: .3 }, 'sleep night dream'],
    ['Maps', 'circles', { learn: .3, india: .3 }, 'countr map place world'],
    ['Where words/come from', 'slant', { sound: .6, india: .3 }, 'word language script letter'],
    ['Singing/in the/shower', 'strings', { sound: .7 }, 'music raga sing song note voice'],
    ['Talking/too much', 'doodles', { sound: .6 }, 'talk speech ask say voice'],
    ['Drawing', 'doodles', { tools: .5, sound: .2 }, 'paint draw picture trace art chalk'],
    ['Festivals', 'circles', { india: .6 }, 'diwali festival calendar religio'],
    ['Learning/a whole/subject', 'dots', { schools: 1, learn: .4 }, 'university school subject'],
  ].map(([text, art, topics, stems, wide], i) => ({ i, id: text.replace(/[\/ ]+/g, '-').toLowerCase(), lines: text.split('/'), say: text.replace(/\//g, ' '), art, topics, stems: stems.split(' '), wide: !!wide }));

  const LEAST = 10, MOST = 20, NEVER = ['destroyherbalifeindia'];
  const plain = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const kept = new WeakMap(), wordsOf = p => { if (!kept.has(p)) kept.set(p, plain([p.title, p.words, p.line, p.more].join(' '))); return kept.get(p); };

  /** How much a card is about a project, 0 to 1: its topic, and whether its own words say so. A university counts under the topic nearest to its subject. */
  const known = new WeakMap(); // worked out once for each project, so a swipe never waits
  function about(card, p) {
    let row = known.get(p); if (!row) known.set(p, row = []); if (row[card.i] !== undefined) return row[card.i];
    const topic = Math.max(card.topics[p.section] || 0, p.near ? card.topics[p.near] || 0 : 0);
    return (row[card.i] = Math.min(1, .6 * topic + (wordsOf(p).some(w => card.stems.some(s => w.startsWith(s))) ? .45 : 0)));
  }
  const yes = (card, p) => .25 + .65 * about(card, p); // the chance that someone who would love this project says yes to this card
  const spread = p => (p <= 0 || p >= 1 ? 0 : -p * Math.log(p) - (1 - p) * Math.log(1 - p));

  /** What suits these answers, best first. `answers` is [[card id, true or false], ...]. */
  function rank(list, answers) {
    const said = answers.map(([id, a]) => [CARDS.find(c => c.id === id), a]).filter(([c]) => c);
    const all = list.filter(p => !NEVER.includes(p.id)).map(p => ({ p, log: .12 * (p.wow || 2) + said.reduce((n, [c, a]) => n + Math.log(a ? yes(c, p) : 1 - yes(c, p)), 0) }));
    const top = Math.max(...all.map(x => x.log)), sum = all.reduce((n, x) => n + Math.exp(x.log - top), 0);
    return all.map(x => ({ p: x.p, share: Math.exp(x.log - top) / sum })).sort((a, b) => b.share - a.share);
  }

  /** The next card, or null when there is a winner. The first few are broad; after that, the card that tells the most about what is still in the running. */
  function next(list, answers, random = Math.random) {
    const n = answers.length, ranked = rank(list, answers); if (n >= MOST || !ranked.length) return null;
    if (n >= LEAST && (ranked.length < 2 || (ranked[0].share > .22 && ranked[0].share > 1.7 * ranked[1].share))) return null;
    const used = new Set(answers.map(a => a[0])), left = CARDS.filter(c => !used.has(c.id)), wide = left.filter(c => c.wide), from = n < 6 && wide.length ? wide : left;
    const last = answers.length && CARDS.find(c => c.id === answers[n - 1][0]);
    if (!n) return wide[Math.floor(random() * wide.length)]; const worth = c => {
      let p = 0, inside = 0; for (const x of ranked) { const q = yes(c, x.p); p += x.share * q; inside += x.share * spread(q); }
      return (spread(p) - inside) * (.75 + .5 * random()) * (last && last.art === c.art ? .6 : 1); // a little luck, so no two games are the same
    };
    return from.map(c => [worth(c), c]).sort((a, b) => b[0] - a[0])[0][1];
  }

  /** One suggestion. `shown` are the ids already turned down; the next one comes from another topic if it can. */
  function suggest(list, answers, shown = []) {
    const ranked = rank(list, answers), fresh = ranked.filter(x => !shown.includes(x.p.id)), from = fresh.length ? fresh : ranked;
    const seen = new Set(list.filter(p => shown.includes(p.id)).map(p => p.section)), best = from.map(x => [x.share * (seen.has(x.p.section) ? .35 : 1), x.p]).sort((a, b) => b[0] - a[0])[0];
    if (!best) return null; const p = best[1];
    const liked = answers.filter(a => a[1]).map(([id]) => CARDS.find(c => c.id === id)).filter(Boolean).map(c => [about(c, p), c]).filter(x => x[0] >= .35).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => `“${x[1].say}”`);
    return { p, kind: p.section === 'schools' ? 'University' : 'Tool', why: liked.length ? `Because you said yes to ${liked.join(' and ')}.` : answers.some(a => a[1]) ? 'Nothing you picked points here. That’s the fun of it.' : 'You said no to everything, so here is a wild guess.' };
  }

  const api = { CARDS, LEAST, MOST, about, rank, next, suggest };
  if (typeof module !== 'undefined') module.exports = api; else root.Pick = api;
})(this);
