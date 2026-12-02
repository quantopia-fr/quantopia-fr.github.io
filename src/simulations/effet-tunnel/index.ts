/**
 * Effet tunnel à travers une barrière rectangulaire (hauteur V₀, épaisseur a) pour un électron d'énergie E = 1 eV < V₀.
 *   k = √(2mE)/ħ, κ = √(2m(V₀ − E))/ħ ; pour un électron, √(2m · 1 eV)/ħ ≈ 5,123 nm⁻¹.
 *   Transmission exacte : T = [1 + V₀² sinh²(κa) / (4E(V₀ − E))]⁻¹
 * L'onde stationnaire dessinée est la solution exacte :
 *   x < 0 : e^{ikx} + r e^{−ikx} ;  0 < x < a : C e^{κx} + D e^{−κx} ;  x > a : t e^{ikx}
 * (raccordement de ψ et ψ' en x = 0 et x = a). Chaque électron est transmis avec la probabilité T, renvoyé sinon.
 */
import { couleurs, accent, creerCanvas, bouton, curseur, rangee, zoneAnnonce, mouvementReduit } from '../commun';
import { textes } from './textes';

const K1EV = 5.1231; // nm⁻¹ pour 1 eV
const E = 1;         // eV
const X_MIN = -2.4, X_MAX = 3.6; // nm

type C = { re: number; im: number };
const c = (re: number, im = 0): C => ({ re, im });
const add = (a: C, b: C): C => c(a.re + b.re, a.im + b.im);
const sub = (a: C, b: C): C => c(a.re - b.re, a.im - b.im);
const mul = (a: C, b: C): C => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const div = (a: C, b: C): C => {
  const d = b.re * b.re + b.im * b.im;
  return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
};
const expi = (phi: number): C => c(Math.cos(phi), Math.sin(phi));
const abs2 = (a: C) => a.re * a.re + a.im * a.im;

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  let a = 0.4;  // nm
  let V0 = 3;   // eV
  let envoyes = 0, passes = 0;
  let vol: { debut: number; passe: boolean } | null = null;

  const { ctx, dim } = creerCanvas(racine, 0.55, () => dessiner(performance.now()));

  const cA = curseur(t.epaisseur, 0.1, 1.0, 0.05, a);
  const cV = curseur(t.hauteur, 1.5, 5, 0.25, V0);
  const prevu = document.createElement('p');
  prevu.className = 'mt-3 font-bold text-texte';
  const b1 = bouton(t.un, true);
  const b1000 = bouton(t.mille);
  const bZ = bouton(t.effacer);
  const compte = document.createElement('p');
  compte.className = 'mt-2 tabular-nums text-doux';
  const annonce = zoneAnnonce();
  const note = document.createElement('p');
  note.className = 'mt-1 text-sm text-doux';
  note.textContent = t.note;
  racine.append(rangee(cA.label), rangee(cV.label), prevu, rangee(b1, b1000, bZ), compte, annonce, note);

  const fmt = (x: number, d: number) => x.toFixed(d).replace('.', t.decimal);

  function transmission() {
    const kappa = K1EV * Math.sqrt(V0 - E);
    const s = Math.sinh(kappa * a);
    return 1 / (1 + (V0 * V0 * s * s) / (4 * E * (V0 - E)));
  }

  /** Coefficients de l'onde stationnaire exacte. */
  function coefficients() {
    const k = K1EV * Math.sqrt(E);
    const kappa = K1EV * Math.sqrt(V0 - E);
    const ik_k = c(0, k / kappa); // ik/κ
    const c1 = mul(c(Math.exp(-kappa * a) / 2), add(c(1), ik_k));
    const d1 = mul(c(Math.exp(kappa * a) / 2), sub(c(1), ik_k));
    // 2 = u[(c1 + d1) − i(κ/k)(c1 − d1)]
    const facteur = sub(add(c1, d1), mul(c(0, kappa / k), sub(c1, d1)));
    const u = div(c(2), facteur);
    const C = mul(u, c1), D = mul(u, d1);
    const r = sub(add(C, D), c(1));
    const tt = mul(u, expi(-k * a));
    return { k, kappa, r, C, D, tt };
  }

  function majTextes() {
    cA.sortie.textContent = `${fmt(a, 2)} ${t.nm}`;
    cV.sortie.textContent = `${fmt(V0, 2)} ${t.ev}`;
    prevu.textContent = t.prevu(t.pourcent(transmission() * 100));
    compte.textContent = envoyes ? t.compte(envoyes, passes, t.pourcent((passes / envoyes) * 100)) : '';
  }
  function remettre() {
    envoyes = passes = 0;
    vol = null;
    annonce.textContent = '';
  }

  cA.input.addEventListener('input', () => { a = Number(cA.input.value); remettre(); majTextes(); dessiner(performance.now()); });
  cV.input.addEventListener('input', () => { V0 = Number(cV.input.value); remettre(); majTextes(); dessiner(performance.now()); });
  b1.addEventListener('click', () => {
    const passe = Math.random() < transmission();
    envoyes++;
    if (passe) passes++;
    annonce.textContent = passe ? t.passe : t.renvoye;
    majTextes();
    if (mouvementReduit()) { vol = null; dessiner(performance.now()); return; }
    vol = { debut: performance.now(), passe };
    requestAnimationFrame(boucle);
  });
  b1000.addEventListener('click', () => {
    const T = transmission();
    for (let i = 0; i < 1000; i++) {
      envoyes++;
      if (Math.random() < T) passes++;
    }
    annonce.textContent = '';
    majTextes();
    dessiner(performance.now());
  });
  bZ.addEventListener('click', () => { remettre(); majTextes(); dessiner(performance.now()); });

  function boucle(maintenant: number) {
    dessiner(maintenant);
    if (vol && maintenant - vol.debut < 1600) requestAnimationFrame(boucle);
    else { vol = null; dessiner(maintenant); }
  }

  function dessiner(maintenant: number) {
    const { l, h } = dim;
    if (!l) return;
    const g = 16, d = l - 16;
    const X = (x: number) => g + ((x - X_MIN) / (X_MAX - X_MIN)) * (d - g);
    const base = h - 50;
    const eV = (h - 110) / 5.5; // pixels par eV
    const Y = (v: number) => base - v * eV;

    ctx.fillStyle = couleurs.fond;
    ctx.fillRect(0, 0, l, h);

    // Barrière
    ctx.fillStyle = 'rgba(255, 143, 102, 0.25)';
    ctx.strokeStyle = '#ff8f66';
    ctx.lineWidth = 2;
    ctx.fillRect(X(0), Y(V0), X(a) - X(0), base - Y(V0));
    ctx.strokeRect(X(0), Y(V0), X(a) - X(0), base - Y(V0));
    ctx.fillStyle = '#ff8f66';
    ctx.font = '13px "Atkinson Hyperlegible", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.barriere, X(a / 2), Y(V0) - 8);

    // Sol et niveau d'énergie de l'électron
    ctx.strokeStyle = couleurs.doux;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(g, base);
    ctx.lineTo(d, base);
    ctx.stroke();
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(g, Y(E));
    ctx.lineTo(d, Y(E));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = couleurs.doux;
    ctx.textAlign = 'left';
    ctx.fillText(t.energie, g + 4, Y(E) - 6);

    // Onde stationnaire |ψ|² (échelle : l'onde incidente seule vaut 1)
    const { k, kappa, r, C, D, tt } = coefficients();
    const echelle = (Y(E) - 24 - 20) / 4; // |ψ|² max ≈ 4 (interférence constructive)
    ctx.beginPath();
    for (let i = 0; i <= 600; i++) {
      const x = X_MIN + ((X_MAX - X_MIN) * i) / 600;
      let psi: C;
      if (x < 0) psi = add(expi(k * x), mul(r, expi(-k * x)));
      else if (x < a) psi = add(mul(C, c(Math.exp(kappa * x))), mul(D, c(Math.exp(-kappa * x))));
      else psi = mul(tt, expi(k * x));
      const y = 20 + 4 * echelle - abs2(psi) * echelle;
      if (i === 0) ctx.moveTo(X(x), y); else ctx.lineTo(X(x), y);
    }
    ctx.strokeStyle = couleur;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = couleur;
    ctx.textAlign = 'right';
    ctx.fillText(t.onde, d, 16);

    // Compteurs à gauche (renvoyés) et à droite (passés)
    ctx.font = 'bold 14px "Atkinson Hyperlegible", sans-serif';
    ctx.fillStyle = couleurs.texte;
    ctx.textAlign = 'left';
    ctx.fillText(`← ${t.renvoyes} : ${(envoyes - passes).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB')}`.replace(' :', lang === 'fr' ? ' :' : ':'), g + 4, h - 18);
    ctx.textAlign = 'right';
    ctx.fillText(`${t.passes} : ${passes.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB')} →`.replace(' :', lang === 'fr' ? ' :' : ':'), d - 4, h - 18);

    // Électron en vol
    if (vol) {
      const p = Math.min(1, (maintenant - vol.debut) / 1600);
      let x: number;
      if (p < 0.5) x = X_MIN + (0 - X_MIN) * (p / 0.5);
      else x = vol.passe ? a + (X_MAX - a) * ((p - 0.5) / 0.5) : 0 - (0 - X_MIN) * ((p - 0.5) / 0.5);
      ctx.fillStyle = couleurs.etoile;
      ctx.beginPath();
      ctx.arc(X(x), Y(E), 7, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  majTextes();
  dessiner(performance.now());
}
