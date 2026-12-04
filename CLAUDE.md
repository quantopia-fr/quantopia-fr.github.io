# Quantopia

Encyclopédie web bilingue (FR/EN) de physique quantique, conçue comme un manuel « pour les nuls » :
**un enfant de 8 ans doit comprendre, sans rien sacrifier à la précision scientifique.**

- Nom (identique FR et EN) : **Quantopia** — titre SEO FR : « Quantopia : la physique quantique expliquée simplement » ; EN : « Quantopia: quantum physics explained simply »
- Anciens noms abandonnés : « Quantique pour tous » / « Quantum for Everyone ». Ne pas utiliser « Quantum for All » (initiative éducative américaine) ni « Quanta » (Quanta Magazine).
- Un seul domaine pour les deux langues (`/fr`, `/en`). Nom du site défini à un seul endroit de la config.

## Règles absolues de contenu

1. **Exactitude d'abord.** N'inventer aucun fait, aucune date, aucun chiffre. Vérifier (recherche web, sources fiables) avant d'écrire.
2. **Signaler l'incertitude** avec `<AVerifier>…</AVerifier>` ; jamais publier une fiche qui en contient encore.
3. **Distinguer démontré / interprété / spéculatif** (frontmatter `statut` + composant `<Statut>` pour les passages). Crucial en sections 4 et 6.
4. **Ne jamais présenter une interprétation comme un fait** (Copenhague, mondes multiples, Bohm… sont des interprétations).
5. Une seule idée par fiche. Chaque terme technique expliqué à sa première apparition (composant `<Terme>` relié au glossaire).
6. Chaque fiche cite ses sources (frontmatter `sources`).
7. Le contenu vit dans des fichiers MDX séparés du code. FR et EN ont toujours la même structure ; toute fiche existe dans les deux langues.

Points de vigilance connus :
- Higgs : il donne leur masse aux particules élémentaires, mais l'essentiel de la masse du proton/neutron vient de l'énergie de l'interaction forte (QCD). Toujours le dire.
- « Effet observateur » : observer = interagir/mesurer, pas une affaire de conscience.

## Modèle de fiche (identique partout, 7 couches, dans cet ordre)

1. **En une phrase** (niveau 8 ans) — frontmatter `enUnePhrase`
2. **Explication simple** — analogie du quotidien, zéro jargon — `<Simple>`
3. **Ce qui se passe vraiment** — complet et précis, mots simples — `<Vraiment>`
4. **L'expérience qui le prouve** — `<Experience>`
5. **Idées reçues** — `<IdeesRecues>` contenant des `<Mythe idee="la croyance">ce qui est vrai</Mythe>`
6. **Pour aller plus loin** — équations (KaTeX), replié, tout en bas — `<PlusLoin>`
7. **Fiches voisines** — frontmatter `voisines: [ids]`

La couche 2 se termine toujours par un paragraphe `**À quoi ça sert ?** …` (EN : `**What is it for?** …`) sur une seule ligne : usages concrets, ou « pas d’application » dit franchement. Il est repris tel quel sous la simulation liée (`usagesFiche` dans `contenu.ts`).
Style (lot 4) : une seule image filée de la couche 2 à la couche 3, phrases courtes, paragraphes à intertitre en gras, aucun symbole mathématique dans les couches 1 à 3.

Un schéma animé en haut de chaque fiche (`schema:`) : simulation interactive pour les 8 prévues, sinon schéma SVG animé léger.
Les fiches forment un réseau (voisines, liens internes, glossaire).

Frontmatter : `id` (commun FR/EN, doit figurer dans le plan de `sections.yaml`), `lang`, `slug` (localisé), `section` (id de section), `ordre`, `titre`, `enUnePhrase`, `statut` (demontre|interprete|speculatif), `schema`, `voisines`, `sources` (≥ 1), `relecture` (brouillon|relu), `derniereVerification`.

Composants utilisables dans le MDX (fournis automatiquement, pas d'import) : `Simple`, `Vraiment`, `Experience`, `IdeesRecues`, `Mythe`, `PlusLoin`, `Statut type="…"`, `Rappel titre="…"` (encadré de rappel d’une notion de base hors sujet, ex. la gravité classique dans la fiche gravité quantique), `AVerifier note="…"`, `Terme id="…"` (définition tirée de `glossaire.yaml`, à privilégier ; ou `def="…"` pour un sens propre à la fiche), `Lien id="…"` (lien interne par id ; mène à la section si la fiche n’existe pas encore — ne jamais écrire d’URL interne en dur).
Fiche de référence : `src/content/fiches/fr/briques-matiere/atome.mdx`.

## Stack

- Astro 7 (statique) + MDX + Tailwind v4 (plugin Vite), Content Collections (`src/content.config.ts`, Zod).
- Astro 7 utilise le processeur Markdown « Sätteri » ; `@astrojs/markdown-remark` est installé pour remark-math/rehype-katex.
- **KaTeX doit rester à la même version que celle de rehype-katex** (sinon indices/exposants mal placés). Vérifier avec `npm ls katex`.
- i18n : routage manuel `src/pages/[lang]/…` ; URL localisées reliées par `id` ; `/` redirige selon la langue du navigateur. Pages hors fiches : `/fr/parcours/` ↔ `/en/path/`.
- Simulations : TypeScript + canvas, chargées par `import()` quand elles deviennent visibles. Pour en ajouter une : dossier `src/simulations/<id>/`, entrée dans `registre.ts`, chargeur dans `Simulation.astro`. Une fiche l'affiche avec `schema: <id>`. Chaque simulation a sa page `/fr/simulations/<slug>/`. La physique simulée doit être exacte (formule en commentaire d'en-tête).
- Recherche Pagefind (étape 5), police Atkinson Hyperlegible auto-hébergée (@fontsource).
- `npm run verifier` (lancé automatiquement par `npm run build`) : couches présentes et dans l'ordre, paire FR/EN, ids du plan, voisines, `<AVerifier>` interdit dans une fiche « relu », `<Terme id>` présents dans le glossaire, glossaire / frise / nouveautés complets en FR + EN.
- `npm run build` = vérificateur + `astro build` + `pagefind --site dist` + `scripts/verifier-langues.mjs` (paires FR/EN et hreflang réciproques, même nombre de pages, aucun lien EN→FR, pas d’espace avant « : » en anglais) (la recherche ne marche qu'après un build ; en `dev`, elle affiche un message).
- Domaine du site : constante `SITE` dans `astro.config.mjs` (sitemap, canoniques, robots.txt, Open Graph).
- Hébergement : **Vercel** (projet `quantopia`, https://quantopia.vercel.app), publié automatiquement à chaque push sur `master` du dépôt GitHub `quantopia-fr/quantopia-fr.github.io`. L'ancienne adresse GitHub Pages ne sert plus qu'une redirection (`scripts/redirection-github-pages.mjs`, workflow `deploiement.yml`).
- Commentaires : fonctions Vercel `api/feedback.js` (+ `api/feedback-admin.js`), logique dans `lib/feedback.mjs` (repris de l'Encyclopédie spatiale ; filtre automatique, signalements, anti-spam). Base Upstash Redis partagée avec l'Encyclopédie spatiale, clés préfixées `qp:`. Page `/fr/commentaires/` ↔ `/en/comments/`, modération facultative `/fr/commentaires/moderation/` (variable ADMIN_TOKEN). Test local : `npm run build && node scripts/serveur-local.mjs`. Tests : `npm test`.
- Commandes : `npm run dev`, `npm run build`, `npm run check`.

## Arborescence

```
src/content/sections.yaml        9 sections : accent, slugs FR/EN, titres, plan des fiches prévues
src/content/fiches/{fr,en}/<id-section>/<slug>.mdx
src/content/glossaire.yaml       glossaire FR/EN (ids utilisés par <Terme id>)
src/content/frise.yaml           frise historique (chaque date renvoie à des fiches qui la sourcent)
src/content/nouveautes.yaml      mises à jour datées (page Nouveautés, alimentée par la veille)
src/content/{experiences-cles,physiciens,pseudo-science}.yaml  pages de la section 8 (chaque entrée renvoie à des fiches)
src/content/quiz.yaml            quiz de fin de section (5 questions, FR/EN, réponse expliquée + fiche) ; composant ui/Quiz.astro, page /fr/quiz/ ↔ /en/quiz/
scripts/image-partage.mjs        génère public/partage-{fr,en}.png (image Open Graph)
scripts/icones.mjs               génère le logo et les icônes (favicon.svg/.ico, apple-touch-icon, icon-192/512, site.webmanifest)
src/components/ressources/       pages à gabarit propre de la section 8 (Glossaire, Frise) ; slugs dans `pagesRessources` (contenu.ts)
src/components/ui/Recherche.astro  recherche Pagefind (index construit après le build)
docs/veille-scientifique.md      cahier des charges de la tâche de veille
.github/workflows/verification.yml  check + build sur chaque push et PR
src/content.config.ts            schémas
src/components/fiche/            couches, Mythe, Statut, AVerifier, Terme
src/components/schemas/          schémas animés (Schema.astro = aiguillage par nom ; FigureSchema.astro = cadre commun SVG + légende accessible)
src/components/{ui,decor}/       en-tête, parcours, bouton texte, fond de particules
src/components/simulations/      Simulation.astro (chargement à la demande quand visible)
src/simulations/registre.ts      liste des simulations : slugs, titres, description accessible, fiche liée
src/simulations/<id>/            index.ts (export monter(el, lang)) + textes.ts ({ fr, en })
src/simulations/commun.ts        canvas net, boutons, curseurs, tirage aléatoire, zone d'annonce
src/components/ui/PageInfo.astro  pages À propos, mentions légales, licence (CC BY-SA 4.0), règles des commentaires (urlInfo dans contenu.ts)
src/i18n/ui.ts                   textes d'interface, noms du site, parcours débutant
src/lib/contenu.ts               accès aux collections et construction des URL
src/layouts/                     BaseLayout, FicheLayout
src/pages/[lang]/                accueil, [section]/index, [section]/[fiche]
scripts/verifier-fiches.mjs
```

## Style

- 100 % sombre, ambiance sérieuse et scientifique (observatoire). **Pas de mascotte, jamais de fond clair.**
- Accueil et simulations : fond nuit bleutée + particules lumineuses discrètes.
- Fiches : fond ardoise sombre uni, **aucun effet derrière le texte**, texte blanc cassé, gros (≈20 px), interligne ≈1,7, ≈68 caractères/ligne.
- Une couleur d'accent par section (contraste WCAG AA vérifié).
- Bouton « texte plus grand » (3 paliers, mémorisé).
- `prefers-reduced-motion` respecté : particules arrêtées, animations en pause avec bouton lecture.
- Accessible : clavier, focus visible, description textuelle de chaque simulation.

## Sections (9)

0 Briques de la matière · 1 Origines · 2 Formalisme · 3 Phénomènes · 4 Mesure et interprétations ·
5 Champs et particules · 6 Frontières · 7 Applications · 8 Ressources (pages à gabarit propre, pas des fiches)

Parcours débutant : atomes → masse/Higgs → onde et particule → ψ → superposition → mesure → intrication → tunnel.

Simulations : fentes de Young, avec/sans observateur, superposition/mesure, intrication, effet tunnel,
Heisenberg, jeu « Bell vs variables cachées », zoom pomme → atome → noyau.
Ajoutées ensuite : détecteur de chemin plus ou moins fiable (effet observateur, V² + D² = 1), décohérence par un gaz,
paquet d’onde libre réglable (Schrödinger exact), spin (aimant de Stern-Gerlach, mode « deux axes », sphère de Bloch repliée ; P(↑) = cos²(θ/2)). Moteur commun des figures à deux fentes : `src/simulations/franges.ts`.

## Livraison par étapes (valider avec l'utilisateur entre chaque)

1. Squelette (accueil, menu, modèle de fiche, FR/EN, thème)
2. Fiches pilotes : dualité, ψ, superposition, intrication (FR+EN) + leurs simulations
3. Section 0
4. Autres sections, une par une
5. Glossaire, frise, recherche, SEO, accessibilité, déploiement

Ne jamais enchaîner sur l'étape suivante sans accord. À chaque livraison, lister ce qui reste à vérifier.
L'utilisateur communique en français.

## Veille scientifique et mises à jour

Objectif : quand une nouvelle découverte en physique quantique sort, le site doit se mettre à jour.
Règle : **rien n'est publié automatiquement sans validation humaine** (cohérent avec « exactitude d'abord »).

- Une tâche planifiée (agent Claude) surveille régulièrement des sources fiables : communiqués Nobel,
  revues à comité de lecture (Nature, Science, Physical Review Letters), APS Physics, CERN, grands instituts.
- Elle identifie les fiches concernées, propose les modifications (FR+EN) sur une branche / pull request,
  avec sources, et un résumé de ce qui change. L'utilisateur relit et fusionne.
- Un résultat nouveau n'est pas un fait établi : un article isolé ou une prépublication (arXiv) est présenté
  comme « résultat récent, à confirmer », avec sa date et sa source, jamais comme acquis.
- Frontmatter de chaque fiche : `derniereVerification` (date de la dernière relecture scientifique).
- Une page « Nouveautés » (collection `nouveautes`) liste les mises à jour datées, reliées aux fiches.
- Mise en place concrète à l'étape 5 (nécessite dépôt GitHub + déploiement automatique).
