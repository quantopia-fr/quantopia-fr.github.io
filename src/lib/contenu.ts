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

/** Pages de la section Ressources qui ont leur propre gabarit (pas des fiches MDX).
 *  Clé = id du plan ; valeur = slug par langue. */
export const pagesRessources: Record<string, Record<Langue, string>> = {
  glossaire: { fr: 'glossaire', en: 'glossary' },
  frise: { fr: 'frise', en: 'timeline' },
  'experiences-cles': { fr: 'experiences-cles', en: 'key-experiments' },
  physiciens: { fr: 'physiciens', en: 'physicists' },
  'idees-recues-pseudo-science': { fr: 'idees-recues-pseudo-science', en: 'myths-and-pseudoscience' },
};

export function urlPageRessource(lang: Langue, id: string, sections: Section[]): string | undefined {
  const slug = pagesRessources[id]?.[lang];
  const s = sectionDe(id, sections);
  return slug && s ? `/${lang}/${s.data.slug[lang]}/${slug}/` : undefined;
}

/** URL d'une entrée du plan, quelle qu'elle soit : fiche écrite, page Ressources, sinon sa section. */
export async function urlId(lang: Langue, id: string, sections: Section[]): Promise<string | undefined> {
  const fiche = (await fichesParId(lang)).get(id);
  if (fiche) return urlFiche(lang, fiche, sections);
  const page = urlPageRessource(lang, id, sections);
  if (page) return page;
  const s = sectionDe(id, sections);
  return s ? urlSection(lang, s) : undefined;
}

/** Clé de tri alphabétique : sans article initial ni accents. */
export function cleTri(texte: string): string {
  return texte
    .replace(/^(l’|l'|le |la |les |the |a |an )/i, '')
    .replace(/^« ?/, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

export const urlRecherche = (lang: Langue) => `/${lang}/${lang === 'fr' ? 'recherche' : 'search'}/`;
export const urlNouveautes = (lang: Langue) => `/${lang}/${lang === 'fr' ? 'nouveautes' : 'whats-new'}/`;

/** Liens (url + titre) vers une liste d'ids du plan, pour les pages Ressources. */
export async function liensVers(lang: Langue, ids: string[], sections: Section[]) {
  const fiches = await fichesParId(lang);
  return Promise.all(
    ids.map(async (id) => ({ href: (await urlId(lang, id, sections))!, titre: fiches.get(id)?.data.titre ?? titrePrevu(id, lang, sections) ?? id })),
  );
}
export const urlCommentaires = (lang: Langue) => `/${lang}/${lang === 'fr' ? 'commentaires' : 'comments'}/`;
export const urlQuiz = (lang: Langue) => `/${lang}/quiz/`;

/** Pages d'information (à propos, mentions légales, licence, règles des commentaires). */
export type PageInfo = 'a-propos' | 'mentions-legales' | 'licence' | 'regles-commentaires';
const slugsInfo: Record<PageInfo, Record<Langue, string>> = {
  'a-propos': { fr: 'a-propos', en: 'about' },
  'mentions-legales': { fr: 'mentions-legales', en: 'legal-notice' },
  licence: { fr: 'licence', en: 'license' },
  'regles-commentaires': { fr: 'commentaires/regles', en: 'comments/rules' },
};
export const urlInfo = (lang: Langue, page: PageInfo) => `/${lang}/${slugsInfo[page][lang]}/`;

/** Paragraphe « À quoi ça sert ? » d'une fiche (fin de la couche Simple), découpé en morceaux de texte
 *  et de liens internes, pour l'afficher hors de la fiche (pages des simulations). */
export async function usagesFiche(lang: Langue, f: Fiche, sections: Section[]) {
  const titre = lang === 'fr' ? '**À quoi ça sert ?**' : '**What is it for?**';
  const ligne = (f.body ?? '').split(/\r?\n/).find((l) => l.startsWith(titre));
  if (!ligne) return undefined;
  const texte = ligne
    .slice(titre.length)
    .trim()
    .replace(/<Terme[^>]*>(.*?)<\/Terme>/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1');
  const morceaux: { texte: string; href?: string }[] = [];
  let dernier = 0;
  for (const m of texte.matchAll(/<Lien id="([^"]+)">(.*?)<\/Lien>/g)) {
    morceaux.push({ texte: texte.slice(dernier, m.index) });
    morceaux.push({ texte: m[2], href: await urlId(lang, m[1], sections) });
    dernier = m.index! + m[0].length;
  }
  morceaux.push({ texte: texte.slice(dernier) });
  return morceaux;
}
