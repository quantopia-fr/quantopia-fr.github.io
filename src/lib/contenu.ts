import { getCollection, type CollectionEntry } from 'astro:content';
import type { Langue } from '../i18n/ui';

export type Section = CollectionEntry<'sections'>;
export type Fiche = CollectionEntry<'fiches'>;

export async function sectionsTriees(): Promise<Section[]> {
  const toutes = await getCollection('sections');
  return toutes.sort((a, b) => a.data.numero - b.data.numero);
}

export async function fichesDe(lang: Langue): Promise<Fiche[]> {
  return getCollection('fiches', (f) => f.data.lang === lang);
}

/** Les fiches d'une langue, indexées par leur id commun. */
export async function fichesParId(lang: Langue): Promise<Map<string, Fiche>> {
  return new Map((await fichesDe(lang)).map((f) => [f.data.id, f]));
}

export const urlAccueil = (lang: Langue) => `/${lang}/`;
export const urlParcours = (lang: Langue) => `/${lang}/${lang === 'fr' ? 'parcours' : 'path'}/`;
export const urlSection = (lang: Langue, s: Section) => `/${lang}/${s.data.slug[lang]}/`;

export function urlFiche(lang: Langue, f: Fiche, sections: Section[]): string {
  const s = sections.find((x) => x.id === f.data.section);
  if (!s) throw new Error(`Fiche « ${f.data.id} » : section inconnue « ${f.data.section} »`);
  return `/${lang}/${s.data.slug[lang]}/${f.data.slug}/`;
}

/** Titre d'une fiche prévue (même si son MDX n'existe pas encore). */
export function titrePrevu(id: string, lang: Langue, sections: Section[]): string | undefined {
  for (const s of sections) {
    const p = s.data.prevues.find((x) => x.id === id);
    if (p) return p.titre[lang];
  }
}

export function sectionDe(id: string, sections: Section[]): Section | undefined {
  return sections.find((s) => s.data.prevues.some((p) => p.id === id));
}
