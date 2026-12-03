// Vérifie la cohérence éditoriale des fiches avant chaque build.
// Erreurs (bloquent le build) :
//   - couches manquantes ou dans le désordre (Simple, Vraiment, Experience, IdeesRecues, PlusLoin)
//   - fiche sans version dans l'autre langue
//   - id absent du plan (sections.yaml) ou section incohérente
//   - fiche « relu » contenant encore un <AVerifier>
//   - <Terme id> absent du glossaire ; glossaire ou frise incomplets ou renvoyant à un id hors plan
// Avertissements : voisines pas encore écrites, <AVerifier> restants sur des brouillons.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'yaml';

const racine = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dossierFiches = join(racine, 'src/content/fiches');
const sections = parse(readFileSync(join(racine, 'src/content/sections.yaml'), 'utf8'));
const plan = new Map(sections.flatMap((s) => s.prevues.map((p) => [p.id, s.id])));
const glossaire = parse(readFileSync(join(racine, 'src/content/glossaire.yaml'), 'utf8'));
const idsGlossaire = new Set(glossaire.map((g) => g.id));
const frise = parse(readFileSync(join(racine, 'src/content/frise.yaml'), 'utf8'));
const nouveautes = parse(readFileSync(join(racine, 'src/content/nouveautes.yaml'), 'utf8')) ?? [];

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

  for (const [balise] of corps.matchAll(/<Terme[^>]*>/g)) {
    const id = balise.match(/id="([^"]+)"/)?.[1];
    if (id && !idsGlossaire.has(id)) erreurs.push(`${nom} : <Terme id="${id}"> absent du glossaire`);
    if (!id && !/def="/.test(balise)) erreurs.push(`${nom} : <Terme> sans id ni def`);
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

for (const g of glossaire) {
  if (!g.terme?.fr || !g.terme?.en || !g.definition?.fr || !g.definition?.en)
    erreurs.push(`glossaire.yaml : « ${g.id} » incomplet (terme et définition FR + EN requis)`);
  if (g.fiche && !plan.has(g.fiche)) erreurs.push(`glossaire.yaml : « ${g.id} » renvoie à une fiche inconnue « ${g.fiche} »`);
}
if (idsGlossaire.size !== glossaire.length) erreurs.push('glossaire.yaml : id en double');
for (const e of frise) {
  if (!e.titre?.fr || !e.titre?.en || !e.texte?.fr || !e.texte?.en) erreurs.push(`frise.yaml : ${e.annee} incomplet`);
  for (const f of e.fiches ?? []) if (!plan.has(f)) erreurs.push(`frise.yaml : ${e.annee} renvoie à une fiche inconnue « ${f} »`);
}

for (const n of nouveautes) {
  if (!n.titre?.fr || !n.titre?.en || !n.texte?.fr || !n.texte?.en) erreurs.push(`nouveautes.yaml : « ${n.id} » incomplet (FR + EN requis)`);
  for (const f of n.fiches ?? []) if (!plan.has(f)) erreurs.push(`nouveautes.yaml : « ${n.id} » renvoie à une fiche inconnue « ${f} »`);
}

for (const [fichier, champs] of [
  ['experiences-cles.yaml', ['nom', 'question', 'resultat', 'date']],
  ['physiciens.yaml', ['apport']],
  ['pseudo-science.yaml', ['idee', 'realite']],
]) {
  const liste = parse(readFileSync(join(racine, 'src/content', fichier), 'utf8')) ?? [];
  const ids = new Set();
  for (const e of liste) {
    if (ids.has(e.id)) erreurs.push(`${fichier} : id « ${e.id} » en double`);
    ids.add(e.id);
    for (const c of champs) if (!e[c]?.fr || !e[c]?.en) erreurs.push(`${fichier} : « ${e.id} » — ${c} FR + EN requis`);
    if (!e.fiches?.length) erreurs.push(`${fichier} : « ${e.id} » sans fiche liée`);
    for (const f of e.fiches ?? []) if (!plan.has(f)) erreurs.push(`${fichier} : « ${e.id} » renvoie à une fiche inconnue « ${f} »`);
  }
}

const quizs = parse(readFileSync(join(racine, 'src/content/quiz.yaml'), 'utf8')) ?? [];
const idsSections = new Set(sections.map((s) => s.id));
for (const q of quizs) {
  if (!idsSections.has(q.id)) erreurs.push(`quiz.yaml : section inconnue « ${q.id} »`);
  (q.questions ?? []).forEach((x, i) => {
    const ref = `quiz.yaml : ${q.id}, question ${i + 1}`;
    for (const c of ['question', 'explication']) if (!x[c]?.fr || !x[c]?.en) erreurs.push(`${ref} — ${c} FR + EN requis`);
    if (!Array.isArray(x.choix) || x.choix.length < 2) erreurs.push(`${ref} — au moins 2 choix`);
    else {
      if (x.choix.some((c) => !c?.fr || !c?.en)) erreurs.push(`${ref} — chaque choix en FR + EN`);
      if (!Number.isInteger(x.bonne) || x.bonne < 0 || x.bonne >= x.choix.length) erreurs.push(`${ref} — « bonne » hors des choix`);
    }
    if (!plan.has(x.fiche)) erreurs.push(`${ref} — fiche inconnue « ${x.fiche} »`);
    else if (!parLangue.fr.has(x.fiche)) erreurs.push(`${ref} — la fiche « ${x.fiche} » n’est pas écrite`);
  });
}

const total = parLangue.fr.size + parLangue.en.size;
for (const a of avertissements) console.warn(`  ⚠ ${a}`);
for (const e of erreurs) console.error(`  ✗ ${e}`);
console.log(`Fiches : ${parLangue.fr.size} FR, ${parLangue.en.size} EN (${total} fichiers) · ${erreurs.length} erreur(s), ${avertissements.length} avertissement(s)`);
if (erreurs.length) process.exit(1);
