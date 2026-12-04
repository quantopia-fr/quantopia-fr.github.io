const nf = (n: number) => n.toLocaleString('fr-FR');
const ne = (n: number) => n.toLocaleString('en-GB');

export const textes = {
  fr: {
    attention:
      'Attention : le disque qui tourne est une image pour nous aider à comprendre. Le spin n’est pas une vraie rotation, c’est une propriété quantique qui se comporte comme un petit aimant qui ne peut prendre que certaines valeurs.',
    modes: 'Choisir l’expérience',
    modeMesure: 'Mesurer le spin',
    modeDeuxAxes: 'Deux aimants qui se contredisent',
    angle: 'Direction de la flèche (angle avec la verticale)',
    aideGlisser: 'Tu peux aussi faire tourner la flèche en la faisant glisser avec la souris ou le doigt.',
    un: 'Envoyer 1 particule',
    cent: 'Envoyer 100 particules',
    effacer: 'Remettre à zéro',
    pause: 'Arrêter la rotation',
    lecture: 'Relancer la rotation',
    aimantMilieu: 'Aimant horizontal au milieu',
    particule: 'particule',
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
    total: (n: number) => `${nf(n)} particule${n > 1 ? 's' : ''} mesurée${n > 1 ? 's' : ''}`,
    resultat: (haut: boolean) =>
      `La particule ressort ${haut ? 'en haut (spin ↑)' : 'en bas (spin ↓)'}. Jamais entre les deux. Sa flèche pointe maintenant ${haut ? 'vers le haut' : 'vers le bas'}.`,
    bilan: (h: number, b: number) => `En haut : ${nf(h)}. En bas : ${nf(b)}.`,
    deuxAxesIntro:
      'Les particules passent dans trois aimants. Le premier (vertical) ne garde que celles qui sortent en haut. Le deuxième (horizontal) ne garde que celles qui sortent à droite. Le troisième (vertical) mesure à nouveau : haut ou bas ?',
    deuxAxesSans:
      'Sans aimant au milieu : les particules gardées « en haut » par le premier aimant ressortent toutes en haut du dernier. La mesure verticale se répète.',
    resultatDeuxAxes: (etape: string) => etape,
    etapes: {
      bloque1: 'Sortie en bas du premier aimant : particule arrêtée.',
      bloque2: 'Sortie à gauche de l’aimant horizontal : particule arrêtée.',
      final: (haut: boolean, milieu: boolean) =>
        `Dernier aimant : ${haut ? 'en haut ↑' : 'en bas ↓'}.${milieu && !haut ? ' La mesure horizontale a effacé le « haut » de la première mesure.' : ''}`,
    },
    bilanDeuxAxes: (h: number, b: number, milieu: boolean) =>
      `Au dernier aimant : ${nf(h)} en haut, ${nf(b)} en bas.${milieu ? ' Prévu : moitié-moitié, car la mesure horizontale efface la mesure verticale.' : ' Prévu : toutes en haut.'}`,
    bloch: 'Pour aller plus loin : la sphère de Bloch',
    blochTexte: [
      'Les physiciens représentent l’état d’un spin par une flèche dans une sphère, la sphère de Bloch. Ici, c’est la même flèche que celle de la particule.',
      'En haut du pôle : l’état « haut » ↑. En bas : l’état « bas » ↓. Attention, sur la sphère ils sont opposés, mais dans le calcul ce sont deux états qui s’excluent complètement.',
      'Une flèche qui fait un angle θ avec la verticale correspond à l’état cos(θ/2) |↑⟩ + sin(θ/2) |↓⟩. La chance de trouver « haut » vaut cos²(θ/2) : c’est la règle de Born.',
    ],
    blochAria: (a: number) => `Sphère de Bloch : flèche à ${a}° du pôle « haut ».`,
  },
  en: {
    attention:
      'Careful: the spinning disc is a picture to help us understand. Spin is not a real rotation. It is a quantum property that behaves like a tiny magnet that can only take certain values.',
    modes: 'Choose the experiment',
    modeMesure: 'Measure the spin',
    modeDeuxAxes: 'Two magnets that contradict each other',
    angle: 'Direction of the arrow (angle from vertical)',
    aideGlisser: 'You can also turn the arrow by dragging it with the mouse or your finger.',
    un: 'Send 1 particle',
    cent: 'Send 100 particles',
    effacer: 'Reset',
    pause: 'Stop the rotation',
    lecture: 'Restart the rotation',
    aimantMilieu: 'Horizontal magnet in the middle',
    particule: 'particle',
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
    total: (n: number) => `${ne(n)} particle${n > 1 ? 's' : ''} measured`,
    resultat: (haut: boolean) =>
      `The particle comes out ${haut ? 'at the top (spin ↑)' : 'at the bottom (spin ↓)'}. Never in between. Its arrow now points ${haut ? 'up' : 'down'}.`,
    bilan: (h: number, b: number) => `Top: ${ne(h)}. Bottom: ${ne(b)}.`,
    deuxAxesIntro:
      'The particles go through three magnets. The first (vertical) keeps only those that come out at the top. The second (horizontal) keeps only those that come out on the right. The third (vertical) measures again: up or down?',
    deuxAxesSans:
      'With no magnet in the middle: the particles kept “up” by the first magnet all come out at the top of the last one. The vertical measurement repeats itself.',
    resultatDeuxAxes: (etape: string) => etape,
    etapes: {
      bloque1: 'Came out at the bottom of the first magnet: particle stopped.',
      bloque2: 'Came out on the left of the horizontal magnet: particle stopped.',
      final: (haut: boolean, milieu: boolean) =>
        `Last magnet: ${haut ? 'up ↑' : 'down ↓'}.${milieu && !haut ? ' The horizontal measurement erased the “up” from the first measurement.' : ''}`,
    },
    bilanDeuxAxes: (h: number, b: number, milieu: boolean) =>
      `At the last magnet: ${ne(h)} up, ${ne(b)} down.${milieu ? ' Expected: half and half, because the horizontal measurement erases the vertical one.' : ' Expected: all up.'}`,
    bloch: 'Going further: the Bloch sphere',
    blochTexte: [
      'Physicists draw the state of a spin as an arrow inside a sphere, the Bloch sphere. Here, it is the same arrow as the particle’s.',
      'At the top pole: the “up” state ↑. At the bottom: the “down” state ↓. Careful: on the sphere they are opposite, but in the calculation they are two states that completely exclude each other.',
      'An arrow at an angle θ from vertical corresponds to the state cos(θ/2) |↑⟩ + sin(θ/2) |↓⟩. The chance of finding “up” is cos²(θ/2): this is the Born rule.',
    ],
    blochAria: (a: number) => `Bloch sphere: arrow at ${a}° from the “up” pole.`,
  },
};
