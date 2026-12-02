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

export const collections = { sections, fiches, glossaire, frise, nouveautes };
