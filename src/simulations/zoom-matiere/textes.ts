export interface Etape {
  nom: string;
  texte: string;
}

export const textes = {
  fr: {
    curseur: 'Zoom',
    largeur: 'Largeur de la vue',
    agrandissement: 'agrandissement',
    aller: 'Aller à :',
    boutons: ['Pomme', 'Cellules', 'Molécules', 'Atome', 'Noyau', 'Proton'],
    etapes: [
      { nom: 'Une pomme', texte: 'Une pomme d’environ 8 cm. Fais glisser le curseur pour zoomer vers son centre.' },
      { nom: 'Les cellules', texte: 'La chair de la pomme est faite de cellules, de l’ordre d’un dixième de millimètre. Chaque cellule a un noyau (le petit rond).' },
      { nom: 'Dans une cellule', texte: 'À l’intérieur d’une cellule : surtout de l’eau, avec des sucres et d’autres molécules dissoutes.' },
      { nom: 'Des molécules d’eau', texte: 'Des molécules d’eau, d’environ trois dixièmes de nanomètre : un atome d’oxygène (gros nuage) et deux d’hydrogène.' },
      { nom: 'Un atome d’oxygène', texte: 'Un atome d’oxygène. Le nuage montre où l’on peut trouver ses 8 électrons. Le noyau, au centre, est encore bien trop petit pour être visible.' },
      { nom: 'Presque rien…', texte: 'On zoome vers le centre de l’atome. Le noyau n’est encore qu’un point : il est des dizaines de milliers de fois plus petit que l’atome.' },
      { nom: 'Le noyau', texte: 'Le noyau d’oxygène : 8 protons (dorés) et 8 neutrons (bleus), serrés en quelques femtomètres. Il contient presque toute la masse de l’atome.' },
      { nom: 'Un proton', texte: 'Un proton, d’environ 0,84 femtomètre de rayon, fait de trois quarks reliés par des gluons. Aucune expérience n’a trouvé de taille aux quarks : ils sont dessinés comme des points.' },
    ] as Etape[],
    noyauMarque: 'noyau (trop petit pour être vu)',
    noteEchelle: 'Tailles réelles ; disposition des objets schématique.',
  },
  en: {
    curseur: 'Zoom',
    largeur: 'Width of the view',
    agrandissement: 'magnification',
    aller: 'Go to:',
    boutons: ['Apple', 'Cells', 'Molecules', 'Atom', 'Nucleus', 'Proton'],
    etapes: [
      { nom: 'An apple', texte: 'An apple about 8 cm across. Drag the slider to zoom in towards its centre.' },
      { nom: 'Cells', texte: 'The flesh of the apple is made of cells, around a tenth of a millimetre across. Each cell has a nucleus (the small round shape).' },
      { nom: 'Inside a cell', texte: 'Inside a cell: mostly water, with sugars and other molecules dissolved in it.' },
      { nom: 'Water molecules', texte: 'Water molecules, about three tenths of a nanometre across: one oxygen atom (big cloud) and two hydrogen atoms.' },
      { nom: 'An oxygen atom', texte: 'An oxygen atom. The cloud shows where its 8 electrons can be found. The nucleus, in the middle, is still far too small to be seen.' },
      { nom: 'Almost nothing…', texte: 'Zooming towards the centre of the atom. The nucleus is still only a dot: it is tens of thousands of times smaller than the atom.' },
      { nom: 'The nucleus', texte: 'The oxygen nucleus: 8 protons (gold) and 8 neutrons (blue), packed into a few femtometres. It holds almost all the atom’s mass.' },
      { nom: 'A proton', texte: 'A proton, about 0.84 femtometre in radius, made of three quarks linked by gluons. No experiment has found a size for quarks: they are drawn as points.' },
    ] as Etape[],
    noyauMarque: 'nucleus (too small to see)',
    noteEchelle: 'Real sizes; arrangement of objects is schematic.',
  },
};
