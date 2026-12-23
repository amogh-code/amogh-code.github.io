# All my cool projects

Built by Amogh Sai Krishnan. Open it: https://amogh-code.github.io/

The page asks GitHub for my public repos each time it opens. A repo with a working link gets a tile, two words, and its own page. Nothing here needs editing when a new project goes up.

## Getting on the page

A repo appears when all of these are true:

- It is public, not a fork and not archived.
- Its **Website** field is filled in. For repos made from 23 December 2026 on, GitHub Pages being switched on is enough.
- It doesn't have the topic `hide`.

Add a `project.json` to the repo's root to fill in its page. Without one, the page uses the README.

```json
{
  "title": "Foley",
  "words": "Noise orchestra",
  "what": ["What it is, who it is for, what is unusual about it."],
  "use": ["First step.", "Second step."],
  "built": ["How it works inside, and the hard parts."],
  "stack": [{ "name": "Web Audio API", "why": "plays every sound" }],
  "research": [{ "text": "What was learned.", "source": "Author, Title, year", "url": "https://..." }],
  "limits": ["What it can't do yet."]
}
```

`words` must be exactly two words. If it's missing, two words are picked from the repo's description. A topic such as `is-exam-countdown` also sets them.

## Files

| File | Job |
| --- | --- |
| `repos.js` | Which repos appear, their words, and which drawing they get |
| `data.js` | Fetches the repo list, `project.json` and README, and remembers them in the browser |
| `toys.js` | The drawings. Each is a small canvas toy that reacts to the pointer |
| `tile.js` | Puts a toy on the page and runs it only while it is on screen |
| `ball.js` | The "o" in "cool". Throw it |
| `home.js`, `about/` | The main page, and the page for one project |

No build step, no dependencies, no server. GitHub allows 60 list requests an hour from one network without signing in. Past that, visitors see the list their browser saved, or the built-in one.

## Tests

```
node --test test/repos.test.js
NODE_PATH=$(npm root -g) node test/browser.test.js   # needs playwright
```

Typefaces: Familjen Grotesk, Anton, Kalam, La Belle Aurore, Modak, Shrikhand, Dela Gothic One and Bowlby One, all under the SIL Open Font License.
