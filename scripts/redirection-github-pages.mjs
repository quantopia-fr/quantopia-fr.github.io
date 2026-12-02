// Génère le petit site publié sur l'ancienne adresse GitHub Pages (https://quantopia-fr.github.io/) :
// chaque page redirige vers la même page sur l'adresse actuelle (constante SITE d'astro.config.mjs).
// GitHub Pages ne permet pas de vraies redirections serveur : on utilise index.html et 404.html (servi pour toute
// adresse inconnue), avec une redirection JavaScript qui conserve le chemin, et un lien de secours.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const racine = new URL('..', import.meta.url);
const config = await readFile(new URL('astro.config.mjs', racine), 'utf8');
const site = config.match(/const SITE = '([^']+)'/)?.[1];
if (!site) throw new Error('Constante SITE introuvable dans astro.config.mjs');
const sortie = fileURLToPath(new URL('dist-redirection/', racine));

const page = (urlParDefaut) => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Quantopia a déménagé · Quantopia has moved</title>
<link rel="canonical" href="${urlParDefaut}">
<meta http-equiv="refresh" content="2; url=${urlParDefaut}">
<script>location.replace(${JSON.stringify(site)} + location.pathname + location.search + location.hash);</script>
<style>body{background:#070b18;color:#ebe7df;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center}a{color:#cfe0ff}</style>
</head>
<body>
<p>Quantopia a déménagé : <a href="${urlParDefaut}">${urlParDefaut}</a><br><span lang="en">Quantopia has moved: <a href="${urlParDefaut}">${urlParDefaut}</a></span></p>
</body>
</html>
`;

await mkdir(sortie, { recursive: true });
await writeFile(new URL('index.html', `file:///${sortie.replaceAll('\\', '/')}`), page(`${site}/`));
await writeFile(new URL('404.html', `file:///${sortie.replaceAll('\\', '/')}`), page(`${site}/`));
await writeFile(new URL('robots.txt', `file:///${sortie.replaceAll('\\', '/')}`), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap-index.xml\n`);
console.log(`Redirection vers ${site} générée dans ${sortie}`);
