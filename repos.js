// Decides which GitHub repos appear on the page, and what two words describe each one.
// No DOM in here, so test/repos.test.js can run it in Node.
(function (root) {
  const USER = 'amogh-code';

  // From this date a repo with GitHub Pages switched on counts as having a link,
  // even if its Website field is empty. Older repos need the Website field filled in.
  const PAGES_COUNT_FROM = '2026-12-23';

  // Never shown. (3dprintsindia: its link was dead on 2026-12-23.)
  const HIDDEN = [USER + '.github.io', '3dprintsindia'];

  // Projects that live on their own address and have no public repo here. Their write-ups are in sites/.
  // The date only decides where they sit in the list.
  const SITES = [
    { name: 'theask', homepage: 'https://www.theask.club/', created_at: '2026-11-02T00:00:00Z' },
    { name: 'miyog', homepage: 'https://miyog.si/', created_at: '2026-11-01T00:00:00Z' },
  ];

  // Hand-picked titles, words and art. `match` is tested against "name description".
  // Keep these narrow: other repos talk about memory, decisions and tests too.
  const KNOWN = [
    { match: /^foley\b/i, title: 'Foley', words: 'Noise orchestra', art: 'strings' },
    { match: /^livestage\b/i, title: 'LiveStage', words: 'Spoken slides', art: 'doodles' },
    { match: /^theask\b/i, title: 'The Ask', words: 'Question everything', art: 'questions' },
    { match: /^miyog\b/i, title: 'MIYOG', words: 'Inventing invention', art: 'curves' },
    { match: /handwrit|grapholog/i, title: 'Handwriting', words: 'Reads handwriting', art: 'slant', soon: true },
    { match: /^unsaid\b|emotional.intelligence/i, title: 'Emotional', words: 'Feelings test', art: 'eyes', soon: true },
    { match: /creative.intelligence/i, title: 'Creative', words: 'Imagination test', art: 'circles', soon: true },
    { match: /\bintelligence.test|\biq\b/i, title: 'Intelligence', words: 'Thinking test', art: 'angle', soon: true },
    { match: /bangalore|bengaluru/i, title: 'Bangalore', words: 'Traffic comedy', art: 'traffic', soon: true },
    { match: /negotiation.?gym|negotiation/i, title: 'Negotiation', words: 'Haggling gym', art: 'tug', soon: true },
    { match: /^keystone\b|habit.?architect/i, title: 'Habit', words: 'Habit builder', art: 'bricks', soon: true },
    { match: /^second-look\b|thought.?record/i, title: 'Thought', words: 'Untangles thoughts', art: 'tangle', soon: true },
    { match: /^countercheck\b|decision.{0,12}audit/i, title: 'Decision', words: 'Bias checker', art: 'seesaw', soon: true },
    { match: /^ebb\b|memory.?coach/i, title: 'Memory', words: 'Memory coach', art: 'cards', soon: true },
  ];

  // Art for everything else, dealt out in the order the repos were created.
  const ART = ['dots', 'echo', 'bricks', 'slices', 'needles', 'tug', 'cards', 'seesaw'];

  // Shown when GitHub can't be reached and nothing is cached.
  const FALLBACK = ['foley', 'livestage'].map((name, i) => ({
    name, description: '', homepage: `https://${USER}.github.io/${name}/`,
    has_pages: true, created_at: `2026-12-23T07:2${i ? 2 : 3}:00Z`, topics: [],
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

  // GitHub's list in, tiles out: live projects newest first, then the ones being built.
  // `details` maps a repo name to its project.json, where there is one.
  function tiles(repos, details = {}) {
    const live = repos
      .filter(r => !r.fork && !r.archived && !r.private && !HIDDEN.includes(r.name) && !(r.topics || []).includes('hide'))
      .map(r => ({ repo: r, url: link(r) }))
      .filter(x => x.url);
    const host = u => new URL(u).hostname.replace(/^www\./, '');
    for (const s of SITES) if (!live.some(x => x.repo.name === s.name || host(x.url) === host(s.homepage))) live.push({ repo: s, url: s.homepage });
    live
      .sort((a, b) => (a.repo.created_at < b.repo.created_at ? -1 : 1));

    const taken = new Set();
    let dealt = 0;
    const out = live.map(({ repo, url }) => {
      const k = KNOWN.find(k => !taken.has(k) && k.match.test(`${repo.name} ${(repo.description || '')}`));
      if (k) taken.add(k);
      const d = details[repo.name] || {}, chosen = (repo.topics || []).some(t => /^is-/.test(t));
      return {
        id: repo.name, url,
        title: typeof d.title === 'string' && d.title.trim() ? d.title.trim().slice(0, 40) : k && !k.soon ? k.title : title(repo.name),
        words: isTwo(d.words) ? cap(d.words.trim()) : k && !chosen ? k.words : twoWords(repo),
        art: k ? k.art : ART[dealt++ % ART.length],
      };
    }).reverse();

    for (const k of KNOWN) {
      if (k.soon && !taken.has(k)) out.push({ id: k.title, url: null, title: k.title, words: 'Coming soon', art: k.art });
    }
    return out;
  }

  const api = { USER, SITES, CREDIT, FALLBACK, tiles, twoWords, title, link };
  if (typeof module !== 'undefined') module.exports = api; else root.Repos = api;
})(this);
