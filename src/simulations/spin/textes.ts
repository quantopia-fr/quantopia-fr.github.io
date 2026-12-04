const nf = (n: number) => n.toLocaleString('fr-FR');
const ne = (n: number) => n.toLocaleString('en-GB');

export const textes = {
  fr: {
    attention:
      'Comment lire la simulation. On envoie un électron (un électron entier) entre deux gros aimants. Chaque électron est un minuscule aimant : la flèche montre dans quel sens il pointe. Le gros aimant pousse tout l’électron vers le haut ou vers le bas. Il ne sort qu’à deux endroits, jamais entre les deux. Le disque qui tourne n’est qu’une image : en vrai, rien ne tourne. (Dans la vraie expérience de 1922, on envoyait des atomes d’argent, qui se comportent ici comme un électron.)',
    modes: 'Choisir l’expérience',
    modeMesure: 'Mesurer le spin',
    modeDeuxAxes: 'Deux aimants qui se contredisent',
    angle: 'Sens du petit aimant de l’électron (angle de la flèche avec la verticale)',
    aideGlisser: 'Tu peux aussi faire tourner la flèche en la faisant glisser avec la souris ou le doigt.',
    un: 'Envoyer 1 électron',
    cent: 'Envoyer 100 électrons',
    effacer: 'Remettre à zéro',
    pause: 'Arrêter la rotation',
    lecture: 'Relancer la rotation',
    aimantMilieu: 'Aimant horizontal au milieu',
    particule: 'électron',
    aimant: 'aimant',
    aimantV: 'aimant vertical',
    aimantH: 'aimant horizontal',
    ecran: 'écran',
    source: 'source',
    bloque: 'bloqué',
    haut: 'haut ↑',
    bas: 'bas ↓',
    droite: 'droite →',
    prevu: 'prévu',
    obtenu: 'obtenu',
    etat: (a: number, p: number) =>
      `Flèche à ${a}° de la verticale. Chance de sortir en haut : ${p} %. Chance de sortir en bas : ${100 - p} %.`,
    total: (n: number) => `${nf(n)} électron${n > 1 ? 's' : ''} mesuré${n > 1 ? 's' : ''}`,
    resultat: (haut: boolean) =>
      `L’électron ressort ${haut ? 'en haut (spin ↑)' : 'en bas (spin ↓)'}. Jamais entre les deux. Sa flèche pointe maintenant ${haut ? 'vers le haut' : 'vers le bas'}.`,
    bilan: (h: number, b: number) => `En haut : ${nf(h)}. En bas : ${nf(b)}.`,
    deuxAxesIntro:
      'Les électrons passent dans trois aimants. Le premier (vertical) ne garde que ceux qui sortent en haut. Le deuxième (horizontal) ne garde que ceux qui sortent à droite. Le troisième (vertical) mesure à nouveau : haut ou bas ?',
    deuxAxesSans:
      'Sans aimant au milieu : les électrons gardés « en haut » par le premier aimant ressortent tous en haut du dernier. La mesure verticale se répète.',
    resultatDeuxAxes: (etape: string) => etape,
    etapes: {
      bloque1: 'Sorti en bas du premier aimant : électron arrêté.',
      bloque2: 'Sorti à gauche de l’aimant horizontal : électron arrêté.',
      final: (haut: boolean, milieu: boolean) =>
        `Dernier aimant : ${haut ? 'en haut ↑' : 'en bas ↓'}.${milieu && !haut ? ' La mesure horizontale a effacé le « haut » de la première mesure.' : ''}`,
    },
    bilanDeuxAxes: (h: number, b: number, milieu: boolean) =>
      `Au dernier aimant : ${nf(h)} en haut, ${nf(b)} en bas.${milieu ? ' Prévu : moitié-moitié, car la mesure horizontale efface la mesure verticale.' : ' Prévu : tous en haut.'}`,
    bloch: 'Pour aller plus loin : la sphère de Bloch',
    blochTexte: [
      'Les physiciens représentent l’état d’un spin par une flèche dans une sphère, la sphère de Bloch. Ici, c’est la même flèche que celle de l’électron.',
      'En haut du pôle : l’état « haut » ↑. En bas : l’état « bas » ↓. Attention, sur la sphère ils sont opposés, mais dans le calcul ce sont deux états qui s’excluent complètement.',
      'Une flèche qui fait un angle θ avec la verticale correspond à l’état cos(θ/2) |↑⟩ + sin(θ/2) |↓⟩. La chance de trouver « haut » vaut cos²(θ/2) : c’est la règle de Born.',
    ],
    blochAria: (a: number) => `Sphère de Bloch : flèche à ${a}° du pôle « haut ».`,
  },
  en: {
    attention:
      'How to read the simulation. We send an electron (a whole electron) between two big magnets. Every electron is a tiny magnet: the arrow shows which way it points. The big magnet pushes the whole electron up or down. It only ever comes out in two places, never in between. The spinning disc is only a picture: in reality, nothing spins. (In the real 1922 experiment, silver atoms were sent, and here they behave like an electron.)',
    modes: 'Choose the experiment',
    modeMesure: 'Measure the spin',
    modeDeuxAxes: 'Two magnets that contradict each other',
    angle: 'Which way the electron’s tiny magnet points (angle of the arrow from vertical)',
    aideGlisser: 'You can also turn the arrow by dragging it with the mouse or your finger.',
    un: 'Send 1 electron',
    cent: 'Send 100 electrons',
    effacer: 'Reset',
    pause: 'Stop the rotation',
    lecture: 'Restart the rotation',
    aimantMilieu: 'Horizontal magnet in the middle',
    particule: 'electron',
    aimant: 'magnet',
    aimantV: 'vertical magnet',
    aimantH: 'horizontal magnet',
    ecran: 'screen',
    source: 'source',
    bloque: 'blocked',
    haut: 'up ↑',
    bas: 'down ↓',
    droite: 'right →',
    prevu: 'expected',
    obtenu: 'measured',
    etat: (a: number, p: number) =>
      `Arrow at ${a}° from vertical. Chance of coming out at the top: ${p}%. Chance of coming out at the bottom: ${100 - p}%.`,
    total: (n: number) => `${ne(n)} electron${n > 1 ? 's' : ''} measured`,
    resultat: (haut: boolean) =>
      `The electron comes out ${haut ? 'at the top (spin ↑)' : 'at the bottom (spin ↓)'}. Never in between. Its arrow now points ${haut ? 'up' : 'down'}.`,
    bilan: (h: number, b: number) => `Top: ${ne(h)}. Bottom: ${ne(b)}.`,
    deuxAxesIntro:
      'The electrons go through three magnets. The first (vertical) keeps only those that come out at the top. The second (horizontal) keeps only those that come out on the right. The third (vertical) measures again: up or down?',
    deuxAxesSans:
      'With no magnet in the middle: the electrons kept “up” by the first magnet all come out at the top of the last one. The vertical measurement repeats itself.',
    resultatDeuxAxes: (etape: string) => etape,
    etapes: {
      bloque1: 'Came out at the bottom of the first magnet: electron stopped.',
      bloque2: 'Came out on the left of the horizontal magnet: electron stopped.',
      final: (haut: boolean, milieu: boolean) =>
        `Last magnet: ${haut ? 'up ↑' : 'down ↓'}.${milieu && !haut ? ' The horizontal measurement erased the “up” from the first measurement.' : ''}`,
    },
    bilanDeuxAxes: (h: number, b: number, milieu: boolean) =>
      `At the last magnet: ${ne(h)} up, ${ne(b)} down.${milieu ? ' Expected: half and half, because the horizontal measurement erases the vertical one.' : ' Expected: all up.'}`,
    bloch: 'Going further: the Bloch sphere',
    blochTexte: [
      'Physicists draw the state of a spin as an arrow inside a sphere, the Bloch sphere. Here, it is the same arrow as the electron’s.',
      'At the top pole: the “up” state ↑. At the bottom: the “down” state ↓. Careful: on the sphere they are opposite, but in the calculation they are two states that completely exclude each other.',
      'An arrow at an angle θ from vertical corresponds to the state cos(θ/2) |↑⟩ + sin(θ/2) |↓⟩. The chance of finding “up” is cos²(θ/2): this is the Born rule.',
    ],
    blochAria: (a: number) => `Bloch sphere: arrow at ${a}° from the “up” pole.`,
  },
};
