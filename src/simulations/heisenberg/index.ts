/**
 * Principe d'incertitude de Heisenberg pour un électron décrit par un paquet d'onde gaussien.
 *   Position : |ψ(x)|² ∝ exp(−x² / (2σx²))
 *   Vitesse  : |φ(v)|² ∝ exp(−v² / (2σv²)), avec σv = ħ / (2 mₑ σx)  (paquet gaussien : égalité σx σp = ħ/2)
 *   ħ / (2 mₑ) = 5,788 × 10⁻⁵ m²/s = 57,88 nm·km/s.
 * Les mesures tirent des valeurs selon ces lois (méthode de Box-Muller), chacune sur un nouvel électron.
 */
import { couleurs, accent, creerCanvas, bouton, rangee, zoneAnnonce } from '../commun';
import { textes } from './textes';

const HBAR_SUR_2M = 57.88; // nm·km/s
const X_MAX = 1.5;   // nm : demi-largeur de l'axe des positions
const V_MAX = 800;   // km/s : demi-largeur de l'axe des vitesses
const SIGMA_MIN = 0.05, SIGMA_MAX = 2; // nm
const NB_CASES = 60;

const gauss = () => {
  const u = 1 - Math.random(), v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  let sigmaX = 0.3;
  let casesX = new Array(NB_CASES).fill(0);
  let casesV = new Array(NB_CASES).fill(0);
  let nX = 0, nV = 0;

  const { ctx, dim } = creerCanvas(racine, 0.8, () => dessiner());

  // Curseur logarithmique pour σx.
  const label = document.createElement('label');
  label.className = 'mt-4 flex flex-wrap items-center gap-3';
  const span = document.createElement('span');
  span.textContent = t.largeur;
  const curseur = document.createElement('input');
  curseur.type = 'range';
  curseur.min = '0';
  curseur.max = '100';
  curseur.step = '1';
  curseur.className = 'w-56 accent-[var(--accent)]';
  const sortie = document.createElement('output');
  sortie.className = 'min-w-[7ch] font-bold tabular-nums';
  label.append(span, curseur, sortie);
  const versCurseur = (s: number) => String(Math.round((100 * Math.log(s / SIGMA_MIN)) / Math.log(SIGMA_MAX / SIGMA_MIN)));
  const depuisCurseur = (c: number) => SIGMA_MIN * (SIGMA_MAX / SIGMA_MIN) ** (c / 100);
  curseur.value = versCurseur(sigmaX);

  const produit = document.createElement('p');
  produit.className = 'mt-3 tabular-nums text-texte';
  const bX = bouton(t.mesurerX, true);
  const bV = bouton(t.mesurerV);
  const bZ = bouton(t.effacer);
  const annonce = zoneAnnonce();
  const note = document.createElement('p');
  note.className = 'mt-1 text-sm text-doux';
  note.textContent = t.note;
  racine.append(label, produit, rangee(bX, bV, bZ), annonce, note);

  const sigmaV = () => HBAR_SUR_2M / sigmaX;
  const fmt = (x: number, d: number) => x.toFixed(d).replace('.', t.decimal);

  function majTextes() {
    sortie.textContent = `${fmt(sigmaX, sigmaX < 0.1 ? 3 : 2)} ${t.nm}`;
    curseur.setAttribute('aria-valuetext', `${fmt(sigmaX, 2)} ${t.nm}`);
    const sv = sigmaV();
    produit.textContent = t.produit(fmt(sigmaX, sigmaX < 0.1 ? 3 : 2), fmt(sv, sv < 100 ? 1 : 0), fmt(sigmaX * sv, 1));
  }
  function effacer() {
    casesX = new Array(NB_CASES).fill(0);
    casesV = new Array(NB_CASES).fill(0);
    nX = nV = 0;
  }

  curseur.addEventListener('input', () => {
    sigmaX = depuisCurseur(Number(curseur.value));
    effacer();
    annonce.textContent = '';
    majTextes();
    dessiner();
  });
  bX.addEventListener('click', () => {
    for (let i = 0; i < 100; i++) {
      const x = gauss() * sigmaX;
      const k = Math.floor(((x + X_MAX) / (2 * X_MAX)) * NB_CASES);
      if (k >= 0 && k < NB_CASES) casesX[k]++;
      nX++;
    }
    annonce.textContent = t.annonceX(nX);
    dessiner();
  });
  bV.addEventListener('click', () => {
    for (let i = 0; i < 100; i++) {
      const v = gauss() * sigmaV();
      const k = Math.floor(((v + V_MAX) / (2 * V_MAX)) * NB_CASES);
      if (k >= 0 && k < NB_CASES) casesV[k]++;
      nV++;
    }
    annonce.textContent = t.annonceV(nV);
    dessiner();
  });
  bZ.addEventListener('click', () => {
    effacer();
    annonce.textContent = '';
    dessiner();
  });

  /** Un panneau : courbe gaussienne normalisée en hauteur, bande ±σ, histogramme des mesures. */
  function panneau(y0: number, h: number, sigma: number, max: number, cases: number[], n: number, titre: string, unite: string, graduations: number[]) {
    const { l } = dim;
    const g = 40, d = l - 16; // marges
    const base = y0 + h - 22;
    const haut = (h - 50) / 1.15;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y0, l, h);
    ctx.clip();
    const X = (u: number) => g + ((u + max) / (2 * max)) * (d - g);

    ctx.fillStyle = couleurs.texte;
    ctx.font = 'bold 15px "Atkinson Hyperlegible", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(titre, g, y0 + 18);

    // Bande ±σ
    ctx.fillStyle = 'rgba(207, 224, 255, 0.07)';
    const a = Math.max(g, X(-sigma)), b = Math.min(d, X(sigma));
    ctx.fillRect(a, base - haut, b - a, haut);

    // Histogramme : hauteur relative à la densité attendue (même échelle que la courbe).
    if (n > 0) {
      const largeurCase = (2 * max) / NB_CASES;
      const pic = 1 / (sigma * Math.sqrt(2 * Math.PI)); // densité au centre
      ctx.fillStyle = couleurs.etoile;
      ctx.globalAlpha = 0.55;
      cases.forEach((c, k) => {
        if (!c) return;
        const densite = c / (n * largeurCase);
        const hh = Math.min(1.15, densite / pic) * haut;
        const x = g + (k / NB_CASES) * (d - g);
        ctx.fillRect(x + 1, base - hh, (d - g) / NB_CASES - 2, hh);
      });
      ctx.globalAlpha = 1;
    }

    // Courbe
    ctx.beginPath();
    for (let i = 0; i <= 400; i++) {
      const u = -max + (2 * max * i) / 400;
      const y = base - Math.exp(-(u * u) / (2 * sigma * sigma)) * haut;
      if (i === 0) ctx.moveTo(X(u), y); else ctx.lineTo(X(u), y);
    }
    ctx.strokeStyle = couleur;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Axe et graduations
    ctx.strokeStyle = couleurs.doux;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(g, base);
    ctx.lineTo(d, base);
    ctx.stroke();
    ctx.fillStyle = couleurs.doux;
    ctx.font = '12px "Atkinson Hyperlegible", sans-serif';
    ctx.textAlign = 'center';
    for (const u of graduations) {
      ctx.beginPath();
      ctx.moveTo(X(u), base);
      ctx.lineTo(X(u), base + 5);
      ctx.stroke();
      ctx.fillText(`${String(u).replace('.', t.decimal).replace('-', '−')}`, X(u), base + 18);
    }
    ctx.textAlign = 'right';
    ctx.fillText(unite, d, base + 18);
    ctx.restore();
  }

  function dessiner() {
    const { l, h } = dim;
    if (!l) return;
    ctx.fillStyle = couleurs.fond;
    ctx.fillRect(0, 0, l, h);
    panneau(4, h / 2, sigmaX, X_MAX, casesX, nX, t.position, t.nm, [-1, -0.5, 0, 0.5, 1]);
    panneau(h / 2 + 4, h / 2 - 4, sigmaV(), V_MAX, casesV, nV, t.vitesse, t.kms, [-600, -300, 0, 300, 600]);
  }

  majTextes();
  dessiner();
}
