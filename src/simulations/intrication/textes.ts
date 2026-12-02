export const textes = {
  fr: {
    angleA: 'Angle d’Alice',
    angleB: 'Angle de Bob',
    une: 'Envoyer 1 paire',
    cent: 'Envoyer 100 paires',
    effacer: 'Remettre à zéro',
    alice: 'Alice',
    bob: 'Bob',
    source: 'source de paires',
    passe: 'passe',
    bloque: 'ne passe pas',
    identiques: 'Résultats identiques',
    prevu: (p: number) => `prévu par la physique quantique : ${p} %`,
    seul: (nom: string, p: number) => `${nom} seule : son photon passe ${p} % du temps`,
    seulB: (p: number) => `Bob seul : son photon passe ${p} % du temps`,
    paires: (n: number) => `${n.toLocaleString('fr-FR')} paire${n > 1 ? 's' : ''}`,
    lecture:
      'De chaque côté, c’est comme pile ou face (environ 50 %). Le lien n’apparaît que quand on compare les deux listes.',
    resultat: (a: boolean, b: boolean) =>
      `Alice : ${a ? 'passe' : 'ne passe pas'}. Bob : ${b ? 'passe' : 'ne passe pas'}. ${a === b ? 'Identiques.' : 'Différents.'}`,
  },
  en: {
    angleA: 'Alice’s angle',
    angleB: 'Bob’s angle',
    une: 'Send 1 pair',
    cent: 'Send 100 pairs',
    effacer: 'Reset',
    alice: 'Alice',
    bob: 'Bob',
    source: 'pair source',
    passe: 'passes',
    bloque: 'blocked',
    identiques: 'Matching results',
    prevu: (p: number) => `predicted by quantum physics: ${p}%`,
    seul: (nom: string, p: number) => `${nom} alone: her photon passes ${p}% of the time`,
    seulB: (p: number) => `Bob alone: his photon passes ${p}% of the time`,
    paires: (n: number) => `${n.toLocaleString('en-GB')} pair${n > 1 ? 's' : ''}`,
    lecture:
      'On each side, it is like tossing a coin (about 50%). The link only shows up when the two lists are compared.',
    resultat: (a: boolean, b: boolean) =>
      `Alice: ${a ? 'passes' : 'blocked'}. Bob: ${b ? 'passes' : 'blocked'}. ${a === b ? 'Matching.' : 'Different.'}`,
  },
};
