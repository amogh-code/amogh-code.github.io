// Writes index.html, a-to-z/ and in/<topic>/ from one template: node make-pages.mjs
import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { SECTIONS, AZ } = createRequire(import.meta.url)('./sections.js');
const HOME = { id: '', name: 'All my cool projects', who: 'Everything Amogh Sai Krishnan builds. Go play with it.' };
const SCRIPTS = ['sections', 'repos', 'data', 'toys', 'tile', 'ball', 'find', 'me/cast', 'me/lines', 'me/me', 'page'];
export const path = s => s === HOME ? '' : s === AZ ? `${AZ.slug}/` : `in/${s.slug}/`;

export const page = s => { const up = path(s).replace(/[^/]+\//g, '../'); return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${s === HOME ? s.name : s.name + ': all my cool projects'}</title>
<meta name="description" content="${s.who}">
<meta name="author" content="Amogh Sai Krishnan">
<meta property="og:title" content="${s.name}">
<meta property="og:description" content="${s.who}">
<meta property="og:url" content="https://amogh-code.github.io/${path(s)}">
<meta property="og:image" content="https://amogh-code.github.io/card.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}icon.svg">
<link rel="stylesheet" href="${up}fonts.css">
<link rel="stylesheet" href="${up}style.css">
</head>
<body${s === HOME ? '' : ` class="inside" data-topic="${s.id}"`}>
<div class="top">
<a class="home" href="${up || './'}">All my cool projects</a>
<a class="az" href="${up}${AZ.slug}/">A to Z</a>
<form id="find" role="search"><input id="q" type="search" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search" aria-label="Search every project"></form>
</div>
<header class="front">
<h1 aria-label="All my cool projects"><span aria-hidden="true">All my c<span id="o"></span>ol<br>projects</span></h1>
<p>Built by Amogh Sai Krishnan</p>
</header>
<header class="room">
<h1 id="name">${s === HOME ? '' : s.name}</h1>
<p id="who">${s === HOME ? '' : s.who}</p>
</header>
<div id="rail"><nav id="topics" aria-label="Topics"></nav></div>
<p id="said" aria-live="polite" hidden></p>
<div id="found" class="grid small" hidden></div>
<main id="page"></main>
<footer><div id="caught"></div><p class="by">Built by Amogh Sai Krishnan</p><a class="home" href="${up || './'}">All my cool projects</a> <a href="${up}design/">The orange dot</a> <a href="https://github.com/amogh-code">My GitHub</a></footer>
<button id="ball" type="button" aria-label="Throw ball"></button>
<noscript><p style="text-align:center">Needs JavaScript. Everything is also on <a href="https://github.com/amogh-code?tab=repositories">GitHub</a>.</p></noscript>
${SCRIPTS.map(f => `<script src="${up}${f}.js"></script>`).join('\n')}
</body>
</html>
`; };

if (import.meta.url === pathToFileURL(process.argv[1]).href) for (const s of [HOME, AZ, ...SECTIONS]) {
  const dir = new URL('./' + path(s), import.meta.url); mkdirSync(dir, { recursive: true }); writeFileSync(new URL('index.html', dir), page(s));
}
