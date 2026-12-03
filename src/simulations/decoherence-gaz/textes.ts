export const textes = {
  fr: {
    lancer: 'Envoyer des molécules',
    pause: 'Pause',
    effacer: 'Effacer l’écran',
    gaz: 'Quantité de gaz dans l’appareil',
    compteur: (n: number) => `${n.toLocaleString('fr-FR')} molécule${n > 1 ? 's' : ''} détectée${n > 1 ? 's' : ''}`,
    source: 'source',
    ecran: 'écran',
    lecture: (N: number, V: number) =>
      `En moyenne ${N.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} collision${N >= 2 ? 's' : ''} avec le gaz par molécule · netteté des bandes : ${Math.round(V * 100)} %`,
    annonce: (N: number, V: number) =>
      N === 0
        ? 'Vide parfait : rien ne heurte les molécules, les bandes d’interférence sont nettes.'
        : V < 0.05
          ? 'Beaucoup de gaz : chaque molécule est heurtée de nombreuses fois, l’environnement « sait » par où elle est passée. Les bandes ont disparu.'
          : `Un peu de gaz : les collisions emportent une partie de l’information sur le chemin. Les bandes ne sont plus nettes qu’à ${Math.round(V * 100)} %.`,
    note: 'Chaque collision emporte une partie de l’information sur le chemin (valeur choisie pour l’illustration).',
  },
  en: {
    lancer: 'Send molecules',
    pause: 'Pause',
    effacer: 'Clear the screen',
    gaz: 'Amount of gas in the apparatus',
    compteur: (n: number) => `${n.toLocaleString('en-GB')} molecule${n > 1 ? 's' : ''} detected`,
    source: 'source',
    ecran: 'screen',
    lecture: (N: number, V: number) =>
      `On average ${N.toLocaleString('en-GB', { maximumFractionDigits: 1 })} collision${N === 1 ? '' : 's'} with the gas per molecule · band sharpness: ${Math.round(V * 100)}%`,
    annonce: (N: number, V: number) =>
      N === 0
        ? 'Perfect vacuum: nothing hits the molecules, the interference bands are sharp.'
        : V < 0.05
          ? 'Lots of gas: each molecule is hit many times, the environment “knows” which way it went. The bands have disappeared.'
          : `A little gas: the collisions carry away part of the information about the path. The bands are only ${Math.round(V * 100)}% sharp.`,
    note: 'Each collision carries away part of the information about the path (value chosen for illustration).',
  },
};
