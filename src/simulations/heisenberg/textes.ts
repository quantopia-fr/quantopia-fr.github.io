export const textes = {
  fr: {
    largeur: 'Largeur de l’onde (position)',
    position: 'Position de l’électron',
    vitesse: 'Vitesse de l’électron',
    mesurerX: 'Mesurer la position de 100 électrons',
    mesurerV: 'Mesurer la vitesse de 100 électrons',
    effacer: 'Effacer les mesures',
    nm: 'nm',
    kms: 'km/s',
    produit: (dx: string, dv: string, p: string) =>
      `Flou en position : ${dx} nm · Flou en vitesse : ${dv} km/s · Produit : ${p} nm·km/s (le minimum permis est 57,9).`,
    annonceX: (n: number) =>
      `${n} positions mesurées, chacune sur un électron préparé de la même façon. Elles s’étalent selon la courbe du haut.`,
    annonceV: (n: number) =>
      `${n} vitesses mesurées, chacune sur un électron préparé de la même façon. Elles s’étalent selon la courbe du bas.`,
    note: 'Électron décrit par un paquet d’onde gaussien, au repos en moyenne. Chaque mesure utilise un nouvel électron, préparé dans le même état.',
    decimal: ',',
  },
  en: {
    largeur: 'Width of the wave (position)',
    position: 'Position of the electron',
    vitesse: 'Speed of the electron',
    mesurerX: 'Measure the position of 100 electrons',
    mesurerV: 'Measure the speed of 100 electrons',
    effacer: 'Clear measurements',
    nm: 'nm',
    kms: 'km/s',
    produit: (dx: string, dv: string, p: string) =>
      `Position spread: ${dx} nm · Speed spread: ${dv} km/s · Product: ${p} nm·km/s (the minimum allowed is 57.9).`,
    annonceX: (n: number) =>
      `${n} positions measured, each on an electron prepared the same way. They spread out following the top curve.`,
    annonceV: (n: number) =>
      `${n} speeds measured, each on an electron prepared the same way. They spread out following the bottom curve.`,
    note: 'Electron described by a Gaussian wave packet, at rest on average. Each measurement uses a new electron, prepared in the same state.',
    decimal: '.',
  },
};
