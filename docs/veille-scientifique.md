# Veille scientifique : consignes pour la tâche planifiée

Ce fichier est le cahier des charges de l'agent Claude qui surveille l'actualité de la physique quantique
et propose des mises à jour du site. Il complète la section « Veille scientifique » de `CLAUDE.md`.

## Règle d'or

**Rien n'est publié sans validation humaine.** L'agent travaille sur une branche, ouvre une pull request,
et s'arrête là. Il ne fusionne jamais, ne pousse jamais sur la branche principale.

## Fréquence

Une fois par semaine (proposition : le lundi matin). Si rien de significatif : aucune branche, aucune PR,
seulement un court compte rendu dans le journal de la tâche.

## Sources surveillées (fiables uniquement)

- Communiqués et dossiers des prix Nobel : <https://www.nobelprize.org/>
- Revues à comité de lecture : *Nature*, *Science*, *Physical Review Letters*, *Nature Physics*, *PRX Quantum*
- APS Physics (« Physics » magazine) : <https://physics.aps.org/>
- CERN : <https://home.cern/news>
- Grands instituts : NIST, JILA, PTB, MPQ, CNRS, Institut d'Optique, QuTech, etc.
- arXiv (`quant-ph`, `hep-ex`, `physics.atom-ph`) **uniquement comme signal** : une prépublication n'est jamais présentée comme acquise.

Pas de source secondaire non vérifiée (blogs, réseaux sociaux, communiqués d'entreprise sans article) comme base d'une modification.

## Ce qui justifie une modification

- Un résultat publié dans une revue à comité de lecture qui change, précise ou confirme ce que dit une fiche
  (nouveau record, nouvelle mesure, réfutation, découverte).
- Un prix Nobel de physique en lien avec une fiche.
- Une erreur ou une donnée périmée repérée dans une fiche.

## Comment modifier

1. Identifier les fiches concernées par leur `id` (voir `src/content/sections.yaml`).
2. Modifier **la version FR et la version EN** de chaque fiche, avec la même structure.
3. Respecter toutes les règles de `CLAUDE.md` : exactitude, `statut`, 7 couches, vocabulaire simple, `<Terme id>` pour les termes du glossaire.
4. Un résultat isolé ou une prépublication : l'écrire comme « résultat récent, à confirmer », avec sa date et sa source,
   dans un `<Statut type="speculatif">` si nécessaire. Jamais comme un fait établi.
5. Ajouter la source dans le frontmatter `sources` (titre, auteurs, année, revue, URL ou DOI vérifiés).
   Ne jamais inventer un numéro de volume ou de page : en cas de doute, ne mettre que la revue et la date.
6. Mettre à jour `derniereVerification` à la date du jour sur les fiches relues.
7. Ajouter une entrée dans `src/content/nouveautes.yaml` (FR + EN, fiches liées, source, `aConfirmer: true` si besoin).
8. Si la découverte est historique (prix Nobel, découverte majeure), proposer une ligne dans `src/content/frise.yaml`.
9. Lancer `npm run build` : il doit passer (vérificateur de fiches compris).

## La pull request

- Branche : `veille/AAAA-MM-JJ-sujet-court`.
- Titre : « Veille : <sujet> ».
- Description, en français :
  - ce qui change, fiche par fiche (FR et EN) ;
  - pourquoi (le résultat, en deux phrases simples) ;
  - les sources, avec liens ;
  - le niveau de certitude (publié et confirmé / publié mais isolé / prépublication) ;
  - ce qui reste à vérifier par un humain.
- L'agent ne fusionne pas la PR.
