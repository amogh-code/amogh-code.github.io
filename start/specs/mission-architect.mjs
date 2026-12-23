export default {
  name: 'Mission Architect', tag: 'steal speed from planets', icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='8' fill='%23e0b877'/%3E%3Cellipse cx='16' cy='16' rx='15' ry='4.6' fill='none' stroke='%2316181b' stroke-width='2' transform='rotate(-20 16 16)'/%3E%3C/svg%3E",
  line: 'Throw a ship at Saturn. You’ll miss. Then learn the trick that got a real one there.',
  start: 'Throw it', card: 'shots/borrow.jpg',
  facts: [['time', '10 minutes'], ['phone', 'Phone or laptop'], ['real', 'Real planets and dates']],
  theme: { sign: 'dark', preload: ['fonts/jost.woff2'],
    fonts: `@font-face{font-family:Jost;src:url(fonts/jost.woff2) format("woff2");font-weight:100 900;font-display:swap}`,
    vars: { bg: '#f4f5f6', ink: '#16181b', head: 'Jost,sans-serif', body: 'Jost,sans-serif', hw: 500, track: '-.045em', pop: '#16181b', popink: '#fff', r: '0px', band: '#c8900f', bandink: '#16181b', card: '#fff', cardink: '#16181b', truth: '#c8900f', truthink: '#16181b', pr: '0px', br: '0px', focus: '50% 50%', focusp: '50% 40%' } },
  idea: ['How do you reach Saturn without enough fuel?', 'No rocket can throw a big ship straight there. So you borrow. Fly close behind a planet and its gravity drags you along.', 'It’s like grabbing a passing bus on a skateboard. You leave faster, and the bus slows by a hair.', 'The catch is timing. Every planet has to be in the right place on the day you arrive.'],
  guess: { type: 'bars', ask: 'Cassini’s own engine added 0.6 km/s on the way to Saturn. How much did passing planets add?', max: 30, start: 2, truth: 21, unit: ' km/s', ref: ['Its engine', .6], mine: 'Planets, your guess', real: 'Planets', why: '21 km/s, from Venus twice, then Earth, then Jupiter. To go outward it first fell towards the Sun.' },
  take: ['Space travel is timing, not power.', 'So you don’t get a bigger engine here. You get better at borrowing. By the end you’re reading ninety years of launch dates and picking your own.'],
  steps: [['Pull back and let go', 'Drag from Earth like a slingshot. See how fast is still not fast enough.'], ['Pass behind Venus', 'Drag the path. Behind the planet you gain speed. In front, you lose it. Then line up five planets and hit the brakes.'], ['Plan your own trip', 'Each dot is a real way to Saturn between 1970 and 2060. Pick one and fly it.']],
  know: [['heart', 'No maths needed', 'You drag and you watch. The numbers are there if you want them.'], ['real', 'Checked with real flights', 'Its plans sit next to what Voyager, Pioneer and Cassini really flew.'], ['limit', 'A first plan, not a flight plan', 'Only one body pulls on the ship at a time, and planets are drawn far too big.']],
  end: 'Saturn isn’t getting closer.' };
