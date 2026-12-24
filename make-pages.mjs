// Writes in/<topic>/index.html for every topic in sections.js: node make-pages.mjs
import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { SECTIONS } = createRequire(import.meta.url)('./sections.js');

export const topicPage = s => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${s.name}: all my cool projects</title>
<meta name="description" content="${s.who}">
<meta name="author" content="Amogh Sai Krishnan">
<meta property="og:title" content="${s.name}">
<meta property="og:description" content="${s.who}">
<meta property="og:url" content="https://amogh-code.github.io/in/${s.slug}/">
<meta property="og:image" content="https://amogh-code.github.io/card.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../icon.svg">
<link rel="stylesheet" href="../../fonts.css">
<link rel="stylesheet" href="../../style.css">
</head>
<body class="inside" data-topic="${s.id}">
<nav class="back"><a href="../../">All my cool projects</a></nav>
<header>
<h1>${s.name}</h1>
<p>${s.who}</p>
<form id="find" role="search"><input id="q" type="search" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search every project" aria-label="Search every project"></form>
</header>
<nav id="topics" aria-label="Topics"></nav>
<p id="said" aria-live="polite" hidden></p>
<div id="found" class="grid small" hidden></div>
<main id="page"></main>
<footer><p>Built by Amogh Sai Krishnan</p><a href="../../">All my cool projects</a></footer>
<noscript><p>Needs JavaScript. Everything is also on <a href="https://github.com/amogh-code?tab=repositories">GitHub</a>.</p></noscript>
<script src="../../sections.js"></script>
<script src="../../repos.js"></script>
<script src="../../data.js"></script>
<script src="../../toys.js"></script>
<script src="../../tile.js"></script>
<script src="../../find.js"></script>
<script src="../../page.js"></script>
</body>
</html>
`;

if (import.meta.url === pathToFileURL(process.argv[1]).href) for (const s of SECTIONS) {
  const dir = new URL(`./in/${s.slug}/`, import.meta.url); mkdirSync(dir, { recursive: true }); writeFileSync(new URL('index.html', dir), topicPage(s));
}
