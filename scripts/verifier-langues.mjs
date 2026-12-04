// Vérifie la cohérence FR/EN du site construit (dist/) :
// - chaque page a son équivalent dans l'autre langue (hreflang), et l'équivalent pointe en retour ;
// - même nombre de pages FR et EN ;
// - une page EN ne renvoie pas vers /fr/ (sauf le bouton de langue), et inversement ;
// - pas d'espace avant « : ; ? ! » dans le texte visible des pages EN.
// Usage : node scripts/verifier-langues.mjs (après npm run build).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const pages = [];
(function parcourir(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) parcourir(p);
    else if (n === 'index.html') pages.push(p.replaceAll('\\', '/'));
  }
})(DIST);

const chemin = (p) => p.slice(DIST.length).replace(/index\.html$/, '');
const fichier = (url) => join(DIST, new URL(url, 'https://x').pathname, 'index.html');
const erreurs = [];
const compte = { fr: 0, en: 0 };

for (const p of pages) {
  const url = chemin(p);
  const lang = url.split('/')[1];
  if (lang !== 'fr' && lang !== 'en') continue;
  const autre = lang === 'fr' ? 'en' : 'fr';
  const html = readFileSync(p, 'utf8');
  if (/<meta name="robots" content="noindex"/.test(html)) continue; // recherche, modération : hors comparaison
  compte[lang]++;

  const alt = html.match(new RegExp(`<link rel="alternate" hreflang="${autre}" href="([^"]+)"`))?.[1];
  if (!alt) erreurs.push(`${url} : pas de hreflang ${autre}`);
  else if (!existsSync(fichier(alt))) erreurs.push(`${url} : hreflang ${autre} → ${alt} introuvable`);
  else {
    const retour = readFileSync(fichier(alt), 'utf8').match(new RegExp(`<link rel="alternate" hreflang="${lang}" href="([^"]+)"`))?.[1];
    if (!retour || new URL(retour).pathname !== url) erreurs.push(`${url} : ${alt} ne renvoie pas vers cette page (→ ${retour})`);
  }
  const soi = html.match(new RegExp(`<link rel="alternate" hreflang="${lang}" href="([^"]+)"`))?.[1];
  if (!soi || new URL(soi).pathname !== url) erreurs.push(`${url} : hreflang ${lang} incorrect (${soi})`);

  // Liens vers l'autre langue, hors bouton de changement de langue (qui porte hreflang).
  for (const m of html.matchAll(/<a\b([^>]*)>/g)) {
    const attrs = m[1];
    const href = attrs.match(/href="([^"]+)"/)?.[1];
    if (!href || /hreflang=/.test(attrs)) continue;
    if (href.startsWith(`/${autre}/`)) erreurs.push(`${url} : lien vers l'autre langue ${href}`);
  }

  if (lang === 'en') {
    const texte = html
      .replace(/<(script|style|math|annotation)[\s\S]*?<\/\1>/g, ' ')
      .replace(/<span class="katex-html"[\s\S]*?<\/span><\/span><\/span>/g, ' ')
      .replace(/<[^>]+>/g, '');
    const ponctuation = new RegExp(String.raw`[A-Za-z)]{2,}[ \u00a0\u202f][:;?!](?=\s)`, 'g'); // un seul espace : plusieurs = formule retirée
    for (const m of texte.matchAll(ponctuation)) erreurs.push(`${url} : espace avant ponctuation « ${m[0]} »`);
  }
}

if (compte.fr !== compte.en) erreurs.push(`Nombre de pages différent : ${compte.fr} FR, ${compte.en} EN`);
console.log(`Pages : ${compte.fr} FR, ${compte.en} EN · ${erreurs.length} problème(s)`);
for (const e of erreurs) console.log(' - ' + e);
process.exitCode = erreurs.length ? 1 : 0;
