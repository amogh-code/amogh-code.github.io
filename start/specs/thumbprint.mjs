const box = '<path d="M46 6L80 20V54L46 68L12 54V20zM12 20L46 34L80 20M46 34V68"/>';
export default {
  name: 'Thumbprint', tag: 'make a world', icon: 'icon.svg',
  line: 'A world made of clay. Press in a sea, pull up a mountain, build a town. Or start with a cube.',
  start: 'Make a world', card: 'start/card.webp',
  facts: [['time', 'As long as you like'], ['phone', 'Phone or laptop'], ['sound', 'With sound']],
  theme: { sign: 'dark', fw: .5, preload: ['fonts/bagel.woff2', 'fonts/gabarito.woff2'],
    fonts: `@font-face{font-family:Bagel;src:url(fonts/bagel.woff2) format("woff2");font-display:swap}@font-face{font-family:Gabarito;src:url(fonts/gabarito.woff2) format("woff2");font-weight:400 900;font-display:swap}`,
    vars: { bg: '#ffcf4a', ink: '#33264a', weight: 500, bw: 800, head: 'Bagel,system-ui,sans-serif', body: 'Gabarito,system-ui,sans-serif', hw: 400, track: '0', pop: '#33264a', popink: '#fff8ec', r: '22px 26px 21px 28px', pr: '34px', br: '16px', band: '#c9b8f5', bandink: '#33264a', card: '#fff8ec', cardink: '#33264a', truth: '#5fc37b', truthink: '#33264a', focus: '50% 50%', focusp: '50% 50%', takesize: 'clamp(38px,5.6vw,92px)' },
    css: 'h1,h2,h3{line-height:1.04}@media(max-width:820px){.picks{grid-template-columns:1fr 1fr}}' },
  idea: ['Which way is down?', 'On a ball it is easy. Down is the middle. So the sea lies flat, houses stand up straight, and nobody thinks about it.', 'Now squash the ball into a cube. Every crumb of the world still pulls on you, but they no longer agree. Down tips over as you walk.', 'The sea notices first.'],
  guess: { type: 'picks', ask: 'If Earth were a cube, where would the sea be?', truth: 2, picks: [
    ['Along the edges', box + '<path d="M12 20L46 34L80 20M46 34V68" stroke-width="9"/>'],
    ['On the corners', box + '<circle class="f" cx="46" cy="34" r="8"/><circle class="f" cx="12" cy="20" r="7"/><circle class="f" cx="80" cy="20" r="7"/><circle class="f" cx="46" cy="68" r="7"/>'],
    ['A round one on each side', box + '<ellipse class="f" cx="46" cy="20" rx="17" ry="7"/><ellipse class="f" cx="29" cy="44" rx="8" ry="13"/><ellipse class="f" cx="63" cy="44" rx="8" ry="13"/>'],
    ['Spread over everything', box + '<path class="f" d="M46 6L80 20V54L46 68L12 54V20z" opacity=".6"/>']],
    why: 'A round one on each side. The middle of a side is closest to the middle of the cube, so water runs there. The corners are the tallest mountains in the world.' },
  take: ['A world is a shape that water, weather and people have to live with.', 'We didn’t draw the seas, rivers, deserts or forests in these pictures. We picked a shape, added up its gravity, poured the water and waited.'],
  steps: [['Press your thumb in', 'The sea finds the lowest place. Then pull, press, pour and smooth until the coast looks right to you.'], ['Move people in', 'Stack houses, draw a railway, plant fields, let the sheep out. Towns grow where there is water and food, and shrink where there isn’t.'], ['Now try a doughnut', 'Or a cube, a pancake, a peanut. Shorten the day, move the sun, wake a volcano. The same laws run on all of them.']],
  know: [['real', 'What is real', 'Gravity comes from the whole shape. Heat, wind, rain, rivers and ice follow from it, with simple versions of the equations climate scientists use.'], ['limit', 'What is pretend', 'A real cube this big would slump into a ball. Mountains are far too tall, and a year takes a minute and a half.'], ['lock', 'Worlds are yours', 'They save on your own device. Copy a link and the whole world fits inside it.']],
  end: 'What shape is yours?' };
