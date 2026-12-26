export default {
  name: 'Nanomolar', tag: 'design a medicine inside a real protein pocket', icon: 'icon.svg',
  line: 'Pick a disease. You get the protein behind it, solved by X-ray crystallography, with the medicine taken out. Find a fragment that sticks, then grow it into something better.',
  start: 'Open the bench', card: 'start/hero.webp',
  facts: [['time', 'Twenty minutes for one molecule'], ['laptop', 'Laptop or phone'], ['lock', 'Runs on your device. Nothing is sent anywhere']],
  theme: {
    sign: 'light', fw: .56,
    preload: ['fonts/IBM-Plex-Sans-wght-400.woff2', 'fonts/IBM-Plex-Serif-wght-600.woff2'],
    fonts: `@font-face{font-family:Plex;src:url(fonts/IBM-Plex-Sans-wght-400.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:Plex;src:url(fonts/IBM-Plex-Sans-wght-600.woff2) format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:PlexSerif;src:url(fonts/IBM-Plex-Serif-wght-600.woff2) format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:PlexMono;src:url(fonts/IBM-Plex-Mono-wght-400.woff2) format("woff2");font-weight:400;font-display:swap}`,
    vars: {
      bg: '#B8C2BC', ink: '#16211D', head: 'PlexSerif,Georgia,serif', body: 'Plex,system-ui,sans-serif',
      hw: 600, bw: 600, weight: 400, track: '-.022em',
      pop: '#0A1013', popink: '#F6F7F3', r: '2px', pr: '3px', br: '2px',
      band: '#0E6B6B', bandink: '#F6F7F3', card: '#F6F7F3', cardink: '#16211D',
      truth: '#0E6B6B', truthink: '#F6F7F3', focus: '48% 50%', focusp: '50% 42%',
    },
    css: `.dots i svg{fill:#16211D}.guess{border:1px solid #CBD3CC}.know h3{letter-spacing:-.01em}.take p:first-child{font-size:clamp(28px,3.4vw,52px)}`,
  },
  idea: [
    'How is a medicine actually found?',
    'Almost every protein in you has a dent in it: the place where the thing it works on has to sit. A medicine is a shape that fits one of those dents, on one protein out of about twenty thousand, and stays there long enough to matter.',
    'So the work is not guessing at cures. It is geometry and bookkeeping. You find a small piece that sticks at all, you grow it in the direction where the pocket has room, and you keep score — because every atom you add to get a better grip also makes the molecule heavier, greasier and harder for a body to carry.',
    'This bench gives you ten real pockets, taken from crystal structures with the medicine lifted out, and the same scoring and the same rules of thumb a chemist would use. It is a place to learn how the trade thinks. It does not design real medicines, and nothing in it is medical advice.',
  ],
  guess: {
    type: 'dots', dots: 100, rows: 5, truth: 10, max: 100, unit: ' of 100',
    ask: 'A hundred molecules are good enough to begin human trials. How many reach a pharmacy?',
    glyph: '<rect x="2" y="6" width="16" height="8" rx="4"/>',
    why: 'About ten. And most of the ninety do not fail because they stopped binding. They fail on everything else: the body throws them out too fast, they will not dissolve, they hit the liver, they hit something they were never meant to touch. That is why this bench shows you six numbers at once, and not just the one you are trying to improve.',
  },
  take: [
    'Binding harder is the easy part. Almost anything binds harder if you make it bigger and greasier.',
    'What is hard is binding harder while staying small enough, soluble enough and plain enough that a body will carry it where it needs to go. Watch the two fight each other and you have understood the job.',
  ],
  how: 'What you do',
  steps: [
    ['Pick a disease', 'Ten real pockets: HIV protease, the kinase behind chronic myeloid leukaemia, the enzyme behind pain, the one that fails in Alzheimer\u2019s. Each is a deposited crystal structure with its drug taken out.', '1'],
    ['Find something that sticks', 'Eighteen small fragments are dropped into the empty pocket and scored. You pick by binding per atom, not by the biggest number \u2014 which is how real fragment campaigns start.', '2'],
    ['Grow it, and keep score', 'Hang a group on any free position. It is docked again at once, and six numbers move: binding, binding per atom, weight, grease, polar surface, floppiness.', '4'],
    ['Put it beside the real medicine', 'When you are done, the drug that was crystallised in that pocket is docked by the same engine, into the same pocket, and set next to yours.', '3'],
  ],
  know: [
    ['real', 'The structures and the engine are real', 'Ten structures from the Protein Data Bank, and a from-scratch implementation of a published scoring function. Taken out of its own crystal and dropped back in, it finds the true pose within 2 \u00c5 on 25 of 30 runs.'],
    ['limit', 'A score is not a measurement', 'The protein is held still, water and charge are ignored, and docking scores are wrong often enough that no real project trusts them alone. Treat the numbers as a ranking, not a result.'],
    ['heart', 'For learning, not for medicine', 'Nothing here says whether a molecule would be safe, or whether anyone could make it. If you want the chemistry behind it, One Strip teaches the whole subject.'],
  ],
  end: 'Ten pockets. Nothing in them yet.',
};
