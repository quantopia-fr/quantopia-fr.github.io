import type { Langue } from '../i18n/ui';

export interface InfoSimulation {
  id: string;
  slug: Record<Langue, string>;
  titre: Record<Langue, string>;
  /** Description textuelle complète (accessibilité : ce que montre la simulation). */
  description: Record<Langue, string>;
  /** Fiche qui l'explique. */
  fiche: string;
}

export const simulations: InfoSimulation[] = [
  {
    id: 'fentes-young',
    slug: { fr: 'fentes-de-young', en: 'double-slit' },
    titre: { fr: 'Les fentes de Young, avec ou sans détecteur', en: 'The double slit, with or without a detector' },
    description: {
      fr: 'Des électrons sont envoyés un par un vers une plaque percée de deux fentes. Chacun arrive en un seul point de l’écran, mais au fil des arrivées, des bandes claires et sombres apparaissent : une figure d’interférence. Si l’on active un détecteur qui révèle par quelle fente passe chaque électron, les bandes disparaissent.',
      en: 'Electrons are sent one at a time towards a plate with two slits. Each one lands at a single point on the screen, but as they pile up, light and dark bands appear: an interference pattern. If you switch on a detector that reveals which slit each electron goes through, the bands disappear.',
    },
    fiche: 'dualite-onde-corpuscule',
  },
  {
    id: 'carte-probabilites',
    slug: { fr: 'carte-des-probabilites', en: 'probability-map' },
    titre: { fr: 'La carte des probabilités ψ', en: 'The probability map ψ' },
    description: {
      fr: 'Une particule enfermée dans une boîte. La courbe montre sa fonction d’onde, et la zone colorée la carte des probabilités : là où elle est haute, on a plus de chances de trouver la particule. Chaque mesure donne une seule position ; avec beaucoup de mesures, l’histogramme reproduit la carte.',
      en: 'A particle trapped in a box. The curve shows its wave function, and the coloured area the probability map: where it is high, the particle is more likely to be found. Each measurement gives a single position; with many measurements, the histogram reproduces the map.',
    },
    fiche: 'fonction-onde',
  },
  {
    id: 'superposition-mesure',
    slug: { fr: 'superposition-et-mesure', en: 'superposition-and-measurement' },
    titre: { fr: 'Superposition et mesure d’un photon', en: 'Superposition and measurement of a photon' },
    description: {
      fr: 'Des photons, un par un, arrivent sur un séparateur qui les envoie soit vers le détecteur « vertical », soit vers le détecteur « horizontal ». En tournant la polarisation des photons, on change les chances de chaque résultat. Chaque photon ne donne qu’un seul clic, au hasard, mais les proportions suivent exactement la prédiction quantique.',
      en: 'Photons arrive one at a time at a splitter that sends each one either to the “vertical” detector or the “horizontal” detector. Turning the photons’ polarisation changes the odds of each result. Each photon gives just one click, at random, but the proportions follow the quantum prediction exactly.',
    },
    fiche: 'superposition',
  },
  {
    id: 'intrication',
    slug: { fr: 'intrication', en: 'entanglement' },
    titre: { fr: 'Deux photons intriqués', en: 'Two entangled photons' },
    description: {
      fr: 'Une source envoie des paires de photons intriqués, l’un vers Alice, l’autre vers Bob. Chacun choisit l’angle de son analyseur. De chaque côté, les résultats semblent tirés à pile ou face. Mais en comparant les deux listes, on découvre qu’ils sont liés : avec des angles égaux, ils sont toujours identiques.',
      en: 'A source sends pairs of entangled photons, one to Alice, the other to Bob. Each chooses the angle of their analyser. On each side, the results look like coin tosses. But comparing the two lists shows they are linked: with equal angles, they always match.',
    },
    fiche: 'intrication',
  },
  {
    id: 'zoom-matiere',
    slug: { fr: 'zoom-pomme-atome-noyau', en: 'zoom-apple-atom-nucleus' },
    titre: { fr: 'Zoom : de la pomme au noyau', en: 'Zoom: from an apple to the nucleus' },
    description: {
      fr: 'Un zoom continu vers le centre d’une pomme. On traverse successivement les cellules de la chair, les molécules dissoutes dans l’eau, une molécule d’eau, un atome d’oxygène et son nuage d’électrons, un immense espace où le noyau n’est qu’un point, puis le noyau lui-même (8 protons et 8 neutrons) et enfin un proton, fait de trois quarks. Une barre d’échelle indique la taille réelle à chaque instant.',
      en: 'A continuous zoom towards the centre of an apple. You pass through the cells of the flesh, the molecules dissolved in water, a water molecule, an oxygen atom and its electron cloud, a huge space where the nucleus is just a dot, then the nucleus itself (8 protons and 8 neutrons) and finally a proton, made of three quarks. A scale bar shows the real size at every moment.',
    },
    fiche: 'echelles',
  },
  {
    id: 'heisenberg',
    slug: { fr: 'principe-incertitude', en: 'uncertainty-principle' },
    titre: { fr: 'Le principe d’incertitude', en: 'The uncertainty principle' },
    description: {
      fr: 'Un électron décrit par une onde. En haut, les chances de le trouver à chaque position ; en bas, les chances de lui trouver chaque vitesse. Un curseur règle la largeur de l’onde : quand la position devient plus précise, la vitesse devient plus floue, et inversement. Des boutons mesurent la position ou la vitesse de 100 électrons préparés de la même façon, et les résultats suivent les courbes. Le produit des deux flous ne descend jamais sous la limite fixée par la constante de Planck.',
      en: 'An electron described by a wave. At the top, the chances of finding it at each position; at the bottom, the chances of finding each speed. A slider sets the width of the wave: when the position becomes more precise, the speed becomes blurrier, and vice versa. Buttons measure the position or the speed of 100 electrons prepared the same way, and the results follow the curves. The product of the two spreads never goes below the limit set by Planck’s constant.',
    },
    fiche: 'heisenberg',
  },
  {
    id: 'effet-tunnel',
    slug: { fr: 'effet-tunnel', en: 'quantum-tunnelling' },
    titre: { fr: 'L’effet tunnel', en: 'Quantum tunnelling' },
    description: {
      fr: 'Des électrons d’énergie 1 électronvolt sont envoyés vers une barrière plus haute que leur énergie. En physique classique, ils seraient tous renvoyés. La courbe montre la carte des chances calculée exactement : l’onde pénètre dans la barrière en s’affaiblissant et une petite partie ressort de l’autre côté. Chaque électron est soit renvoyé, soit transmis, au hasard. Deux curseurs règlent l’épaisseur et la hauteur de la barrière : la proportion d’électrons qui passent chute très vite quand la barrière s’épaissit.',
      en: 'Electrons with an energy of 1 electronvolt are sent towards a barrier higher than their energy. In classical physics, they would all bounce back. The curve shows the exactly calculated map of chances: the wave leaks into the barrier, weakening, and a small part comes out on the other side. Each electron is either reflected or transmitted, at random. Two sliders set the thickness and height of the barrier: the fraction of electrons getting through drops very fast as the barrier gets thicker.',
    },
    fiche: 'effet-tunnel',
  },
  {
    id: 'jeu-bell',
    slug: { fr: 'jeu-de-bell', en: 'bell-game' },
    titre: { fr: 'Le jeu de Bell : stratégie contre intrication', en: 'The Bell game: strategy versus entanglement' },
    description: {
      fr: 'Un jeu à deux joueurs, Alice et Bob, qui ne peuvent pas communiquer. Chacun reçoit une question au hasard, A ou B, et répond 0 ou 1. Ils gagnent si leurs réponses sont identiques, sauf quand les deux ont reçu B. On choisit la stratégie d’une première équipe, décidée à l’avance : elle ne peut jamais dépasser 75 % de victoires. Une deuxième équipe répond en mesurant des photons intriqués et gagne environ 85 % des manches, comme dans les expériences réelles.',
      en: 'A two-player game: Alice and Bob cannot communicate. Each gets a random question, A or B, and answers 0 or 1. They win if their answers are the same, except when both got B. You choose the strategy of a first team, decided in advance: it can never exceed 75% wins. A second team answers by measuring entangled photons and wins about 85% of rounds, as in real experiments.',
    },
    fiche: 'inegalites-bell',
  },
  {
    id: 'detecteur-chemin',
    slug: { fr: 'detecteur-de-chemin', en: 'which-path-detector' },
    titre: { fr: 'L’« effet observateur » : un détecteur plus ou moins fiable', en: 'The “observer effect”: a more or less reliable detector' },
    description: {
      fr: 'Des électrons passent par deux fentes et dessinent des bandes d’interférence sur un écran. Un curseur règle la fiabilité d’un détecteur placé aux fentes : à 0 %, il n’interagit pas et les bandes sont nettes ; plus il devine souvent par quelle fente passe l’électron, moins les bandes sont nettes ; à 100 %, elles disparaissent. La netteté suit la relation V² + D² = 1. Le détecteur est un simple appareil qui interagit avec l’électron : aucune conscience n’intervient.',
      en: 'Electrons go through two slits and draw interference bands on a screen. A slider sets the reliability of a detector placed at the slits: at 0%, it does not interact and the bands are sharp; the more often it guesses which slit the electron goes through, the less sharp the bands; at 100%, they disappear. The sharpness follows the relation V² + D² = 1. The detector is just a device that interacts with the electron: no mind is involved.',
    },
    fiche: 'effet-observateur',
  },
  {
    id: 'decoherence-gaz',
    slug: { fr: 'decoherence-par-un-gaz', en: 'decoherence-by-a-gas' },
    titre: { fr: 'La décohérence : des bandes brouillées par un gaz', en: 'Decoherence: bands blurred by a gas' },
    description: {
      fr: 'De grosses molécules passent par deux fentes et dessinent des bandes d’interférence. Un curseur ajoute du gaz dans l’appareil : chaque collision avec une molécule de gaz emporte une partie de l’information sur le chemin suivi. Plus il y a de collisions, moins les bandes sont nettes, jusqu’à disparaître, comme dans l’expérience de Vienne en 2003. La part d’information emportée par chaque collision est une valeur choisie pour l’illustration.',
      en: 'Large molecules go through two slits and draw interference bands. A slider adds gas to the apparatus: each collision with a gas molecule carries away part of the information about the path taken. The more collisions, the less sharp the bands, until they disappear, as in the 2003 Vienna experiment. The share of information carried away by each collision is a value chosen for illustration.',
    },
    fiche: 'decoherence',
  },
  {
    id: 'paquet-onde-libre',
    slug: { fr: 'paquet-d-onde', en: 'wave-packet' },
    titre: { fr: 'Un paquet d’onde qui avance et s’étale', en: 'A wave packet that moves and spreads' },
    description: {
      fr: 'Une particule libre décrite par un paquet d’onde, calculé exactement avec l’équation de Schrödinger. La ligne montre l’onde ψ, la surface colorée la carte des chances de trouver la particule. Deux curseurs règlent la largeur de départ et la vitesse. Le paquet avance et s’étale : plus il est étroit au départ, plus sa vitesse est floue, et plus il s’étale vite. Le flou sur la vitesse, lui, ne change pas.',
      en: 'A free particle described by a wave packet, calculated exactly with the Schrödinger equation. The line shows the wave ψ, the coloured area the map of chances of finding the particle. Two sliders set the starting width and the speed. The packet moves and spreads: the narrower it starts, the blurrier its speed, and the faster it spreads. The blur in speed itself does not change.',
    },
    fiche: 'schrodinger',
  },
  {
    id: 'spin',
    slug: { fr: 'le-spin', en: 'spin' },
    titre: { fr: 'Le spin : mesurer un petit aimant quantique', en: 'Spin: measuring a tiny quantum magnet' },
    description: {
      fr: 'Un électron est un minuscule aimant. Il est dessiné comme un petit disque lumineux, avec une flèche qui montre le sens de ce petit aimant. On peut faire tourner la flèche. Un bouton envoie l’électron entre deux gros aimants (comme dans l’expérience de Stern et Gerlach) : le gros aimant pousse tout l’électron, qui ressort soit en haut (spin haut), soit en bas (spin bas), jamais entre les deux. En recommençant, un histogramme montre que la proportion de « haut » dépend de l’angle de la flèche : 100 % si elle pointe vers le haut, 50 % si elle est horizontale, 0 % si elle pointe vers le bas. Un second mode enchaîne trois aimants, vertical, horizontal puis vertical : la mesure horizontale efface la première mesure verticale, et le dernier aimant donne de nouveau haut ou bas moitié-moitié. Le disque qui tourne est une image : le spin n’est pas une vraie rotation.',
      en: 'An electron is a tiny magnet. It is drawn as a small glowing disc, with an arrow showing which way this tiny magnet points. You can turn the arrow. A button sends the electron between two big magnets (as in the Stern–Gerlach experiment): the big magnet pushes the whole electron, which comes out either at the top (spin up) or at the bottom (spin down), never in between. Repeating this, a histogram shows that the share of “up” depends on the angle of the arrow: 100% if it points up, 50% if it is horizontal, 0% if it points down. A second mode chains three magnets, vertical, horizontal then vertical: the horizontal measurement erases the first vertical measurement, and the last magnet once again gives up or down half and half. The spinning disc is a picture: spin is not a real rotation.',
    },
    fiche: 'spin',
  },
];

export const simulationParId = (id: string) => simulations.find((s) => s.id === id);
