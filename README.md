# All my cool projects

Built by Amogh Sai Krishnan. Open it: https://amogh-code.github.io/

The page asks GitHub for my public repos each time it opens. A repo with a working link gets a tile, two words, one line, a section, and its own page. Nothing here needs editing when a new project goes up.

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
  "line": "Record any sound and get 15 seconds of music made only from it.",
  "section": "sound",
  "wow": 2,
  "what": ["What it is, who it is for, what is unusual about it."],
  "pictures": [{ "src": "shots/spoon.png", "say": "A few words" }],
  "use": ["First step.", "Second step."],
  "built": ["How it works inside, and the hard parts."],
  "stack": [{ "name": "Web Audio API", "why": "plays every sound" }],
  "research": [{ "text": "What was learned.", "source": "Author, Title, year", "url": "https://..." }],
  "limits": ["What it can't do yet."],
  "know": ["One true thing.", "One surprising thing.", "One thing to tell a friend."]
}
```

The page opens with the project running in a small window. Only first sentences show, and the rest folds away. `src` is relative to the project's live link.

`words` must be exactly two words. If it's missing, two words are picked from the repo's description. A topic such as `is-exam-countdown` also sets them.

## Titles

The menu shows five titles and A to Z. Each title has a page with one row for each topic inside it. They are `GROUPS` in `sections.js`, and every topic says which one it belongs to with `group`, so a new project that finds its topic is already under a title.

| Title | On a phone | Topics |
| --- | --- | --- |
| Know yourself | You | Tests of you, Psychology, Philosophy, Learning and memory |
| Universities | Universities | ASK University and its finished schools, nothing else |
| Maths and science | Science | Maths, Science lab, Computers |
| The world | World | Life and Earth, Space, Money and power, India |
| Make and play | Make | Sound and language, Tools, Startups, Everything else |

A topic with nothing in it stays away.

## Universities

Only whole universities stand here. The page reads https://amogh-code.github.io/ask-university/js/schools.js on each visit and shows the schools with `open: true` whose own page answers. So opening a school there puts it here, with nothing to edit. No project can place itself under Universities, whatever its `project.json` says. Tools that go with a subject stand apart, beside them, and come from `js/live-projects.js` in the same place. If neither file can be read, the last saved copy is used, and without one only ASK University shows.

## I'm bored

`bored/` is a deck of cards to swipe: right for yes, left for no. After 10 to 20 cards it suggests one project or university and says why. It runs on the visitor's device and sends nothing anywhere. `bored/pick.js` holds the cards and the scoring. A new project needs nothing: its topic, its words and its line decide which cards point to it. To add a card, add a row to `CARDS`.

## Topics and order

`section` is one of these. Pick the one a visitor would look in first. Each has its own page, such as https://amogh-code.github.io/in/psychology/, with the best three on top. The best five show on its title's page.

| `section` | Heading | Goes here |
| --- | --- | --- |
| `tests` | Tests of you | the visitor finds out something about themselves |
| `mind` | Psychology | biases, habits, attention, feelings, decisions |
| `philosophy` | Philosophy | big questions, ethics, meaning, how we know things |
| `maths` | Maths | proofs, numbers, chance, randomness, everyday maths |
| `learn` | Learning and memory | remembering, studying, teaching, history |
| `computers` | Computers | chips, algorithms, files, privacy and proofs, models trained on data, generated worlds |
| `lab` | Science lab | chemistry, medicine, drug design, physics, experiments you run |
| `earth` | Life and Earth | cells, evolution, animals, the body, climate, oceans |
| `space` | Space | planets, stars, satellites, the sky |
| `power` | Money and power | economics, elections, governing, bargaining |
| `india` | India | trains, rivers, food, scripts, anything about how the country runs |
| `sound` | Sound and language | music, voice, messages by sound, words |
| `startups` | Startups | a real product or company |
| `tools` | Tools | something you'd use for a real problem |

`wow` is how high the project stands in its section. Be strict, most things are a 2.

- `3`: a whole world or a real simulation, runs on real data, and makes people say "how is this in a browser?"
- `2`: a strong, polished thing with one great idea
- `1`: small, quick or plain

`words` are exactly two words that say what the thing is: "Mars colony", "Voting systems", "Asteroid defence". A stranger should get it without opening it. Not a riddle, and not the name again.

`line` is one sentence, under 90 characters, that tells a stranger what the thing is and what they do in it. "Take one species out of a real food web and watch what falls with it." Not a slogan, and not the name again.

Topics work too: `in-sound` and `wow-2`. With neither, the description decides, and if that says nothing the project waits in "Everything else". "Just landed" on the front page is the newest five by date and needs no editing.

What is featured, and the order, words and line of everything listed so far, are set by hand in `sections.js`, and win over a project's own `project.json` on this page. A topic fits one laptop screen up to about 12 projects. A test fails past that: split the topic.

## Files

| File | Job |
| --- | --- |
| `sections.js` | What is featured, the titles, the topics, who each is for, and the order. Move a row to move a project |
| `page.js` | The front page, the title and topic pages, Universities and A to Z. Moving between them never reloads |
| `me/` | The small pixel person: `me.js` moves it, `lines.js` holds the jokes, `me.png` the drawings and `cast.js` where each one sits |
| `index.html`, `a-to-z/`, `in/` | Written by `make-pages.mjs`. After changing a topic or the page frame, run `node make-pages.mjs` |
| `bored/` | The swipe deck: `pick.js` decides, `bored.js` moves the cards |
| `find.js` | Search over every project. Forgives a typo |
| `repos.js` | Which repos appear, their words and line, and where a new one lands |
| `data.js` | Fetches the repo list, `project.json` and README, and remembers them in the browser |
| `toys.js` | The drawings. Each is a small canvas toy that reacts to the pointer |
| `tile.js` | Puts a toy on the page and runs it only while it is on screen |
| `ball.js` | The "o" in "cool". Throw it |
| `sites/` | Write-ups for projects that live on their own address (listed in `SITES` in `repos.js`) |
| `signature.js` | The orange dot, the name and the ending that every project shares. One script tag adds it |
| `design/` | Shows the shared marks on six different worlds. The written guide is `design/DESIGN.md` |
| `about/` | The page for one project |

No build step, no dependencies, no server. GitHub allows 60 list requests an hour from one network without signing in, so the list is kept for ten minutes and only new or changed repos are asked for their `project.json`. Past the limit, visitors see the list their browser saved, or the built-in one.

## Tests

```
node --test test/repos.test.js test/find.test.js test/bored.test.js
NODE_PATH=$(npm root -g) node test/browser.test.js            # needs playwright
NODE_PATH=$(npm root -g) node test/browser.test.js bored move # only these parts, listed at the top of the file
```

Typefaces: Familjen Grotesk, Anton, Kalam, La Belle Aurore, Modak, Shrikhand, Dela Gothic One and Bowlby One, plus Italiana, Jost, Rakkas, Rozha One, Silkscreen and Grandstander in `design/`, all under the SIL Open Font License.

## Start pages

`start/` writes the start page of each project from one short file in `start/specs/`. `node start/make.mjs REPO FOLDER_WITH_THE_REPOS` rebuilds one, and leaving REPO out rebuilds all.
