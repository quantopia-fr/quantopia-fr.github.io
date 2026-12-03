/**
 * Moteur commun aux simulations « détecteur de chemin » et « décohérence » : figure de deux fentes de visibilité V.
 *
 *   P(y) ∝ sinc²(β π y) · [1 + V cos(2 γ y)] / 2,   y ∈ [−1, 1] (position sur l'écran)
 *
 * V = 1 : interférences complètes (aucune information sur le chemin) ;
 * V = 0 : plus aucune bande (chemin entièrement connu, ou entièrement « enregistré » par l'environnement).
 * Chaque particule arrive en UN point, tiré au hasard selon P(y) ; l'histogramme reproduit P peu à peu.
 */
import { couleurs, tirerSelon } from './commun';

const BETA = 1.1, GAMMA = 14;
export const NB_CASES = 80;

const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);
export const densite = (y: number, V: number) => sinc(BETA * Math.PI * y) ** 2 * (1 + V * Math.cos(2 * GAMMA * y)) / 2;

export function creerEcran() {
  let impacts: { y: number; jx: number }[] = [];
  let cases = new Array(NB_CASES).fill(0);
  return {
    get n() { return impacts.length; },
    effacer() { impacts = []; cases = new Array(NB_CASES).fill(0); },
    tirer(V: number) {
      const y = tirerSelon((u) => densite(u, V), -1, 1, 1);
      impacts.push({ y, jx: Math.random() });
      if (impacts.length > 8000) impacts.shift();
      cases[Math.min(NB_CASES - 1, Math.floor(((y + 1) / 2) * NB_CASES))]++;
      return y;
    },
    /** Dessine l'écran (points) et, à sa droite, l'histogramme + la courbe théorique. */
    dessiner(ctx: CanvasRenderingContext2D, x: number, haut: number, hauteur: number, largEcran: number, largHisto: number, V: number, couleur: string) {
      ctx.fillStyle = '#0f1526';
      ctx.fillRect(x, haut, largEcran, hauteur);
      ctx.fillStyle = couleurs.etoile;
      ctx.globalAlpha = impacts.length > 3000 ? 0.45 : 0.85;
      const yEcran = (y: number) => haut + ((y + 1) / 2) * hauteur;
      for (const p of impacts) ctx.fillRect(x + p.jx * (largEcran - 2), yEcran(p.y) - 1, 2, 2);
      ctx.globalAlpha = 1;
      const xH = x + largEcran + 8;
      const maxCase = Math.max(1, ...cases);
      const hCase = hauteur / NB_CASES;
      ctx.fillStyle = couleur;
      cases.forEach((c, i) => { if (c) ctx.fillRect(xH, haut + i * hCase, (c / maxCase) * largHisto, Math.max(1, hCase - 0.5)); });
      // Courbe théorique, ramenée à la même hauteur que l'histogramme (maximum en y = 0, valeur (1 + V) / 2)
      const pic = (1 + V) / 2;
      ctx.strokeStyle = couleurs.chaud;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let k = 0; k <= 300; k++) {
        const y = -1 + (2 * k) / 300;
        const px = xH + (densite(y, V) / pic) * largHisto, py = yEcran(y);
        if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
    },
  };
}
