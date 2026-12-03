export const textes = {
  fr: {
    lancer: 'Lancer',
    pause: 'Pause',
    recommencer: 'Recommencer',
    largeur: 'Largeur de départ',
    vitesse: 'Vitesse',
    onde: 'onde ψ (partie réelle)',
    carte: 'carte des chances |ψ|²',
    lecture: (sx: string, sx0: string, sp: string) =>
      `Flou sur la position : ${sx} (au départ ${sx0}) · flou sur la vitesse : ${sp} (il ne change pas)`,
    unites: 'Unités choisies pour que ħ = m = 1.',
    annonce: (sx0: number) =>
      sx0 < 1
        ? 'Paquet de départ étroit : la position est précise, mais la vitesse est floue, donc le paquet s’étale vite.'
        : 'Paquet de départ large : la position est floue, mais la vitesse est précise, donc le paquet s’étale lentement.',
  },
  en: {
    lancer: 'Start',
    pause: 'Pause',
    recommencer: 'Restart',
    largeur: 'Starting width',
    vitesse: 'Speed',
    onde: 'wave ψ (real part)',
    carte: 'map of chances |ψ|²',
    lecture: (sx: string, sx0: string, sp: string) =>
      `Blur in position: ${sx} (at the start ${sx0}) · blur in speed: ${sp} (it does not change)`,
    unites: 'Units chosen so that ħ = m = 1.',
    annonce: (sx0: number) =>
      sx0 < 1
        ? 'Narrow starting packet: the position is precise, but the speed is blurred, so the packet spreads quickly.'
        : 'Wide starting packet: the position is blurred, but the speed is precise, so the packet spreads slowly.',
  },
};
