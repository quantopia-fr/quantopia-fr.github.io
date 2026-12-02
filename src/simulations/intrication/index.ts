/**
 * Paires de photons intriqués en polarisation, état |Φ⁺⟩ = (|VV⟩ + |HH⟩)/√2.
 * Alice et Bob mesurent chacun avec un polariseur orienté à l'angle a et b.
 * Prédictions quantiques :
 *   - de chaque côté, P(passe) = 1/2 quel que soit l'angle (aucun message possible) ;
 *   - P(résultats identiques) = cos²(a − b).
 * Tirage : le résultat d'Alice est tiré à 50/50, puis celui de Bob selon la probabilité conditionnelle
 * cos²(a − b) d'être identique. Cela reproduit exactement les statistiques jointes de |Φ⁺⟩
 * (c'est un calcul de probabilités, pas un modèle de ce qui se passe « vraiment » pendant le vol).
 */
import { couleurs, accent, creerCanvas, bouton, curseur, rangee, zoneAnnonce, mouvementReduit } from '../commun';
import { textes } from './textes';

const NB_AFFICHES = 24;

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  let a = 0, b = 0;
  let resultats: [boolean, boolean][] = [];
  let vol: number | null = null;

  const pIdentique = () => Math.cos(((a - b) * Math.PI) / 180) ** 2;

  const { ctx, dim } = creerCanvas(racine, 0.52, () => dessiner(performance.now()));

  const cA = curseur(t.angleA, 0, 90, 15, a);
  const cB = curseur(t.angleB, 0, 90, 15, b);
  const b1 = bouton(t.une, true);
  const b100 = bouton(t.cent);
  const bZero = bouton(t.effacer);
  const compteur = document.createElement('span');
  compteur.className = 'text-doux tabular-nums';
  const stats = document.createElement('ul');
  stats.className = 'mt-4 space-y-1 text-texte';
  const lecture = document.createElement('p');
  lecture.className = 'mt-3 text-sm text-doux';
  lecture.textContent = t.lecture;
  const annonce = zoneAnnonce();
  racine.append(rangee(cA.label, cB.label), rangee(b1, b100, bZero, compteur), stats, annonce, lecture);

  function paire(): [boolean, boolean] {
    const ra = Math.random() < 0.5;
    const rb = Math.random() < pIdentique() ? ra : !ra;
    resultats.push([ra, rb]);
    if (resultats.length > 100000) resultats.shift();
    return [ra, rb];
  }
  function majStats() {
    cA.sortie.textContent = `${a}°`;
    cB.sortie.textContent = `${b}°`;
    const n = resultats.length;
    compteur.textContent = t.paires(n);
    const pc = (k: number) => (n ? Math.round((k / n) * 100) : 0);
    const nA = resultats.filter((r) => r[0]).length;
    const nB = resultats.filter((r) => r[1]).length;
    const nId = resultats.filter((r) => r[0] === r[1]).length;
    stats.innerHTML = '';
    const lignes = [
      n ? `<strong>${t.identiques}${lang === 'fr' ? ' : ' : ': '}${pc(nId)}${lang === 'fr' ? ' %' : '%'}</strong> <span class="text-doux">(${t.prevu(Math.round(pIdentique() * 100))})</span>` : `<span class="text-doux">${t.prevu(Math.round(pIdentique() * 100))}</span>`,
      n ? `<span class="text-doux">${t.seul(t.alice, pc(nA))} · ${t.seulB(pc(nB))}</span>` : '',
    ];
    for (const l of lignes) if (l) { const li = document.createElement('li'); li.innerHTML = l; stats.append(li); }
  }
  const changerAngle = () => { a = Number(cA.input.value); b = Number(cB.input.value); resultats = []; majStats(); };
  cA.input.addEventListener('input', changerAngle);
  cB.input.addEventListener('input', changerAngle);
  b1.addEventListener('click', () => {
    const [ra, rb] = paire();
    if (!mouvementReduit()) vol = performance.now();
    annonce.textContent = t.resultat(ra, rb);
    majStats();
  });
  b100.addEventListener('click', () => { for (let i = 0; i < 100; i++) paire(); annonce.textContent = ''; majStats(); });
  bZero.addEventListener('click', () => { resultats = []; annonce.textContent = ''; majStats(); });

  function polariseur(x: number, y: number, angle: number, r: number) {
    ctx.strokeStyle = couleur;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    const rad = (angle * Math.PI) / 180;
    const dx = Math.sin(rad) * r * 0.8, dy = -Math.cos(rad) * r * 0.8;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); ctx.stroke();
  }

  function dessiner(maintenant: number) {
    const { l, h } = dim;
    if (!l) return;
    ctx.clearRect(0, 0, l, h);
    const police = Math.max(11, l * 0.018);
    ctx.font = `${police}px system-ui`;
    ctx.textAlign = 'center';
    const y = h * 0.3, xA = l * 0.12, xB = l * 0.88, xS = l * 0.5, r = h * 0.09;

    ctx.strokeStyle = couleurs.ligne;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(xA + r, y); ctx.lineTo(xB - r, y); ctx.stroke();

    ctx.fillStyle = couleurs.chaud;
    ctx.beginPath(); ctx.arc(xS, y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(t.source, xS, y + police * 2);

    polariseur(xA, y, a, r);
    polariseur(xB, y, b, r);
    ctx.fillStyle = couleurs.texte;
    ctx.fillText(`${t.alice} (${a}°)`, xA, y - r - police * 0.6);
    ctx.fillText(`${t.bob} (${b}°)`, xB, y - r - police * 0.6);

    if (vol !== null) {
      const f = (maintenant - vol) / 700;
      if (f >= 1) vol = null;
      else {
        ctx.fillStyle = couleurs.chaud;
        for (const x of [xS - f * (xS - xA - r), xS + f * (xB - r - xS)]) {
          ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Les derniers résultats, côte à côte
    const derniers = resultats.slice(-NB_AFFICHES);
    const yA = h * 0.62, yB = h * 0.74, yC = h * 0.88;
    const larg = (l * 0.8) / NB_AFFICHES, x0 = l * 0.16;
    ctx.textAlign = 'right';
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(t.alice, x0 - 8, yA + larg * 0.35);
    ctx.fillText(t.bob, x0 - 8, yB + larg * 0.35);
    ctx.fillText('=', x0 - 8, yC + larg * 0.35);
    derniers.forEach(([ra, rb], i) => {
      const x = x0 + i * larg;
      const case_ = (yy: number, v: boolean) => {
        ctx.fillStyle = v ? couleur : '#2a3242';
        ctx.fillRect(x, yy - larg * 0.4, larg * 0.8, larg * 0.8);
      };
      case_(yA, ra);
      case_(yB, rb);
      ctx.fillStyle = ra === rb ? couleurs.etoile : '#ff9b8a';
      ctx.textAlign = 'center';
      ctx.fillText(ra === rb ? '✓' : '✕', x + larg * 0.4, yC + larg * 0.35);
    });
    ctx.textAlign = 'left';
    ctx.font = `${police * 0.85}px system-ui`;
    ctx.fillStyle = couleur;
    ctx.fillRect(l * 0.16, h * 0.47 - police * 0.6, police * 0.8, police * 0.8);
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(t.passe, l * 0.16 + police * 1.2, h * 0.47);
    ctx.fillStyle = '#2a3242';
    ctx.fillRect(l * 0.36, h * 0.47 - police * 0.6, police * 0.8, police * 0.8);
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(t.bloque, l * 0.36 + police * 1.2, h * 0.47);
  }

  function boucle(m: number) { dessiner(m); requestAnimationFrame(boucle); }
  majStats();
  requestAnimationFrame(boucle);
}
