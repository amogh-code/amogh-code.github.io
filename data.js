// Talks to GitHub: the list of repos, and each one's project.json (or README).
(function () {
  const here = new URL('.', document.currentScript.src);
  const LIST = 'repos-v1', MORE = 'details-v2';
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } };

  async function list() {
    const all = [];
    for (let page = 1; page < 6; page++) {
      const r = await fetch(`https://api.github.com/users/${Repos.USER}/repos?per_page=100&sort=created&page=${page}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) throw new Error('GitHub answered ' + r.status);
      const batch = await r.json(); all.push(...batch);
      if (batch.length < 100) break;
    }
    const slim = all.map(({ name, description, homepage, has_pages, fork, archived, private: p, created_at, topics }) => ({ name, description, homepage, has_pages, fork, archived, private: p, created_at, topics }));
    save(LIST, slim);
    return slim;
  }

  const file = (repo, path) => fetch(`https://raw.githubusercontent.com/${Repos.USER}/${encodeURIComponent(repo)}/HEAD/${path}`).then(r => (r.ok ? r.text() : null));

  const story = repo => (Repos.SITES.some(s => s.name === repo) ? fetch(new URL(`sites/${repo}.json`, here)).then(r => (r.ok ? r.text() : null)) : file(repo, 'project.json'));
  async function detail(repo) {
    try { const t = await story(repo), d = t && JSON.parse(t); return d && typeof d === 'object' && !Array.isArray(d) ? d : null; } catch (e) { return null; }
  }
  async function details(names) {
    const out = {};
    await Promise.all(names.map(async n => { const d = await detail(n); if (d) out[n] = d; }));
    // Only what the main page needs. A project's own page always asks for the whole story.
    save(MORE, { ...read(MORE), ...Object.fromEntries(Object.entries(out).map(([n, { title, words, line, section, wow, what }]) => [n, { title, words, line, section, wow, what: [].concat(what)[0] }])) });
    return out;
  }

  window.Data = { list, detail, details, readme: repo => file(repo, 'README.md').catch(() => null), savedList: () => read(LIST), savedDetails: () => read(MORE) || {} };
})();
