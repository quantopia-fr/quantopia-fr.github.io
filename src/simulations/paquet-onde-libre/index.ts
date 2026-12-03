/**
 * Paquet d'onde libre gaussien : solution exacte de l'équation de Schrödinger (unités ħ = m = 1).
 *
 *   ψ(x, 0) = (2πσ₀²)^(−1/4) exp(−x² / (4σ₀²) + i k₀ x)
 *   ψ(x, t) = (2πσ₀²)^(−1/4) (1 + iτ)^(−1/2) exp( −(x − k₀t)² / (4σ₀²(1 + iτ)) + i k₀ x − i k₀² t / 2 ),  τ = t / (2σ₀²)
 *   |ψ|² : gaussienne centrée en k₀ t, de largeur σ(t) = σ₀ √(1 + τ²)
 *   largeur en impulsion (et en vitesse, m = 1) : σ_p = 1 / (2σ₀), constante ; à t = 0, σ₀ σ_p = 1/2 (= ħ/2).
 */
import { accent, creerCanvas, bouton, curseur, rangee, zoneAnnonce, couleurs, mouvementReduit } from '../commun';
import { textes } from './textes';

const X_MIN = -8, X_MAX = 52, T_MAX = 14;

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const tx = textes[lang];
  const couleur = accent(racine);
  let s0 = 1, k0 = 2.5, t = 0;
  let enCours = !mouvementReduit();
  let avant = 0;

  const { ctx, dim } = creerCanvas(racine, 0.5, () => dessiner());

  const bLancer = bouton(enCours ? tx.pause : tx.lancer, true);
  bLancer.setAttribute('aria-pressed', String(enCours));
  const bRecommencer = bouton(tx.recommencer);
  const cLarg = curseur(tx.largeur, 0.4, 3, 0.1, s0);
  const cVit = curseur(tx.vitesse, 0, 4, 0.1, k0);
  const lecture = document.createElement('p');
  lecture.className = 'mt-3 font-bold tabular-nums';
  const unites = document.createElement('p');
  unites.className = 'mt-1 text-sm text-doux';
  unites.textContent = tx.unites;
  const annonce = zoneAnnonce();
  racine.append(rangee(bLancer, bRecommencer), rangee(cLarg.label, cVit.label), lecture, unites, annonce);

  const sigma = () => s0 * Math.sqrt(1 + (t / (2 * s0 * s0)) ** 2);
  const nb = (x: number, d: number) => x.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const maj = () => {
    cLarg.sortie.textContent = nb(s0, 1);
    cVit.sortie.textContent = nb(k0, 1);
    lecture.textContent = tx.lecture(nb(sigma(), 2), nb(s0, 2), nb(1 / (2 * s0), 2));
  };
  bLancer.addEventListener('click', () => {
    enCours = !enCours;
    bLancer.textContent = enCours ? tx.pause : tx.lancer;
    bLancer.setAttribute('aria-pressed', String(enCours));
  });
  bRecommencer.addEventListener('click', () => { t = 0; maj(); dessiner(); });
  cLarg.input.addEventListener('input', () => { s0 = Number(cLarg.input.value); t = 0; maj(); annonce.textContent = tx.annonce(s0); dessiner(); });
  cVit.input.addEventListener('input', () => { k0 = Number(cVit.input.value); t = 0; maj(); dessiner(); });

  /** ψ(x, t) : renvoie [partie réelle, |ψ|²]. */
  function psi(x: number): [number, number] {
    const tau = t / (2 * s0 * s0);
    const norme = Math.pow(2 * Math.PI * s0 * s0, -0.25);
    // (1 + iτ)^(−1/2) : module (1 + τ²)^(−1/4), argument −atan(τ)/2
    const modA = Math.pow(1 + tau * tau, -0.25), argA = -Math.atan(tau) / 2;
    // −(x − k₀t)² / (4σ₀²(1 + iτ)) = −u (1 − iτ) / (1 + τ²), u = (x − k₀t)² / (4σ₀²)
    const u = (x - k0 * t) ** 2 / (4 * s0 * s0);
    const re = -u / (1 + tau * tau), im = (u * tau) / (1 + tau * tau);
    const phase = argA + im + k0 * x - (k0 * k0 * t) / 2;
    const mod = norme * modA * Math.exp(re);
    return [mod * Math.cos(phase), mod * mod];
  }

  function dessiner() {
    const { l, h } = dim;
    if (!l) return;
    ctx.clearRect(0, 0, l, h);
    const g = 10, d = l - 10, yBase = h * 0.62, ampl = h * 0.5;
    const X = (x: number) => g + ((x - X_MIN) / (X_MAX - X_MIN)) * (d - g);
    const pic0 = 1 / Math.sqrt(2 * Math.PI * s0 * s0); // |ψ|² maximal au départ
    // Échelles fixées par l'état de départ : quand le paquet s'étale, ses courbes baissent (la probabilité totale reste 1).
    const echelle = (0.9 * ampl) / pic0;
    const echRe = (0.6 * ampl) / Math.sqrt(pic0);
    ctx.strokeStyle = couleurs.ligne;
    ctx.beginPath(); ctx.moveTo(g, yBase); ctx.lineTo(d, yBase); ctx.stroke();
    // |ψ|² (surface) puis Re ψ (ligne fine)
    const n = Math.max(400, Math.round(l));
    ctx.fillStyle = couleur;
    ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.moveTo(g, yBase);
    for (let i = 0; i <= n; i++) { const x = X_MIN + ((X_MAX - X_MIN) * i) / n; ctx.lineTo(X(x), yBase - psi(x)[1] * echelle); }
    ctx.lineTo(d, yBase); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = couleurs.chaud;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const x = X_MIN + ((X_MAX - X_MIN) * i) / n;
      const y = yBase - psi(x)[0] * echRe;
      if (i) ctx.lineTo(X(x), y); else ctx.moveTo(X(x), y);
    }
    ctx.stroke();
    // Légende
    ctx.font = `${Math.max(11, l * 0.018)}px system-ui`;
    ctx.textAlign = 'left';
    ctx.fillStyle = couleurs.chaud; ctx.fillText(`— ${tx.onde}`, g + 4, 18);
    ctx.fillStyle = couleur; ctx.fillText(`■ ${tx.carte}`, g + 4, 36);
    // Barre de largeur σ(t) sous le paquet
    const c = k0 * t, s = sigma();
    ctx.strokeStyle = couleurs.etoile;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(X(c - s), yBase + 16); ctx.lineTo(X(c + s), yBase + 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(c - s), yBase + 10); ctx.lineTo(X(c - s), yBase + 22); ctx.moveTo(X(c + s), yBase + 10); ctx.lineTo(X(c + s), yBase + 22); ctx.stroke();
  }

  function boucle(maintenant: number) {
    const dt = avant ? Math.min(0.05, (maintenant - avant) / 1000) : 0;
    avant = maintenant;
    if (enCours) {
      t += dt * 1.6;
      if (t > T_MAX || k0 * t - 4 * sigma() > X_MAX) t = 0;
      maj();
    }
    dessiner();
    requestAnimationFrame(boucle);
  }
  maj();
  annonce.textContent = tx.annonce(s0);
  if (!enCours) { t = 4; maj(); }
  requestAnimationFrame(boucle);
}
