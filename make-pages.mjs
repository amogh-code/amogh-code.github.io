// Writes index.html, a-to-z/ and in/<title or topic>/ from one template: node make-pages.mjs
import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { GROUPS, SECTIONS, AZ } = createRequire(import.meta.url)('./sections.js');
const HOME = { id: '', name: 'All my cool projects', who: 'Everything Amogh Sai Krishnan builds. Go play with it.' };
const SCRIPTS = ['sections', 'repos', 'data', 'toys', 'tile', 'ball', 'find', 'me/cast', 'me/lines', 'me/me', 'page'];
// Universities is a title and its own only topic, so it is one page.
export const PAGES = [AZ, ...GROUPS, ...SECTIONS.filter(s => !GROUPS.some(g => g.id === s.id))];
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
<body${s === HOME ? '' : ` data-topic="${s.id}"`}>
<aside id="side">
<a class="name" href="${up || './'}" aria-label="All my cool projects"><span aria-hidden="true">All my <br class="wide">c<span id="o"></span>ol <br>projects</span></a>
<p class="by">Built by Amogh Sai Krishnan</p>
<div id="rail"><nav id="topics" aria-label="Topics"></nav></div>
<footer><div id="caught"></div><a href="${up}design/">The orange dot</a> <a href="https://github.com/amogh-code">GitHub</a> <button id="hide" type="button" hidden>Hide me</button></footer>
</aside>
<header class="head"><h1 id="name">${s === HOME ? 'Start with yourself' : s.name}</h1><p id="who">${s === HOME ? 'Tests you haven’t taken before.' : s.who}</p><nav id="kin" aria-label="Close to this" hidden></nav></header>
<form id="find" role="search"><input id="q" type="search" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search" aria-label="Search every project"><a id="bored" href="${up}bored/">I’m bored</a></form>
<p id="said" aria-live="polite" hidden></p>
<div id="found" class="grid small" hidden></div>
<main id="page"></main>
<button id="ball" type="button" aria-label="Throw ball"></button>
<noscript><p style="text-align:center">Needs JavaScript. Everything is also on <a href="https://github.com/amogh-code?tab=repositories">GitHub</a>.</p></noscript>
${SCRIPTS.map(f => `<script src="${up}${f}.js"></script>`).join('\n')}
</body>
</html>
`; };

if (import.meta.url === pathToFileURL(process.argv[1]).href) for (const s of [HOME, ...PAGES]) {
  const dir = new URL('./' + path(s), import.meta.url); mkdirSync(dir, { recursive: true }); writeFileSync(new URL('index.html', dir), page(s));
}
