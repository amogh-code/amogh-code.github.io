export default {
  name: 'One Strip', tag: 'medicinal chemistry in twenty pills', icon: 'icon.svg',
  line: 'Medicinal chemistry as a strip of twenty pills. Pop one, play with it, then write the exam answer.',
  start: 'Pop one', card: 'shots/strip.jpg',
  facts: [['time', 'About 2½ hours for the lot'], ['phone', 'Phone or laptop'], ['lock', 'No sign-up. Stays on your device']],
  theme: { sign: 'dark', fw: .56, preload: ['fonts/hanken.woff2'],
    fonts: `@font-face{font-family:Hanken;src:url(fonts/hanken.woff2) format("woff2");font-weight:100 900;font-display:swap}`,
    vars: { bg: '#7ccbea', ink: '#1b1038', head: 'Hanken,sans-serif', body: 'Hanken,sans-serif', hw: 800, track: '-.045em', pop: '#1b1038', popink: '#fff', r: '20px', band: '#ffd322', bandink: '#1b1038', card: '#ff9cc2', cardink: '#1b1038', truth: '#008f7e', truthink: '#fff', pr: '20px', br: '30px', focus: '0% 50%', focusp: '50% 40%' } },
  idea: ['What is medicinal chemistry?', 'You swallow a white tablet. An hour later your head stops hurting. How did it know where to go?', 'It didn’t. It went everywhere, and worked only where it fit. Medicinal chemistry is the craft of making things that fit.', 'It covers how a drug gets in, what it grabs, how the body gets rid of it, and what it does to a mind.'],
  guess: { type: 'picks', ask: 'You take the same drug every day at the same time. What does the amount in your blood do?', truth: 1, picks: [['Climbs forever', '<path d="M12 60l10-14 4 6 10-14 4 6 10-14 4 6 14-24"/>'], ['Climbs, then levels off', '<path d="M12 62l8-20 6 8 8-20 6 8 8-14 6 9 8-10 6 9 8-10"/>'], ['Same bump each day', '<path d="M12 60l8-26 12 26 8-26 12 26 8-26 12 26"/>']], why: 'After four or five half-lives, what goes in matches what goes out. In pill five you hold it there yourself.' },
  take: ['Nobody remembers a list of drugs. You remember what you did to them.', 'So you burst the bacteria, jam the pump, stop the breath and bring it back. The names stick because something happened.'],
  steps: [['Pop a pill', 'Each one is a short lesson with something to play with. Start at the top left.'], ['Break something', 'Overdose a liver. Cut a chain. Flood a synapse. Then say what happened, in exam words.'], ['Sit the paper', 'Write answers against the clock. Every point you should have made is listed, with yours ticked.']],
  know: [['real', 'Real molecules', 'All 74 structures are true to life, and every formula was checked.'], ['limit', 'The toys are simplified', 'They show the idea and the direction, not exact doses. Your own notes win if they differ.'], ['heart', 'For learning, not dosing', 'Never use it to decide what to take. If drugs or drink are hurting you, India’s free helpline is 14446.']],
  end: 'Twenty pills. No side effects.' };
