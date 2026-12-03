export const textes = {
  fr: {
    lancer: 'Envoyer des électrons',
    pause: 'Pause',
    effacer: 'Effacer l’écran',
    fiabilite: 'Fiabilité du détecteur',
    compteur: (n: number) => `${n.toLocaleString('fr-FR')} électron${n > 1 ? 's' : ''}`,
    source: 'source',
    detecteur: 'détecteur',
    ecran: 'écran',
    lecture: (D: number, V: number) =>
      `Le détecteur devine la bonne fente ${Math.round(((1 + D) / 2) * 100)} fois sur 100 · netteté des bandes : ${Math.round(V * 100)} %`,
    annonce: (D: number, V: number) =>
      D === 0
        ? 'Détecteur éteint : il n’interagit pas avec les électrons. Les bandes d’interférence sont nettes.'
        : D === 1
          ? 'Détecteur parfait : il sait toujours par quelle fente passe l’électron. Les bandes disparaissent complètement.'
          : `Détecteur partiel : il connaît un peu le chemin, et les bandes sont nettes à ${Math.round(V * 100)} %.`,
  },
  en: {
    lancer: 'Send electrons',
    pause: 'Pause',
    effacer: 'Clear the screen',
    fiabilite: 'Detector reliability',
    compteur: (n: number) => `${n.toLocaleString('en-GB')} electron${n > 1 ? 's' : ''}`,
    source: 'source',
    detecteur: 'detector',
    ecran: 'screen',
    lecture: (D: number, V: number) =>
      `The detector guesses the right slit ${Math.round(((1 + D) / 2) * 100)} times out of 100 · band sharpness: ${Math.round(V * 100)}%`,
    annonce: (D: number, V: number) =>
      D === 0
        ? 'Detector off: it does not interact with the electrons. The interference bands are sharp.'
        : D === 1
          ? 'Perfect detector: it always knows which slit the electron goes through. The bands disappear completely.'
          : `Partial detector: it knows the path a little, and the bands are ${Math.round(V * 100)}% sharp.`,
  },
};
