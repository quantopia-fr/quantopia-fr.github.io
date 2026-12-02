// Vérifie la cohérence éditoriale des fiches avant chaque build.
// Erreurs (bloquent le build) :
//   - couches manquantes ou dans le désordre (Simple, Vraiment, Experience, IdeesRecues, PlusLoin)
//   - fiche sans version dans l'autre langue
//   - id absent du plan (sections.yaml) ou section incohérente
//   - fiche « relu » contenant encore un <AVerifier>
// Avertissements : voisines pas encore écrites, <AVerifier> restants sur des brouillons.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'yaml';

const racine = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dossierFiches = join(racine, 'src/content/fiches');
const sections = parse(readFileSync(join(racine, 'src/content/sections.yaml'), 'utf8'));
const plan = new Map(sections.flatMap((s) => s.prevues.map((p) => [p.id, s.id])));

const fichiers = (dossier) =>
  readdirSync(dossier).flatMap((n) => {
    const c = join(dossier, n);
    return statSync(c).isDirectory() ? fichiers(c) : c.endsWith('.mdx') ? [c] : [];
  });

const erreurs = [];
const avertissements = [];
const parLangue = { fr: new Map(), en: new Map() };
const ordreCouches = ['Simple', 'Vraiment', 'Experience', 'IdeesRecues', 'PlusLoin'];

for (const chemin of fichiers(dossierFiches)) {
  const nom = relative(racine, chemin).replaceAll('\\', '/');
  const texte = readFileSync(chemin, 'utf8');
  const m = texte.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) { erreurs.push(`${nom} : frontmatter absent`); continue; }
  const fm = parse(m[1]);
  const corps = texte.slice(m[0].length);

  parLangue[fm.lang]?.set(fm.id, { nom, fm });

  if (!plan.has(fm.id)) erreurs.push(`${nom} : id « ${fm.id} » absent du plan (sections.yaml)`);
  else if (plan.get(fm.id) !== fm.section)
    erreurs.push(`${nom} : section « ${fm.section} » mais le plan la range dans « ${plan.get(fm.id)} »`);

  const positions = ordreCouches.map((c) => corps.search(new RegExp(`<${c}[\\s>]`)));
  ordreCouches.forEach((c, i) => {
    if (positions[i] < 0) erreurs.push(`${nom} : couche <${c}> manquante`);
  });
  const presentes = positions.filter((p) => p >= 0);
  if (presentes.some((p, i) => i > 0 && p < presentes[i - 1]))
    erreurs.push(`${nom} : couches dans le désordre (ordre attendu : ${ordreCouches.join(', ')})`);

  for (const [, cible] of corps.matchAll(/<Lien\s+id="([^"]+)"/g)) {
    if (!plan.has(cible)) erreurs.push(`${nom} : <Lien id="${cible}"> inconnu du plan`);
  }

  const nbAVerifier = (corps.match(/<AVerifier[\s>]/g) ?? []).length;
  if (nbAVerifier > 0) {
    const msg = `${nom} : ${nbAVerifier} passage(s) <AVerifier>`;
    if (fm.relecture === 'relu') erreurs.push(`${msg} dans une fiche marquée « relu »`);
    else avertissements.push(msg);
  }
}

for (const [lang, autre] of [['fr', 'en'], ['en', 'fr']]) {
  for (const [id, { nom, fm }] of parLangue[lang]) {
    if (!parLangue[autre].has(id)) erreurs.push(`${nom} : pas de version « ${autre} » pour « ${id} »`);
    for (const v of fm.voisines ?? []) {
      if (!plan.has(v)) erreurs.push(`${nom} : voisine « ${v} » inconnue du plan`);
      else if (!parLangue[lang].has(v) && lang === 'fr') avertissements.push(`${nom} : voisine « ${v} » pas encore écrite`);
    }
  }
}

const total = parLangue.fr.size + parLangue.en.size;
for (const a of avertissements) console.warn(`  ⚠ ${a}`);
for (const e of erreurs) console.error(`  ✗ ${e}`);
console.log(`Fiches : ${parLangue.fr.size} FR, ${parLangue.en.size} EN (${total} fichiers) · ${erreurs.length} erreur(s), ${avertissements.length} avertissement(s)`);
if (erreurs.length) process.exit(1);
