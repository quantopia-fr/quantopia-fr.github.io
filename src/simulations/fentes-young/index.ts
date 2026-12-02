/**
 * Fentes de Young, électron par électron, avec ou sans détecteur de chemin.
 *
 * Physique (régime de Fraunhofer, écran lointain) — y = position sur l'écran, entre -1 et 1 :
 *   sans détecteur : P(y) ∝ |ψ₁ + ψ₂|² = sinc²(βy) · cos²(γy)   (interférence)
 *   avec détecteur : P(y) ∝ |ψ₁|² + |ψ₂|² = sinc²(βy)            (plus de terme croisé)
 * β fixe la largeur de chaque fente (enveloppe de diffraction), γ ∝ écart entre les fentes.
 * Chaque électron arrive en UN point, tiré au hasard selon P(y).
 */
import {
  couleurs, accent, creerCanvas, bouton, interrupteur, curseur, rangee, zoneAnnonce,
  tirerSelon, mouvementReduit,
} from '../commun';
import { textes } from './textes';

const BETA = 1.1;
const NB_CASES = 90;

const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  let detecteur = false;
  let ecart = 3; // 1 à 6
  let impacts: { y: number; jx: number }[] = [];
  let cases = new Array(NB_CASES).fill(0);
  let enVol: { debut: number; y: number; fenteHaut: boolean } | null = null;
  let continu = false;
  let dernierTir = 0;

  const gamma = () => 5 + ecart * 3.5;
  const densite = (y: number) => {
    const env = sinc(BETA * y * Math.PI) ** 2;
    return detecteur ? env : env * Math.cos(gamma() * y) ** 2;
  };

  const { ctx, dim } = creerCanvas(racine, 0.56, () => dessiner(performance.now()));

  // --- Contrôles -----------------------------------------------------------
  const bUn = bouton(t.un, true);
  const bContinu = bouton(t.continu);
  const bEffacer = bouton(t.effacer);
  const det = interrupteur(t.detecteur);
  const cEcart = curseur(t.ecart, 1, 6, 1, ecart);
  cEcart.sortie.textContent = String(ecart);
  const compteur = document.createElement('span');
  compteur.className = 'text-doux tabular-nums';
  const annonce = zoneAnnonce();
  annonce.textContent = t.annonceSans;
  racine.append(rangee(bUn, bContinu, bEffacer), rangee(det.label, cEcart.label, compteur), annonce);

  function effacer() {
    impacts = [];
    cases = new Array(NB_CASES).fill(0);
    majCompteur();
  }
  function majCompteur() {
    compteur.textContent = t.compteur(impacts.length);
  }

  function arrivee(y: number) {
    impacts.push({ y, jx: Math.random() });
    if (impacts.length > 6000) impacts.shift();
    const i = Math.min(NB_CASES - 1, Math.floor(((y + 1) / 2) * NB_CASES));
    cases[i]++;
    majCompteur();
    if (impacts.length === 400 && !continu) {
      annonce.textContent = detecteur ? t.pasDeBandes : t.bandes;
    }
  }

  function tirer(anime: boolean) {
    const y = tirerSelon(densite, -1, 1, 1);
    const fenteHaut = Math.random() < 0.5;
    if (anime && !mouvementReduit()) enVol = { debut: performance.now(), y, fenteHaut };
    else arrivee(y);
  }

  bUn.addEventListener('click', () => {
    if (enVol) { arrivee(enVol.y); enVol = null; }
    tirer(true);
  });
  bContinu.addEventListener('click', () => {
    continu = !continu;
    bContinu.textContent = continu ? t.pause : t.continu;
    bContinu.setAttribute('aria-pressed', String(continu));
  });
  bEffacer.addEventListener('click', effacer);
  det.input.addEventListener('change', () => {
    detecteur = det.input.checked;
    effacer();
    annonce.textContent = detecteur ? t.annonceAvec : t.annonceSans;
  });
  cEcart.input.addEventListener('input', () => {
    ecart = Number(cEcart.input.value);
    cEcart.sortie.textContent = String(ecart);
    effacer();
  });

  // --- Dessin --------------------------------------------------------------
  const DUREE_VOL = 900;

  function dessiner(maintenant: number) {
    const { l, h } = dim;
    if (!l) return;
    ctx.clearRect(0, 0, l, h);
    const xSource = l * 0.06, xMur = l * 0.36, xEcran = l * 0.8, largEcran = l * 0.05;
    const xHisto = xEcran + largEcran + l * 0.015;
    const yMilieu = h / 2, demiH = h * 0.42;
    const yEcran = (y: number) => yMilieu + y * demiH;
    const sep = h * (0.05 + ecart * 0.017);
    const largFente = h * 0.035;

    // Source
    ctx.fillStyle = couleurs.chaud;
    ctx.beginPath(); ctx.arc(xSource, yMilieu, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = `${Math.max(11, l * 0.018)}px system-ui`;
    ctx.fillStyle = couleurs.doux;
    ctx.textAlign = 'center';
    ctx.fillText(t.source, xSource + 6, yMilieu + 26);
    ctx.fillText(t.ecran, xEcran + largEcran / 2, h - 6);

    // Mur et fentes
    ctx.fillStyle = '#3a4357';
    const haut1 = yMilieu - sep - largFente / 2, bas1 = yMilieu - sep + largFente / 2;
    const haut2 = yMilieu + sep - largFente / 2, bas2 = yMilieu + sep + largFente / 2;
    ctx.fillRect(xMur - 3, 0, 6, haut1);
    ctx.fillRect(xMur - 3, bas1, 6, haut2 - bas1);
    ctx.fillRect(xMur - 3, bas2, 6, h - bas2);

    // Détecteur : petites lampes devant les fentes
    if (detecteur) {
      for (const yF of [yMilieu - sep, yMilieu + sep]) {
        ctx.strokeStyle = couleur;
        ctx.lineWidth = 2;
        ctx.strokeRect(xMur + 8, yF - 8, 16, 16);
      }
    }

    // Écran
    ctx.fillStyle = '#0f1526';
    ctx.fillRect(xEcran, yMilieu - demiH, largEcran, demiH * 2);

    // Impacts
    ctx.fillStyle = couleurs.etoile;
    ctx.globalAlpha = impacts.length > 2000 ? 0.5 : 0.85;
    for (const p of impacts) ctx.fillRect(xEcran + p.jx * (largEcran - 2), yEcran(p.y) - 1, 2, 2);
    ctx.globalAlpha = 1;

    // Histogramme
    const maxCase = Math.max(1, ...cases);
    const largHisto = l - xHisto - 4;
    ctx.fillStyle = couleur;
    const hCase = (demiH * 2) / NB_CASES;
    cases.forEach((n, i) => {
      if (!n) return;
      ctx.fillRect(xHisto, yMilieu - demiH + i * hCase, (n / maxCase) * largHisto, Math.max(1, hCase - 0.5));
    });

    // Électron en vol : onde (ψ) puis impact
    if (enVol) {
      const f = (maintenant - enVol.debut) / DUREE_VOL;
      if (f >= 1) {
        arrivee(enVol.y);
        enVol = null;
      } else {
        ctx.strokeStyle = couleur;
        ctx.lineWidth = 1.5;
        if (f < 0.45) {
          const r = (f / 0.45) * (xMur - xSource);
          ctx.globalAlpha = 0.7;
          ctx.beginPath(); ctx.arc(xSource, yMilieu, r, -0.6, 0.6); ctx.stroke();
        } else {
          const r = ((f - 0.45) / 0.55) * (xEcran - xMur);
          const sources = detecteur ? [enVol.fenteHaut ? yMilieu - sep : yMilieu + sep] : [yMilieu - sep, yMilieu + sep];
          ctx.globalAlpha = 0.6;
          for (const yS of sources) { ctx.beginPath(); ctx.arc(xMur, yS, r, -1.1, 1.1); ctx.stroke(); }
          if (detecteur) {
            ctx.globalAlpha = 1;
            ctx.fillStyle = couleur;
            const yF = enVol.fenteHaut ? yMilieu - sep : yMilieu + sep;
            ctx.fillRect(xMur + 8, yF - 8, 16, 16);
          }
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  function boucle(maintenant: number) {
    if (continu && maintenant - dernierTir > 40) {
      const n = impacts.length < 200 ? 1 : 4;
      for (let i = 0; i < n; i++) tirer(false);
      dernierTir = maintenant;
    }
    dessiner(maintenant);
    requestAnimationFrame(boucle);
  }

  majCompteur();
  requestAnimationFrame(boucle);
}
