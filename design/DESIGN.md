# The orange dot: Amogh's design language

See it and play with it: https://amogh-code.github.io/design/

**The idea.** Every project looks completely different. Five small marks repeat. People recognise the marks, so the rest is free to be wild.

## The five marks

1. **The dot.** Solid `#FF5A1F`, 26 px wide, 18 px from the bottom and left edges. It can be grabbed and thrown. It bounces and comes home. No glow, gradient or highlight.
2. **The name.** Beside the dot: a small white door, "All my cool projects", to https://amogh-code.github.io/ with a pixel Amogh who looks over it, and "Built by Amogh Sai Krishnan" under it
3. **One big sentence.** Inside the project, the first screen is one sentence that invites a touch: "Pull the moon." "Flip a switch." The thing it names is right there and works.
4. **Weight.** Whatever you touch lags, overshoots and settles. Heavy things are slower.
5. **The ending.** "Now you know:" and three plain lines.

Always respect reduced motion.

## Very visual, very little text

- Show it, don't write it. If a picture, a toy or a number can say it, delete the sentence.
- At most one short line beside any visual. No paragraphs on the first screen, and no walls of text anywhere.
- Method, sources and limits still exist, but folded away until someone opens them.
- The same goes for the project's page on the home site. `project.json` fills it (see JOIN.md): first sentences show, the rest folds. Add `pictures`, three to six of them, each with a few words.

## The start page

Every project opens on a page that explains it, so nobody has to work out what to do. It is `index.html`; the project itself is `play.html` beside it and loads only when someone presses Start.

In this order:

1. **Name, one plain sentence, a real picture of it running, Start,** and three facts: time needed, phone or laptop, one more.
2. **What is it?** Asked as a real question, answered in two or three short lines. Beside it, **one guess** the visitor makes and then sees answered.
3. **Our take.** One big sentence, one supporting line.
4. **What you do.** Three steps, each with a real picture. On a laptop they swap when you point at them. On a phone you swipe.
5. **Good to know.** What is real, what it can't do.
6. **Start** again.

Teach the idea and how to use the thing. Leave the technology out. Write for someone who has never heard of the subject.

Phone and laptop are designed separately: take the pictures on both sizes, keep Start under the thumb, and let Enter start it on a laptop. The page uses the project's own fonts, colours and edges.

To make one: add `start/specs/REPO.mjs` in the home page repo (copy a neighbour), put the pictures in the project as `start/hero.webp`, `start/1.webp` and so on, plus `-p` versions for phones, then run `node start/make.mjs REPO`. Old links with a `?` or `#` go straight to `play.html`. Add `"play": "play.html"` to `project.json`.

## Add it (one line)

```html
<script src="https://amogh-code.github.io/signature.js" defer></script>
```

That does marks 1 and 2, and gives you tools for 4. At the end of the page:

```html
<now-you-know>
  <p>One true thing.</p>
  <p>One surprising thing.</p>
  <p>One thing to tell a friend.</p>
</now-you-know>
```

| You want | Use |
|---|---|
| The dot to bounce off something | `data-solid` on it. It gets an `amogh:hit` event |
| A button that squashes and springs | `data-touch` on it |
| Anything to move with weight | `Amogh.spring({ from, to, onUpdate })`, or CSS `var(--amogh-spring)` over `var(--amogh-spring-time)` |
| A game or full-screen view without the name | `Amogh.tuck()` during play, `Amogh.tuck(false)` on menus. The dot stays |
| Controls already live bottom left | Move them. If you can't, `data-corner="right"` on the script |
| Wrong text colour | `data-ink="light"` or `"dark"` on the script |
| The page already shows the name | `data-credit="off"` on the script, or better, remove your own |

Offline or single-file builds: copy `signature.js` into the project. It has no dependencies.

Already built a project? Add the line, delete your own credit and home link, check nothing sits in the bottom-left 230 x 60 px, then write the big sentence and the three lines.

## Choosing a world nobody has used

Take the look from the subject, never from a web template. Ask what the thing is made of, what its experts draw it on, and what a poster for it looked like before computers. Pick the odd answer. Then check this list and stay away from it:

| Project | Look |
|---|---|
| Home page | White, black text, thick outlines |
| Foley | Black, hairlines |
| LiveStage | Green chalkboard, chalk lettering |
| Countercheck | Green ledger paper |
| Ebb | Nautical chart |
| Unsaid | Warm and cold air through a round lens |
| Second Look | Mist, aubergine, yellow marker |
| Keystone | Arch and timber |
| Extinction web | Blue cyanotype prints |
| River Ledger | Plaster relief model |
| Climate wheel | Highway signs, driver's view |
| Mars colony | Buried cutaway |
| Mission Architect | White studio, photoreal planets |
| Universe Tuner | Turquoise transistor radio |
| Evolution Arena | Blue athletics track, pink sky, vinyl animals |
| Trade War Board | Admiralty sea chart |
| Sky tonight | Night ribbon |
| Bangalore | Realistic 3D city |
| Language time machine | Dyed silk ribbons on a celadon wall |
| Lattu | Lacquered wood on marigold, bands of red, green and blue |
| Retort | Lit white lab wall over a black stone bench, reagent-bottle labels. No colour except what belongs to a substance |
| Each Tablet Contains | Folded paper leaflet on a eucalyptus-green counter. The medicine itself is always gentian violet, and nothing else is |
| Samples on /design/ | Night sea print, Bauhaus, truck art, banknote, handheld LCD, blood vessel |

## Don't

- Use the orange for anything else in the project, or fill the bottom-left corner with it.
- Copy another project's fonts, colours or layout.
- Add a logo or a second mark.
- Explain inside the tool what the start page already explained.
