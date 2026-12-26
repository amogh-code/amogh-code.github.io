// Writes the start page of a project: node start/make.mjs <spec name> [folder that holds the repos]
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const here = new URL('./', import.meta.url), read = f => readFileSync(new URL(f, here), 'utf8');
const [only, base = new URL('../../', here).pathname] = process.argv.slice(2);
const esc = s => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const ICON = {
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  sound: '<path d="M4 9.5v5h4l5 4v-13l-5 4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
  camera: '<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.4"/><path d="M8.500 7l1.500-2.500h4L15.500 7"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  lock: '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
  real: '<path d="M4 12.500l5 5L20 6.500"/>', limit: '<path d="M12 3.500L22 20.500H2zM12 10v5M12 17.700v.1"/>',
  heart: '<path d="M12 20S3.500 15 3.500 9a4.500 4.500 0 0 1 8.500-2 4.500 4.500 0 0 1 8.500 2C20.500 15 12 20 12 20z"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const PLAY = '<svg viewBox="0 0 16 18" aria-hidden="true"><path d="M1 1l14 8-14 8z"/></svg>';

function guess(g) {
  let field, foot = `<div class="read"><output></output><button class="check" type="button">See the answer</button></div>`;
  const range = `<input type="range" min="${g.min || 0}" max="${g.max}" step="${g.step || 1}" value="${g.start ?? Math.round(g.max / 2)}" aria-label="${esc(g.ask)}">`;
  if (g.type === 'dots') {
    const n = g.dots || g.max, rows = g.rows || 5, cols = Math.ceil(n / rows);
    field = `<div class="field"><div class="dots" style="--rows:${rows};--ratio:${cols * (g.wide || 1)}/${rows}">${`<i><svg viewBox="0 0 20 20">${g.glyph || '<circle cx="10" cy="10" r="9"/>'}</svg></i>`.repeat(n)}</div>${range}</div>`;
  } else if (g.type === 'bars') {
    const bar = (cls, label, v) => `<div class="bar ${cls}" style="--v:${v / g.max * 100}"><span>${esc(label)}</span><b></b></div>`;
    field = `<div class="field"><div class="bars">${g.ref ? bar('', g.ref[0], g.ref[1]) : ''}${bar('mine', g.mine, g.max / 2)}${bar('real', g.real, g.truth)}</div>${range}</div>`;
  } else { field = `<div class="picks">${g.picks.map(p => `<button type="button">${p[1] ? `<svg viewBox="0 0 92 72" aria-hidden="true">${p[1]}</svg>` : ''}${esc(p[0])}</button>`).join('')}</div>`; foot = ''; }
  return `<div class="guess" data-truth="${g.truth}" data-unit="${esc(g.unit || '')}" data-pre="${esc(g.pre || '')}"><h3>${esc(g.ask)}</h3>${field}${foot}<p class="why" aria-live="polite">${esc(g.why)}</p></div>`;
}

async function make(name) {
  const s = (await import(new URL(`specs/${name}.mjs`, here))).default, at = s.at || name, root = `${base}/${at}/${s.dir || ''}`; // `at`: a folder inside another repo
  const pic = (id, alt, eager) => {
    const f = x => ['webp', 'jpg'].map(e => `start/${id}${x}.${e}`).find(p => existsSync(`${root}/${p}`)), d = f(''), p = f('-p');
    if (!d) throw new Error(`${name}: no picture start/${id}`);
    return `<picture>${p ? `<source media="(max-width:820px)" srcset="${p}">` : ''}<img src="${d}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
  };
  const go = (text, cls = '') => `<a class="go ${cls}" href="play.html" data-start>${PLAY}${esc(text)}</a>`;
  // The name is as big as its longest word allows.
  const t = s.theme, long = Math.max(...(s.h1 || s.name).replace(/<[^>]+>/g, ' ').split(/[\s-]+/).map(w => [...w].length)), fw = t.fw || .6;
  t.vars.h1 ??= `clamp(40px,${Math.min(7.2, 29 / (long * fw)).toFixed(2)}vw,124px)`; t.vars.h1p ??= `min(${Math.min(16, 88 / (long * fw)).toFixed(1)}vw,72px)`;
  const vars = Object.entries(t.vars).map(([k, v]) => `--${k}:${v}`).join(';');
  const url = `https://amogh-code.github.io/${at}/`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<script>if(location.search||location.hash)location.replace('play.html'+location.search+location.hash)</script>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(s.name)}: ${esc(s.tag)}</title>
<meta name="description" content="${esc(s.line)}">
<meta name="author" content="Amogh Sai Krishnan">
<meta property="og:title" content="${esc(s.name)}"><meta property="og:description" content="${esc(s.line)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${url}${s.card || 'start/hero.webp'}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${t.vars.bg}">
<link rel="icon" href="${s.icon}">
${(t.preload || []).map(f => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>\n`).join('')}<style>
${t.fonts}
:root{${vars}}
${read('start.css').trim()}
${t.css || ''}
</style>
<script src="https://amogh-code.github.io/signature.js"${t.sign ? ` data-ink="${t.sign}"` : ''} defer></script>
</head>
<body${s.heavy ? ' data-heavy="1"' : ''}>
<header class="hero">
<div class="words"><h1>${s.h1 || esc(s.name)}</h1><p class="line">${esc(s.line)}</p>${go(s.start || 'Start')}<ul class="facts">${s.facts.map(([i, x]) => `<li>${icon(i)}${esc(x)}</li>`).join('')}</ul></div>
<a class="view" href="play.html" data-start tabindex="-1" aria-hidden="true">${pic('hero', '', true)}</a>
</header>
<main>
<section class="idea"><div class="text"><h2>${esc(s.idea[0])}</h2>${s.idea.slice(1).map(x => `<p>${esc(x)}</p>`).join('')}</div>
${guess(s.guess)}</section>
<section class="take"><p>${esc(s.take[0])}</p><p>${esc(s.take[1])}</p></section>
<section class="how"><h2>${esc(s.how || 'What you do')}</h2>
<ol class="steps">${s.steps.map(([h, x, id], i) => `<li${i ? '' : ' class="on"'}><button type="button" aria-expanded="${!i}"><h3>${esc(h)}</h3><p>${esc(x)}</p></button><figure>${pic(id || String(i + 1), h)}</figure></li>`).join('\n')}</ol></section>
<section class="know"><h2>Good to know</h2>${s.know.map(([i, h, x]) => `<div>${icon(i)}<h3>${esc(h)}</h3><p>${esc(x)}</p></div>`).join('')}</section>
</main>
<footer class="end"><h2>${esc(s.end)}</h2>${go(s.start || 'Start')}<a class="more" href="https://amogh-code.github.io/about/?${name}">How it was made, and its sources</a></footer>
${go('Start', 'float')}
<div class="wipe"></div>
<script>
${read('start.js').trim()}
</script>
</body>
</html>
`;
  writeFileSync(`${root}/index.html`, html); console.log(name, (html.length / 1024).toFixed(0) + ' KB');
}
for (const n of only ? only.split(',') : readdirSync(new URL('specs/', here)).map(f => f.replace('.mjs', ''))) await make(n);
