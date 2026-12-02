export const textes = {
  fr: {
    angle: 'Polarisation du photon (angle avec la verticale)',
    un: 'Envoyer 1 photon',
    cent: 'Envoyer 100 photons',
    effacer: 'Remettre à zéro',
    remesurer: 'Remesurer ce même photon',
    vertical: 'Détecteur « vertical »',
    horizontal: 'Détecteur « horizontal »',
    source: 'source',
    separateur: 'séparateur',
    prevu: 'prévu',
    obtenu: 'obtenu',
    total: (n: number) => `${n.toLocaleString('fr-FR')} photon${n > 1 ? 's' : ''} envoyé${n > 1 ? 's' : ''}`,
    clic: (v: boolean) => `Clic dans le détecteur ${v ? '« vertical »' : '« horizontal »'}.`,
    apres: (v: boolean) =>
      `Ce photon est maintenant polarisé ${v ? 'verticalement' : 'horizontalement'}. Si on le remesure, on obtient le même résultat à coup sûr.`,
    encore: (v: boolean) => `Remesuré : encore ${v ? '« vertical »' : '« horizontal »'}, comme prévu.`,
    etat: (a: number, pv: number) =>
      `Photon à ${a}° : superposition de « vertical » (chance ${pv} %) et « horizontal » (chance ${100 - pv} %).`,
  },
  en: {
    angle: 'Photon polarisation (angle from vertical)',
    un: 'Send 1 photon',
    cent: 'Send 100 photons',
    effacer: 'Reset',
    remesurer: 'Measure this same photon again',
    vertical: '“Vertical” detector',
    horizontal: '“Horizontal” detector',
    source: 'source',
    separateur: 'splitter',
    prevu: 'expected',
    obtenu: 'measured',
    total: (n: number) => `${n.toLocaleString('en-GB')} photon${n > 1 ? 's' : ''} sent`,
    clic: (v: boolean) => `Click in the ${v ? '“vertical”' : '“horizontal”'} detector.`,
    apres: (v: boolean) =>
      `This photon is now polarised ${v ? 'vertically' : 'horizontally'}. Measure it again and you are certain to get the same result.`,
    encore: (v: boolean) => `Measured again: ${v ? '“vertical”' : '“horizontal”'} again, as expected.`,
    etat: (a: number, pv: number) =>
      `Photon at ${a}°: a superposition of “vertical” (chance ${pv}%) and “horizontal” (chance ${100 - pv}%).`,
  },
};
