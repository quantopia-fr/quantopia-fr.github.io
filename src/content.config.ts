import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

const texteFrEn = z.object({ fr: z.string(), en: z.string() });

/** Les 9 sections, leurs couleurs et la liste des fiches prévues (plan éditorial). */
const sections = defineCollection({
  loader: file('src/content/sections.yaml'),
  schema: z.object({
    numero: z.number().int().min(0).max(8),
    accent: z.string().regex(/^#[0-9a-f]{6}$/i),
    slug: texteFrEn,
    titre: texteFrEn,
    description: texteFrEn,
    prevues: z.array(z.object({ id: z.string(), titre: texteFrEn })),
  }),
});

/** Une fiche = un fichier MDX par langue, reliés par `id`. */
const fiches = defineCollection({
  // L'id interne est le chemin du fichier (ex. « fr/briques-matiere/atome ») pour éviter
  // les collisions entre langues quand deux slugs sont identiques (« laser », « applications »…).
  loader: glob({
    pattern: '**/*.mdx',
    base: './src/content/fiches',
    generateId: ({ entry }) => entry.replace(/\.mdx$/, ''),
  }),
  schema: z.object({
    id: z.string(),
    lang: z.enum(['fr', 'en']),
    slug: z.string(),
    section: z.string(),
    ordre: z.number().int(),
    titre: z.string(),
    enUnePhrase: z.string(),
    statut: z.enum(['demontre', 'interprete', 'speculatif']),
    schema: z.string(),
    voisines: z.array(z.string()).default([]),
    sources: z
      .array(
        z.object({
          titre: z.string(),
          auteur: z.string().optional(),
          annee: z.number().int().optional(),
          url: z.string().optional(),
          detail: z.string().optional(),
        }),
      )
      .min(1),
    relecture: z.enum(['brouillon', 'relu']),
    derniereVerification: z.coerce.date(),
  }),
});

/** Glossaire : définitions courtes FR/EN, utilisées par <Terme id="…"> et la page Glossaire. */
const glossaire = defineCollection({
  loader: file('src/content/glossaire.yaml'),
  schema: z.object({
    terme: texteFrEn,
    definition: texteFrEn,
    fiche: z.string().optional(),
  }),
});

/** Frise historique : chaque étape renvoie aux fiches qui la racontent (et la sourcent). */
const frise = defineCollection({
  loader: file('src/content/frise.yaml', {
    parser: (texte) => (parse(texte) as any[]).map((e, i) => ({ id: `${e.annee}-${i}`, ...e })),
  }),
  schema: z.object({
    annee: z.number().int(),
    periode: z.enum(['debuts', 'fondations', 'champs', 'experiences', 'aujourdhui']),
    titre: texteFrEn,
    texte: texteFrEn,
    fiches: z.array(z.string()).default([]),
  }),
});

/** Nouveautés : mises à jour datées, reliées aux fiches (voir la veille scientifique dans CLAUDE.md). */
const nouveautes = defineCollection({
  loader: file('src/content/nouveautes.yaml', { parser: (texte) => (parse(texte) as any[] | null) ?? [] }),
  schema: z.object({
    date: z.coerce.date(),
    titre: texteFrEn,
    texte: texteFrEn,
    fiches: z.array(z.string()).default([]),
    source: z.object({ titre: z.string(), url: z.string().optional() }).optional(),
    aConfirmer: z.boolean().default(false),
  }),
});

/** Section 8 : expériences clés, physiciens, idées reçues et pseudo-science (pages à gabarit propre). */
const texteOuFrEn = z.union([z.string(), texteFrEn]);
const experiencesCles = defineCollection({
  loader: file('src/content/experiences-cles.yaml'),
  schema: z.object({
    annee: z.number().int(),
    /** Expérience de pensée (imaginée, pas réalisée telle quelle). */
    pensee: z.boolean().default(false),
    date: texteFrEn,
    nom: texteFrEn,
    qui: texteOuFrEn,
    question: texteFrEn,
    resultat: texteFrEn,
    fiches: z.array(z.string()).min(1),
  }),
});
const nobel = z.object({ annee: z.number().int(), discipline: z.enum(['physique', 'chimie']) });
const physiciens = defineCollection({
  loader: file('src/content/physiciens.yaml'),
  schema: z.object({
    nom: z.string(),
    naissance: z.number().int(),
    deces: z.number().int().optional(),
    nobel: nobel.extend({ autre: nobel.optional() }).optional(),
    apport: texteFrEn,
    fiches: z.array(z.string()).min(1),
  }),
});
const pseudoScience = defineCollection({
  loader: file('src/content/pseudo-science.yaml', {
    parser: (texte) => (parse(texte) as any[]).map((e, i) => ({ ...e, ordre: i })),
  }),
  schema: z.object({ ordre: z.number().int(), idee: texteFrEn, realite: texteFrEn, fiches: z.array(z.string()).min(1) }),
});

/** Quiz de fin de section : questions à choix, réponse expliquée, renvoi vers la fiche qui l'explique. */
const quiz = defineCollection({
  loader: file('src/content/quiz.yaml'),
  schema: z.object({
    questions: z
      .array(
        z.object({
          question: texteFrEn,
          choix: z.array(texteFrEn).min(2).max(5),
          bonne: z.number().int().min(0),
          explication: texteFrEn,
          fiche: z.string(),
        }),
      )
      .min(1),
  }),
});

export const collections = { sections, fiches, glossaire, frise, nouveautes, experiencesCles, physiciens, pseudoScience, quiz };
