// Decides which GitHub repos appear on the page, and what two words describe each one.
// No DOM in here, so test/repos.test.js can run it in Node.
(function (root) {
  const USER = 'amogh-code';

  // From this date a repo with GitHub Pages switched on counts as having a link,
  // even if its Website field is empty. Older repos need the Website field filled in.
  const PAGES_COUNT_FROM = '2026-12-23';

  // Never shown. (3dprintsindia: its link was dead on 2026-12-23.)
  const HIDDEN = [USER + '.github.io', '3dprintsindia'];

  // Projects that live on their own address, or in a folder of another repo. Their write-ups are in sites/.
  const SITES = [
    { name: 'theask', homepage: 'https://www.theask.club/' },
    { name: 'miyog', homepage: 'https://miyog.si/' },
    { name: 'destroyherbalifeindia', homepage: 'https://destroyherbalifeindia.online/' },
    { name: 'crease', homepage: 'https://amogh-code.github.io/ask-university/crease/', created_at: '2026-12-26T14:20:00Z' },
  ];

  const { GROUPS, SECTIONS, FEATURED, CHECKED, BORN, AZ } = typeof module !== 'undefined' ? require('./sections.js') : root.Sections;
  const LISTED = new Map(SECTIONS.flatMap(s => s.rows.map(([name, title, words, line, art], i) => [name, { section: s.id, i, of: s.rows.length, title, words, line, art }])));

  // Art for everything else, dealt down the page.
  const ART = ['dots', 'echo', 'bricks', 'slices', 'needles', 'tug', 'cards', 'seesaw'];
  const SHORT = ['dots', 'needles', 'cards']; // hard to read with a long name in them

  // Shown at once, and kept if GitHub can't be reached: everything in sections.js.
  const FALLBACK = [...LISTED.keys()].filter(n => !SITES.some(s => s.name === n)).map(name => ({
    name, description: '', homepage: `https://${USER}.github.io/${name}/`, has_pages: true, created_at: BORN[name] || PAGES_COUNT_FROM, pushed_at: '', topics: [],
  }));

  const STOP = new Set(('a an the and or but of for to in on at by with from into onto your you my our their his her its it i we they ' +
    'this that these those is are was be been do does did has have had can could will would should just only very really any every some all ' +
    'as so if then than when where what which who how not no new built made using use uses used make makes get gets via up out one ' +
    'app website web site page project tool simple personal repo repository literally says down little small based').split(' '));

  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function wordsIn(name) {
    return name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[^A-Za-z0-9]+/).filter(Boolean);
  }

  function title(name) {
    const w = wordsIn(name);
    return cap(w.map(x => (/^[A-Z0-9]+$/.test(x) ? x : x.toLowerCase())).join(' ')) || name;
  }

  // project.json in a repo can name its own two words. Anything else is ignored.
  const isTwo = s => typeof s === 'string' && s.length < 40 && s.trim().split(/\s+/).length === 2;

  // Tool footers that end up in READMEs are not part of the story.
  const CREDIT = /co-?authored-by|\bgenerated (with|by)\b/i;

  function twoWords(repo) {
    // A repo can choose its own words with a topic such as "is-exam-countdown".
    const topic = (repo.topics || []).find(t => /^is-[a-z0-9]+-[a-z0-9]+$/.test(t));
    if (topic) return cap(topic.slice(3).replace('-', ' '));

    const own = wordsIn(repo.name).join('').toLowerCase();
    const useful = text => (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’]*/gu) || [])
      .filter(w => !STOP.has(w.toLowerCase()) && w.length > 1 && w.toLowerCase() !== own);

    // First sentence of the description that has two words worth saying.
    for (const part of (repo.description || '').split(/[.!?;:(]/)) {
      const w = useful(part);
      if (w.length >= 3 && /[^s]s$/.test(w[0])) w.shift(); // "Tracks onion prices" says more as "Onion prices"
      if (w.length >= 2) return cap((w[0] + ' ' + w[1]).toLowerCase());
    }
    const w = useful(wordsIn(repo.name).join(' '));
    if (w.length >= 2) return cap(w.slice(-2).join(' ').toLowerCase());
    return 'Try it';
  }

  function link(repo) {
    const site = (repo.homepage || '').trim();
    if (site) {
      try {
        const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(site) ? site : 'https://' + site);
        // The Website field is often filled in before Pages is switched on. Until then the link is dead.
        const own = url.hostname === `${USER}.github.io` && url.pathname.split('/')[1].toLowerCase() === repo.name.toLowerCase();
        if (own && !repo.has_pages) return null;
        if (/^https?:$/.test(url.protocol)) return url.href;
      } catch (e) { /* not a usable address */ }
    }
    if (repo.has_pages && repo.created_at >= PAGES_COUNT_FROM) return `https://${USER}.github.io/${repo.name}/`;
    return null;
  }

  const first = text => (text.match(/^.*?[.!?](?=\s+["“‘(]?\p{Lu}|\s*$)/u) || [text])[0].trim();
  const bare = s => s.trim().toLowerCase().replace(/^the /, ''), same = (a, b) => bare(a) === bare(b); // two words that only repeat the name say nothing new
  const text = v => (typeof v === 'string' && v.trim() && !CREDIT.test(v) ? v.trim() : '');

  // One sentence that says what the thing is.
  function oneLine(repo, d, k) {
    if (k) return k.line;
    return text(d.line).slice(0, 140) || first(text([].concat(d.what)[0]) || text(repo.description));
  }

  // Of the topics whose words turn up in a text, the one with the most. The earlier topic wins a tie.
  const guess = about => SECTIONS.map(s => ({ s, n: s.guess ? new Set((about.match(s.guess) || []).map(w => w.toLowerCase())).size : 0 })).reduce((a, b) => (b.n > a.n ? b : a), { n: 0 }).s;

  // Which section, and how high in it. A repo says so itself with "section" and "wow" (1 to 3) in project.json,
  // or with topics such as `in-space` and `wow-3`. If it says nothing, its description decides.
  function placed(repo, d, k) {
    const topics = repo.topics || [], pick = id => SECTIONS.find(s => s.id === id && id !== 'schools'); // only a whole university stands under Universities, never a tool
    const asked = pick(text(d.section).toLowerCase()) || pick((topics.find(t => /^in-/.test(t)) || '').slice(3));
    const about = [repo.name.replace(/[-_]/g, ' '), repo.description, d.words, text([].concat(d.what)[0])].filter(Boolean).join(' ');
    const section = k ? k.section : (asked || guess(about) || pick('new')).id;
    // Listed projects count as 3, 2 or 1 by where they stand, so a new one can slot in between.
    const says = Number(d.wow) || Number((topics.find(t => /^wow-[123]$/.test(t)) || '').slice(4)) || 2;
    return { section, wow: k ? 3 - Math.floor(k.i * 3 / k.of) : Math.min(3, Math.max(1, Math.round(says))), i: k ? k.i : Infinity };
  }

  // GitHub's list in, tiles out, in the order they stand on the page.
  // `details` maps a repo name to its project.json, where there is one.
  function tiles(repos, details = {}) {
    const live = repos
      .filter(r => !r.fork && !r.archived && !r.private && !HIDDEN.includes(r.name) && !(r.topics || []).includes('hide'))
      .map(r => ({ repo: r, url: link(r) }))
      .filter(x => x.url);
    const host = u => { const { hostname: h, pathname } = new URL(u); return h === `${USER}.github.io` ? h + pathname : h.replace(/^www\./, ''); }; // everything on our own Pages shares one hostname
    for (const s of SITES) if (!live.some(x => x.repo.name === s.name || host(x.url) === host(s.homepage))) live.push({ repo: { created_at: '', ...s }, url: s.homepage });

    const at = id => SECTIONS.findIndex(s => s.id === id), dealt = [];
    return live.map(({ repo, url }) => {
      const d = details[repo.name] || {}, k = LISTED.get(repo.name);
      return {
        id: repo.name, url, born: repo.created_at, ...placed(repo, d, k),
        title: k ? k.title : text(d.title).slice(0, 40) || title(repo.name),
        words: k ? k.words : isTwo(d.words) && !same(d.words, text(d.title) || title(repo.name)) ? cap(d.words.trim()) : twoWords(repo),
        line: oneLine(repo, d, k), art: k && k.art,
      };
    }).sort((a, b) => at(a.section) - at(b.section) || b.wow - a.wow || a.i - b.i || (a.born < b.born ? 1 : -1))
      .map(({ id, url, section, title, words, line, art, born, wow }, i, all) => {
        const near = [...dealt.slice(-3), ...all.slice(i + 1, i + 3).map(t => t.art)], long = title.length > 14 || /\S{10}/.test(title);
        const fits = ART.filter(x => !near.includes(x) && !(long && SHORT.includes(x)));
        const next = art || fits.sort((a, b) => dealt.lastIndexOf(a) - dealt.lastIndexOf(b))[0]; // the one seen longest ago
        dealt.push(next);
        return { id, url, section, title, words, line, art: next, born, wow };
      });
  }

  // Which repos to ask for their project.json: new ones, and listed ones that changed after CHECKED.
  // `have` says when each saved one was fetched, so a second visit asks for almost nothing.
  const stale = (repos, have = {}) => repos.filter(r => link(r) && !(have[r.name] >= r.pushed_at) && (!LISTED.has(r.name) || r.pushed_at > CHECKED)).map(r => r.name);

  // The same tiles, grouped by topic. Empty topics stay away.
  const grouped = list => SECTIONS.map(s => ({ ...s, tiles: list.filter(t => t.section === s.id) })).filter(s => s.tiles.length);

  // The titles in the menu, each with the topics that have something in them.
  const titles = list => { const full = grouped(list); return GROUPS.map(g => ({ ...g, topics: full.filter(s => s.group === g.id) })).filter(g => g.topics.length); };

  // ASK University's own list in, tiles out: a finished school stands under Universities, an unfinished one nowhere.
  const CAMPUS = `https://${USER}.github.io/ask-university/`;
  const whole = s => s && s.open === true && /^[a-z0-9-]+$/.test(s.id) && !!text(s.name) && !!text(s.subject);
  const schools = all => (Array.isArray(all) ? all : []).filter(whole).map((s, i) => ({
    id: 'school-' + s.id, school: s.id, url: `${CAMPUS}${s.id}/`, section: 'schools', title: s.name.trim(), words: s.subject.trim() + ' university', line: text(s.line), art: ['echo', 'slices', 'bricks', 'tug', 'needles', 'seesaw'][i % 6], born: '', wow: 3,
    more: [].concat(s.words || []).join(' '), near: (guess(s.subject + ' ' + [].concat(s.words || []).join(' ')) || { id: 'new' }).id,
  }));
  // Its list of tools by subject: rows that start with school|repo.
  const tools = rows => (Array.isArray(rows) ? rows.map(r => (typeof r === 'string' ? r : [r.school, r.repo || r.id].join('|'))) : String(rows || '').split('\n')).map(r => r.split('|')).filter(r => r[0] && r[1]).map(([school, repo]) => [school.split(',')[0].trim(), repo.trim()]);

  // The newest few that aren't already featured.
  const newest = (list, n) => list.filter(t => t.born && t.section !== 'schools' && !FEATURED.flat().includes(t.id)).sort((a, b) => (a.born < b.born ? 1 : a.born > b.born ? -1 : 0)).slice(0, n);

  // [['A', [tiles]], ['B', ...]]. "The Ask" is under A, and names that start with a digit share "0-9".
  function catalogue(list) {
    const key = t => t.title.replace(/^the /i, ''), by = new Map();
    for (const t of [...list].sort((a, b) => key(a).localeCompare(key(b), 'en', { sensitivity: 'base', numeric: true }))) {
      const c = key(t)[0].toUpperCase(), l = /[A-Z]/.test(c) ? c : '0-9'; if (!by.has(l)) by.set(l, []); by.get(l).push(t);
    }
    return [...by];
  }

  const api = { USER, SITES, CAMPUS, GROUPS, titles, schools, tools, guess, SECTIONS, AZ, catalogue, CREDIT, FALLBACK, FEATURED, tiles, grouped, newest, stale, twoWords, title, link, first };
  if (typeof module !== 'undefined') module.exports = api; else root.Repos = api;
})(this);
