// Talks to GitHub: the list of repos, and each one's project.json (or README).
(function () {
  const here = new URL('.', document.currentScript.src);
  const LIST = 'repos-v2', MORE = 'details-v3', WHEN = 'asked-v1', FRESH = 10 * 60e3;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } };

  // Walking between pages reuses the list for ten minutes, because GitHub answers only 60 times an hour. A reload always asks.
  async function list() {
    const nav = performance.getEntriesByType('navigation')[0], old = read(LIST);
    if (old && Date.now() - read(WHEN) < FRESH && !(nav && nav.type === 'reload')) return old;
    const all = [];
    for (let page = 1; page < 6; page++) {
      const r = await fetch(`https://api.github.com/users/${Repos.USER}/repos?per_page=100&sort=created&page=${page}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) throw new Error('GitHub answered ' + r.status);
      const batch = await r.json(); all.push(...batch);
      if (batch.length < 100) break;
    }
    const slim = all.map(({ name, description, homepage, has_pages, fork, archived, private: p, created_at, pushed_at, topics }) => ({ name, description, homepage, has_pages, fork, archived, private: p, created_at, pushed_at, topics }));
    save(LIST, slim); save(WHEN, Date.now());
    return slim;
  }

  const file = (repo, path) => fetch(`https://raw.githubusercontent.com/${Repos.USER}/${encodeURIComponent(repo)}/HEAD/${path}`).then(r => (r.ok ? r.text() : null));

  const story = repo => (Repos.SITES.some(s => s.name === repo) ? fetch(new URL(`sites/${repo}.json`, here)).then(r => (r.ok ? r.text() : null)) : file(repo, 'project.json'));
  async function detail(repo) {
    try { const t = await story(repo), d = t && JSON.parse(t); return d && typeof d === 'object' && !Array.isArray(d) ? d : null; } catch (e) { return null; }
  }
  // Asks only the repos that are new or have changed, and remembers what they said and when.
  async function details(repos) {
    const old = read(MORE) || {}, have = Object.fromEntries(Object.entries(old).map(([n, d]) => [n, d.at]));
    await Promise.all(Repos.stale(repos, have).map(async n => {
      const { title, words, line, section, wow, what } = (await detail(n)) || {};
      old[n] = { title, words, line, section, wow, what: [].concat(what)[0], at: repos.find(r => r.name === n).pushed_at };
    }));
    save(MORE, old);
    return old;
  }

  window.Data = { list, detail, details, readme: repo => file(repo, 'README.md').catch(() => null), savedList: () => read(LIST), savedDetails: () => read(MORE) || {} };
})();
