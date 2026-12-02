export const textes = {
  fr: {
    un: 'Envoyer 1 électron',
    continu: 'Envoyer en continu',
    pause: 'Pause',
    effacer: 'Effacer l’écran',
    detecteur: 'Détecteur aux fentes',
    ecart: 'Écart entre les fentes',
    compteur: (n: number) => `${n.toLocaleString('fr-FR')} électron${n > 1 ? 's' : ''} arrivé${n > 1 ? 's' : ''}`,
    source: 'source',
    ecran: 'écran',
    fente: (h: boolean) => `passé par la fente du ${h ? 'haut' : 'bas'}`,
    annonceSans:
      'Sans détecteur : au début, les points semblent au hasard. Avec beaucoup d’électrons, des bandes apparaissent.',
    annonceAvec:
      'Détecteur allumé : on sait par quelle fente passe chaque électron. Écran effacé. Les bandes ne se formeront plus.',
    bandes: 'Des bandes sont visibles : c’est une figure d’interférence.',
    pasDeBandes: 'Pas de bandes : juste une large tache.',
  },
  en: {
    un: 'Send 1 electron',
    continu: 'Send continuously',
    pause: 'Pause',
    effacer: 'Clear the screen',
    detecteur: 'Detector at the slits',
    ecart: 'Distance between slits',
    compteur: (n: number) => `${n.toLocaleString('en-GB')} electron${n > 1 ? 's' : ''} arrived`,
    source: 'source',
    ecran: 'screen',
    fente: (h: boolean) => `went through the ${h ? 'top' : 'bottom'} slit`,
    annonceSans: 'No detector: at first, the dots look random. With many electrons, bands appear.',
    annonceAvec:
      'Detector on: we know which slit each electron goes through. Screen cleared. The bands will no longer form.',
    bandes: 'Bands are visible: this is an interference pattern.',
    pasDeBandes: 'No bands: just one wide blur.',
  },
};
