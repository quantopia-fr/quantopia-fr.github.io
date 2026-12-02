/**
 * Superposition et mesure d'un photon polarisé.
 * Un photon polarisé à l'angle θ (par rapport à la verticale) est dans l'état
 *   |θ⟩ = cos θ |V⟩ + sin θ |H⟩.
 * Un séparateur polarisant mesure « V ou H ». Règle de Born : P(V) = cos²θ, P(H) = sin²θ.
 * Après la mesure, le photon est dans l'état obtenu : le remesurer redonne le même résultat.
 */
import { couleurs, accent, creerCanvas, bouton, curseur, rangee, zoneAnnonce, mouvementReduit } from '../commun';
import { textes } from './textes';

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  let angle = 30;
  let nV = 0, nH = 0;
  let dernier: boolean | null = null; // résultat du dernier photon isolé (true = V)
  let vol: { debut: number; v: boolean } | null = null;
  let eclair: { v: boolean; debut: number } | null = null;

  const pV = () => Math.cos((angle * Math.PI) / 180) ** 2;

  const { ctx, dim } = creerCanvas(racine, 0.5, () => dessiner(performance.now()));

  const cAngle = curseur(t.angle, 0, 90, 5, angle);
  const b1 = bouton(t.un, true);
  const b100 = bouton(t.cent);
  const bRe = bouton(t.remesurer);
  bRe.disabled = true;
  const bZero = bouton(t.effacer);
  const total = document.createElement('span');
  total.className = 'text-doux tabular-nums';
  const etat = document.createElement('p');
  etat.className = 'mt-3 text-texte';
  const annonce = zoneAnnonce();
  racine.append(rangee(cAngle.label), etat, rangee(b1, b100, bRe, bZero, total), annonce);

  function majTextes() {
    cAngle.sortie.textContent = `${angle}°`;
    etat.textContent = t.etat(angle, Math.round(pV() * 100));
    total.textContent = t.total(nV + nH);
  }
  function mesurer(): boolean {
    const v = Math.random() < pV();
    if (v) nV++; else nH++;
    return v;
  }

  cAngle.input.addEventListener('input', () => {
    angle = Number(cAngle.input.value);
    nV = nH = 0;
    dernier = null;
    bRe.disabled = true;
    majTextes();
  });
  b1.addEventListener('click', () => {
    const v = mesurer();
    dernier = v;
    bRe.disabled = false;
    if (mouvementReduit()) eclair = { v, debut: performance.now() };
    else vol = { debut: performance.now(), v };
    annonce.textContent = `${t.clic(v)} ${t.apres(v)}`;
    majTextes();
  });
  b100.addEventListener('click', () => {
    for (let i = 0; i < 100; i++) mesurer();
    dernier = null;
    bRe.disabled = true;
    annonce.textContent = '';
    majTextes();
  });
  bRe.addEventListener('click', () => {
    if (dernier === null) return;
    eclair = { v: dernier, debut: performance.now() };
    annonce.textContent = t.encore(dernier);
  });
  bZero.addEventListener('click', () => {
    nV = nH = 0;
    dernier = null;
    bRe.disabled = true;
    annonce.textContent = '';
    majTextes();
  });

  function fleche(x: number, y: number, a: number, r: number) {
    const dx = Math.sin(a) * r, dy = -Math.cos(a) * r;
    ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); ctx.stroke();
    for (const s of [1, -1]) {
      const px = x + s * dx, py = y + s * dy;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function dessiner(maintenant: number) {
    const { l, h } = dim;
    if (!l) return;
    ctx.clearRect(0, 0, l, h);
    const police = Math.max(11, l * 0.018);
    ctx.font = `${police}px system-ui`;
    ctx.textAlign = 'center';
    const yRayon = h * 0.62, xSource = l * 0.07, xSep = l * 0.38;
    const xDetV = l * 0.6, yDetH = h * 0.2;
    const a = (angle * Math.PI) / 180;

    // Rayon
    ctx.strokeStyle = couleurs.ligne;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(xSource, yRayon); ctx.lineTo(xDetV, yRayon); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xSep, yRayon); ctx.lineTo(xSep, yDetH); ctx.stroke();

    // Source
    ctx.fillStyle = couleurs.chaud;
    ctx.beginPath(); ctx.arc(xSource, yRayon, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(t.source, xSource, yRayon + police * 2);

    // Séparateur (cube avec diagonale)
    const c = h * 0.07;
    ctx.strokeStyle = couleurs.etoile;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(xSep - c, yRayon - c, 2 * c, 2 * c);
    ctx.beginPath(); ctx.moveTo(xSep - c, yRayon + c); ctx.lineTo(xSep + c, yRayon - c); ctx.stroke();
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(t.separateur, xSep, yRayon + c + police * 1.4);

    // Détecteurs
    const maintenantEclair = eclair && maintenant - eclair.debut < 500 ? eclair : null;
    const det = (x: number, y: number, v: boolean, nom: string) => {
      const allume = maintenantEclair?.v === v;
      ctx.fillStyle = allume ? couleur : '#1c2230';
      ctx.strokeStyle = couleur;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x - c, y - c, 2 * c, 2 * c, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = couleurs.texte;
      ctx.strokeStyle = allume ? couleurs.fond : couleurs.texte;
      ctx.fillStyle = allume ? couleurs.fond : couleurs.texte;
      fleche(x, y, v ? 0 : Math.PI / 2, c * 0.55);
      ctx.fillStyle = couleurs.doux;
      ctx.fillText(nom, x, y + c + police * 1.4);
    };
    det(xDetV + c, yRayon, true, '↕');
    det(xSep, yDetH - c, false, '↔');

    // Photon en vol, avec sa polarisation
    if (vol) {
      const f = (maintenant - vol.debut) / 1100;
      if (f >= 1) { eclair = { v: vol.v, debut: maintenant }; vol = null; }
      else {
        let x: number, y: number, ap = a;
        if (f < 0.55) { x = xSource + (f / 0.55) * (xSep - xSource); y = yRayon; }
        else {
          const g = (f - 0.55) / 0.45;
          ap = vol.v ? 0 : Math.PI / 2;
          if (vol.v) { x = xSep + g * (xDetV - xSep); y = yRayon; }
          else { x = xSep; y = yRayon - g * (yRayon - yDetH); }
        }
        ctx.strokeStyle = couleurs.chaud;
        ctx.fillStyle = couleurs.chaud;
        ctx.lineWidth = 2;
        fleche(x, y, ap, h * 0.045);
      }
    } else {
      // Polarisation choisie, montrée près de la source
      ctx.strokeStyle = couleurs.chaud;
      ctx.fillStyle = couleurs.chaud;
      ctx.lineWidth = 2;
      fleche(xSource + l * 0.1, yRayon, a, h * 0.045);
    }

    // Barres : prévu (contour) et obtenu (plein)
    const n = nV + nH;
    const xB = l * 0.78, largB = l * 0.07, hMax = h * 0.62, yB = h * 0.8;
    [[true, pV(), n ? nV / n : 0, '↕'], [false, 1 - pV(), n ? nH / n : 0, '↔']].forEach(([_, prevu, obtenu, nom], i) => {
      const x = xB + i * (largB + l * 0.04);
      ctx.fillStyle = couleur;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x, yB - (obtenu as number) * hMax, largB, (obtenu as number) * hMax);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = couleurs.etoile;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(x, yB - (prevu as number) * hMax, largB, (prevu as number) * hMax);
      ctx.setLineDash([]);
      ctx.fillStyle = couleurs.texte;
      ctx.fillText(nom as string, x + largB / 2, yB + police * 1.3);
      ctx.fillStyle = couleurs.doux;
      if (n) ctx.fillText(`${Math.round((obtenu as number) * 100)}%`, x + largB / 2, yB + police * 2.6);
    });
    ctx.textAlign = 'left';
    ctx.font = `${police * 0.85}px system-ui`;
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(`┄ ${t.prevu}   █ ${t.obtenu}`, xB - l * 0.01, h * 0.08);
  }

  function boucle(m: number) {
    dessiner(m);
    requestAnimationFrame(boucle);
  }
  majTextes();
  requestAnimationFrame(boucle);
}
