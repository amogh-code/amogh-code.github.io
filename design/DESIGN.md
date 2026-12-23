# The orange dot: Amogh's design language

See it and play with it: https://amogh-code.github.io/design/

**The idea.** Every project looks completely different. Five small marks repeat. People recognise the marks, so the rest is free to be wild.

## The five marks

1. **The dot.** Solid `#FF5A1F`, 26 px wide, 18 px from the bottom and left edges. It can be grabbed and thrown. It bounces and comes home. No glow, gradient or highlight.
2. **The name.** Beside the dot: "Built by Amogh Sai Krishnan" and the link "All my cool projects" to https://amogh-code.github.io/
3. **One big sentence.** The first screen is one sentence that invites a touch: "Pull the moon." "Flip a switch." The thing it names is right there and works.
4. **Weight.** Whatever you touch lags, overshoots and settles. Heavy things are slower.
5. **The ending.** "Now you know:" and three plain lines.

Always respect reduced motion.

## Very visual, very little text

- Show it, don't write it. If a picture, a toy or a number can say it, delete the sentence.
- At most one short line beside any visual. No paragraphs on the first screen, and no walls of text anywhere.
- Method, sources and limits still exist, but folded away until someone opens them.
- The same goes for the project's page on the home site. `project.json` fills it (see JOIN.md): first sentences show, the rest folds. Add `pictures`, three to six of them, each with a few words.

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
| Trade War Board | Admiralty sea chart |
| Sky tonight | Night ribbon |
| Bangalore | Realistic 3D city |
| Samples on /design/ | Night sea print, Bauhaus, truck art, banknote, handheld LCD, blood vessel |

## Don't

- Use the orange for anything else in the project, or fill the bottom-left corner with it.
- Copy another project's fonts, colours or layout.
- Add a logo, a second mark or a welcome screen.
- Open with an explanation.
