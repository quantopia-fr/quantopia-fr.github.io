/**
 * Décohérence par un gaz : des molécules interfèrent derrière deux fentes pendant que des molécules de gaz les heurtent
 * (comme dans l'expérience de Vienne, 2003, avec des fullerènes).
 *
 * Modèle : chaque collision rend les deux « versions » de l'environnement (chemin du haut / du bas) un peu
 * distinguables ; leur recouvrement est multiplié par s à chaque collision (s = 0,7, valeur d'illustration).
 * Le nombre de collisions suit une loi de Poisson de moyenne N̄ (proportionnelle à la quantité de gaz), d'où la
 * visibilité moyenne des franges :  V = E[s^N] = exp(−N̄ (1 − s)).
 * Figure sur l'écran : P(y) ∝ sinc²(βπy) · [1 + V cos(2γy)] / 2 (voir ../franges.ts).
 */
import { accent, creerCanvas, bouton, curseur, rangee, zoneAnnonce, couleurs, mouvementReduit } from '../commun';
import { creerEcran } from '../franges';
import { textes } from './textes';

const S = 0.7;

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  const ecran = creerEcran();
  let N = 0; // collisions moyennes par molécule
  const V = () => Math.exp(-N * (1 - S));
  let enCours = !mouvementReduit();
  let dernier = 0;
  // Molécules de gaz dessinées (position relative dans la zone entre les fentes et l'écran)
  const gaz = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.004, vy: (Math.random() - 0.5) * 0.004 }));

  const { ctx, dim } = creerCanvas(racine, 0.55, () => dessiner());

  const bLancer = bouton(enCours ? t.pause : t.lancer, true);
  bLancer.setAttribute('aria-pressed', String(enCours));
  const bEffacer = bouton(t.effacer);
  const cGaz = curseur(t.gaz, 0, 10, 1, 0);
  const compteur = document.createElement('span');
  compteur.className = 'text-doux tabular-nums';
  const lecture = document.createElement('p');
  lecture.className = 'mt-3 font-bold tabular-nums';
  const note = document.createElement('p');
  note.className = 'mt-1 text-sm text-doux';
  note.textContent = t.note;
  const annonce = zoneAnnonce();
  racine.append(rangee(bLancer, bEffacer, compteur), rangee(cGaz.label), lecture, note, annonce);

  const maj = () => {
    cGaz.sortie.textContent = String(Number(cGaz.input.value));
    lecture.textContent = t.lecture(N, V());
    compteur.textContent = t.compteur(ecran.n);
  };
  bLancer.addEventListener('click', () => {
    enCours = !enCours;
    bLancer.textContent = enCours ? t.pause : t.lancer;
    bLancer.setAttribute('aria-pressed', String(enCours));
  });
  bEffacer.addEventListener('click', () => { ecran.effacer(); maj(); });
  cGaz.input.addEventListener('input', () => {
    N = Number(cGaz.input.value) * 0.6; // de 0 à 6 collisions en moyenne
    ecran.effacer();
    if (!enCours) for (let i = 0; i < 1500; i++) ecran.tirer(V());
    maj();
    annonce.textContent = t.annonce(N, V());
  });

  function dessiner() {
    const { l, h } = dim;
    if (!l) return;
    ctx.clearRect(0, 0, l, h);
    const xSource = l * 0.06, xMur = l * 0.3, xEcran = l * 0.7, largEcran = l * 0.05;
    const yM = h / 2, demiH = h * 0.42, sep = h * 0.12, fente = h * 0.035;
    ctx.font = `${Math.max(11, l * 0.018)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillStyle = couleurs.chaud;
    ctx.beginPath(); ctx.arc(xSource, yM, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(t.source, xSource + 6, yM + 26);
    ctx.fillText(t.ecran, xEcran + largEcran / 2, h - 4);
    ctx.fillStyle = '#3a4357';
    ctx.fillRect(xMur - 3, 0, 6, yM - sep - fente / 2);
    ctx.fillRect(xMur - 3, yM - sep + fente / 2, 6, 2 * sep - fente);
    ctx.fillRect(xMur - 3, yM + sep + fente / 2, 6, h);
    // Gaz : nombre de molécules visibles proportionnel à la quantité choisie
    const nb = Math.round((Number(cGaz.input.value) / 10) * gaz.length);
    ctx.fillStyle = '#9cc7c1';
    for (let i = 0; i < nb; i++) {
      const m = gaz[i];
      ctx.beginPath();
      ctx.arc(xMur + 12 + m.x * (xEcran - xMur - 24), 8 + m.y * (h - 16), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ecran.dessiner(ctx, xEcran, yM - demiH, demiH * 2, largEcran, l - xEcran - largEcran - 14, V(), couleur);
  }

  function boucle(maintenant: number) {
    if (enCours) {
      for (const m of gaz) {
        m.x += m.vx; m.y += m.vy;
        if (m.x < 0 || m.x > 1) m.vx *= -1;
        if (m.y < 0 || m.y > 1) m.vy *= -1;
      }
      if (maintenant - dernier > 30) {
        const n = ecran.n < 300 ? 2 : 6;
        for (let i = 0; i < n; i++) ecran.tirer(V());
        dernier = maintenant;
        compteur.textContent = t.compteur(ecran.n);
      }
    }
    dessiner();
    requestAnimationFrame(boucle);
  }
  if (!enCours) for (let i = 0; i < 1500; i++) ecran.tirer(V());
  maj();
  annonce.textContent = t.annonce(N, V());
  requestAnimationFrame(boucle);
}
