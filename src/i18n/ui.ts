export const langues = ['fr', 'en'] as const;
export type Langue = (typeof langues)[number];
export const autreLangue = (l: Langue): Langue => (l === 'fr' ? 'en' : 'fr');
export const estLangue = (x: unknown): x is Langue => x === 'fr' || x === 'en';

export const nomSite = { fr: 'Quantique pour tous', en: 'Quantum for Everyone' } as const;
export const accroche = {
  fr: 'La physique quantique expliquée simplement',
  en: 'Quantum physics explained simply',
} as const;

export const ui = {
  fr: {
    allerAuContenu: 'Aller au contenu',
    sections: 'Sections',
    parcours: 'Parcours débutant',
    simulations: 'Simulations',
    accueil: 'Accueil',
    texteTaille: 'Texte plus grand',
    changerLangue: 'English',
    changerLangueAria: 'Read this page in English',
    rechercher: 'Rechercher une notion…',
    rechercheBientot: 'La recherche sera disponible bientôt.',
    commencer: 'Commencer le parcours',
    parcoursIntro:
      'Huit étapes, dans l’ordre, pour aller des atomes jusqu’aux phénomènes les plus étonnants de la quantique.',
    carte: 'Carte des sections',
    bientot: 'bientôt',
    etape: 'Étape',
    fichesPrevues: 'Les fiches de cette section',
    enUnePhrase: 'En une phrase',
    simple: 'Explication simple',
    vraiment: 'Ce qui se passe vraiment',
    experience: 'L’expérience qui le prouve',
    ideesRecues: 'Idées reçues',
    mythe: 'Idée reçue',
    realite: 'En réalité',
    plusLoin: 'Pour aller plus loin',
    plusLoinAide: 'Les équations, pour les curieux. Pas besoin de les comprendre pour suivre.',
    voisines: 'Fiches voisines',
    sources: 'Sources',
    brouillon: 'Brouillon : cette fiche est en cours de relecture scientifique.',
    verifieLe: 'Dernière vérification scientifique :',
    statut: {
      demontre: 'Démontré par l’expérience',
      interprete: 'Interprétation (débattue)',
      speculatif: 'Hypothèse spéculative',
    },
    statutAide: {
      demontre: 'Ce que dit cette fiche est confirmé par de nombreuses expériences.',
      interprete:
        'Les expériences sont claires, mais les physiciens débattent de ce qu’elles signifient.',
      speculatif: 'Une idée sérieuse, mais pas encore confirmée par l’expérience.',
    },
    aVerifier: 'À vérifier',
    piedDePage:
      'Un projet de vulgarisation : chaque fiche distingue ce qui est démontré, interprété ou spéculatif.',
    pagePerdue: 'Cette page s’est perdue dans une superposition.',
    retourAccueil: 'Retour à l’accueil',
    section: 'Section',
  },
  en: {
    allerAuContenu: 'Skip to content',
    sections: 'Sections',
    parcours: 'Beginner path',
    simulations: 'Simulations',
    accueil: 'Home',
    texteTaille: 'Larger text',
    changerLangue: 'Français',
    changerLangueAria: 'Lire cette page en français',
    rechercher: 'Search for an idea…',
    rechercheBientot: 'Search is coming soon.',
    commencer: 'Start the path',
    parcoursIntro:
      'Eight steps, in order, to go from atoms to the most surprising phenomena of quantum physics.',
    carte: 'Map of sections',
    bientot: 'soon',
    etape: 'Step',
    fichesPrevues: 'Pages in this section',
    enUnePhrase: 'In one sentence',
    simple: 'Simple explanation',
    vraiment: 'What is really going on',
    experience: 'The experiment that proves it',
    ideesRecues: 'Common misconceptions',
    mythe: 'Misconception',
    realite: 'In reality',
    plusLoin: 'Going further',
    plusLoinAide: 'The equations, for the curious. You don’t need them to follow along.',
    voisines: 'Related pages',
    sources: 'Sources',
    brouillon: 'Draft: this page is being scientifically reviewed.',
    verifieLe: 'Last scientific check:',
    statut: {
      demontre: 'Proven by experiment',
      interprete: 'Interpretation (debated)',
      speculatif: 'Speculative hypothesis',
    },
    statutAide: {
      demontre: 'What this page says is confirmed by many experiments.',
      interprete: 'The experiments are clear, but physicists debate what they mean.',
      speculatif: 'A serious idea, but not yet confirmed by experiment.',
    },
    aVerifier: 'To be checked',
    piedDePage:
      'An outreach project: every page separates what is proven, interpreted or speculative.',
    pagePerdue: 'This page got lost in a superposition.',
    retourAccueil: 'Back to home',
    section: 'Section',
  },
} as const;

/** Parcours débutant : ids de fiches, dans l'ordre. */
export const parcoursDebutant = [
  'atome',
  'origine-masse',
  'dualite-onde-corpuscule',
  'fonction-onde',
  'superposition',
  'effondrement',
  'intrication',
  'effet-tunnel',
] as const;
