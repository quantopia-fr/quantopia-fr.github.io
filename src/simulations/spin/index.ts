/**
 * Le spin d'une particule de spin ½ (électron, atome d'argent…), mesuré par des aimants de type Stern-Gerlach.
 *
 * L'état est représenté par une flèche (vecteur de Bloch) faisant un angle θ avec la verticale :
 *   |θ⟩ = cos(θ/2) |↑⟩ + sin(θ/2) |↓⟩        (dans le plan vertical, phase relative nulle)
 * Mesure le long d'un axe faisant l'angle φ avec la verticale (règle de Born) :
 *   P(« + » selon φ) = cos²((θ − φ)/2)
 * Après la mesure, la flèche pointe dans la direction du résultat obtenu (φ ou φ + 180°).
 * Cas utiles : aimant vertical φ = 0°  → P(↑) = cos²(θ/2) ;
 *              aimant horizontal φ = 90° → depuis ↑ (θ = 0), P(→) = cos²(45°) = 1/2.
 * Mode « deux axes » : source non polarisée (θ tiré uniformément), aimant vertical (on garde ↑),
 * aimant horizontal facultatif (on garde →), aimant vertical final : ½ ↑, ½ ↓ avec l'aimant du milieu,
 * 100 % ↑ sans lui.
 * Le disque qui tourne est une image : le spin n'est pas une rotation réelle (voir l'avertissement affiché).
 */
import { couleurs, accent, creerCanvas, bouton, curseur, rangee, zoneAnnonce, mouvementReduit, pourcent } from '../commun';
import { textes } from './textes';

type Mode = 'mesure' | 'deuxAxes';
const rad = (d: number) => (d * Math.PI) / 180;
/** Probabilité d'obtenir « + » le long de l'axe φ pour une flèche à θ (degrés). */
export const probPlus = (theta: number, phi: number) => Math.cos(rad(theta - phi) / 2) ** 2;

interface Vol {
  debut: number;
  /** Étapes successives : position (fractions du canvas) et angle de la flèche à partir de ce point. */
  etapes: { x: number; y: number; angle: number }[];
  /** Arrêtée (bloquée) à la fin du trajet ? */
  bloquee: boolean;
  /** Appelé à l'arrivée (comptage). */
  fin: () => void;
  fini?: boolean;
}

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  const reduit = mouvementReduit();

  let mode: Mode = 'mesure';
  let angle = 60;
  let nHaut = 0, nBas = 0;
  let milieu = true;
  let n2Haut = 0, n2Bas = 0;
  let rotation = !reduit;
  let phase = 0;
  let vols: Vol[] = [];
  let impacts: { x: number; y: number }[] = [];
  let eclair: { haut: boolean; debut: number } | null = null;
  let flecheApres: number | null = null; // flèche de la particule après sa mesure (mode mesure)

  // ── Avertissement, toujours visible
  const attention = document.createElement('p');
  attention.className = 'mb-4 rounded-lg border-2 px-4 py-3 text-base text-texte';
  attention.style.borderColor = couleurs.chaud;
  attention.style.background = '#ffd9a014';
  attention.innerHTML = `<strong style="color:${couleurs.chaud}">⚠</strong> `;
  attention.append(t.attention);

  // ── Choix de l'expérience
  const choix = document.createElement('div');
  choix.setAttribute('role', 'group');
  choix.setAttribute('aria-label', t.modes);
  choix.className = 'mb-4 flex flex-wrap gap-2';
  const bMesure = bouton(t.modeMesure);
  const bDeux = bouton(t.modeDeuxAxes);
  choix.append(bMesure, bDeux);

  racine.append(attention, choix);
  const etroit = racine.clientWidth < 520;
  const { canvas, ctx, dim } = creerCanvas(racine, etroit ? 1 : 0.62, () => dessiner(performance.now()));
  canvas.style.touchAction = 'none';

  const cAngle = curseur(t.angle, 0, 359, 1, angle);
  const aide = document.createElement('p');
  aide.className = 'mt-1 text-sm text-doux';
  aide.textContent = t.aideGlisser;
  const etat = document.createElement('p');
  etat.className = 'mt-3 text-texte';
  const intro2 = document.createElement('p');
  intro2.className = 'mt-3 text-texte';
  const cMilieu = document.createElement('label');
  cMilieu.className = 'flex cursor-pointer items-center gap-2 rounded-lg border border-ligne px-4 py-2 hover:border-doux';
  const iMilieu = document.createElement('input');
  iMilieu.type = 'checkbox';
  iMilieu.checked = milieu;
  iMilieu.className = 'h-5 w-5 accent-[var(--accent)]';
  cMilieu.append(iMilieu, document.createTextNode(t.aimantMilieu));
  const b1 = bouton(t.un, true);
  const b100 = bouton(t.cent);
  const bZero = bouton(t.effacer);
  const bPause = bouton(rotation ? t.pause : t.lecture);
  bPause.setAttribute('aria-pressed', String(!rotation));
  const total = document.createElement('span');
  total.className = 'text-doux tabular-nums';
  const annonce = zoneAnnonce();
  const ligneAngle = rangee(cAngle.label);
  const ligneMilieu = rangee(cMilieu);

  // ── Sphère de Bloch (repliée)
  const details = document.createElement('details');
  details.className = 'mt-6 rounded-xl border border-ligne p-4';
  const resume = document.createElement('summary');
  resume.className = 'cursor-pointer font-bold text-white';
  resume.textContent = t.bloch;
  const blochCorps = document.createElement('div');
  blochCorps.className = 'mt-3 grid items-center gap-4 sm:grid-cols-[180px_1fr]';
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-90 -90 180 180');
  svg.setAttribute('role', 'img');
  svg.setAttribute('class', 'mx-auto w-44');
  const el = (tag: string, attrs: Record<string, string | number>) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    svg.append(e);
    return e;
  };
  el('circle', { r: 62, fill: 'none', stroke: couleurs.doux, 'stroke-width': 1.2 });
  el('ellipse', { rx: 62, ry: 16, fill: 'none', stroke: couleurs.ligne, 'stroke-dasharray': '4 4' });
  el('line', { x1: 0, y1: -70, x2: 0, y2: 70, stroke: couleurs.ligne });
  const tHaut = el('text', { x: 0, y: -74, 'text-anchor': 'middle', fill: couleurs.texte, 'font-size': 12 });
  tHaut.textContent = '|↑⟩';
  const tBas = el('text', { x: 0, y: 84, 'text-anchor': 'middle', fill: couleurs.texte, 'font-size': 12 });
  tBas.textContent = '|↓⟩';
  const blochFleche = el('line', { x1: 0, y1: 0, x2: 0, y2: -62, stroke: couleur, 'stroke-width': 3, 'stroke-linecap': 'round' });
  const blochPoint = el('circle', { r: 5, fill: couleur });
  const blochTexte = document.createElement('div');
  blochTexte.className = 'space-y-2 text-base text-doux';
  for (const p of t.blochTexte) {
    const e = document.createElement('p');
    e.textContent = p;
    blochTexte.append(e);
  }
  blochCorps.append(svg, blochTexte);
  details.append(resume, blochCorps);

  racine.append(ligneAngle, aide, ligneMilieu, etat, intro2, rangee(b1, b100, bZero, bPause, total), annonce, details);

  // ── Mise à jour des textes et des contrôles
  function majTextes() {
    const enMesure = mode === 'mesure';
    bMesure.setAttribute('aria-pressed', String(enMesure));
    bDeux.setAttribute('aria-pressed', String(!enMesure));
    bMesure.classList.toggle('!border-etoile', enMesure);
    bDeux.classList.toggle('!border-etoile', !enMesure);
    ligneAngle.hidden = aide.hidden = etat.hidden = details.hidden = !enMesure;
    ligneMilieu.hidden = intro2.hidden = enMesure;
    cAngle.sortie.textContent = `${angle}°`;
    etat.textContent = t.etat(angle, Math.round(probPlus(angle, 0) * 100));
    intro2.textContent = milieu ? t.deuxAxesIntro : t.deuxAxesSans;
    total.textContent = t.total(enMesure ? nHaut + nBas : n2Haut + n2Bas);
    // Sphère de Bloch : même flèche que la particule.
    const x = 62 * Math.sin(rad(angle)), y = -62 * Math.cos(rad(angle));
    blochFleche.setAttribute('x2', x.toFixed(1));
    blochFleche.setAttribute('y2', y.toFixed(1));
    blochPoint.setAttribute('cx', x.toFixed(1));
    blochPoint.setAttribute('cy', y.toFixed(1));
    svg.setAttribute('aria-label', t.blochAria(angle));
  }

  function remettreAZero() {
    vols = [];
    impacts = [];
    eclair = null;
    flecheApres = null;
    nHaut = nBas = n2Haut = n2Bas = 0;
    annonce.textContent = '';
  }

  // ── Géométrie (fractions de la largeur / hauteur du canvas)
  // Écran étroit (téléphone) : canvas plus haut, histogramme sous l'appareil au lieu d'à côté.
  const G = etroit
    ? {
        disque: { x: 0.15, y: 0.3 },
        aimant: { x: 0.47, y: 0.3 },
        ecran: 0.86,
        ecartTaches: 0.17,
        hautEcran: [0.07, 0.53],
        aimantH: 0.2,
        histo: { x: 0.12, y: 0.72, l: 0.76, h: 0.17 },
        source: 0.05,
        m: [0.25, 0.48, 0.71],
        fin: 0.88,
      }
    : {
        disque: { x: 0.14, y: 0.5 },
        aimant: { x: 0.45, y: 0.5 },
        ecran: 0.74,
        ecartTaches: 0.26,
        hautEcran: [0.12, 0.88],
        aimantH: 0.3,
        histo: { x: 0.8, y: 0.2, l: 0.18, h: 0.5 },
        source: 0.05,
        m: [0.25, 0.48, 0.71],
        fin: 0.88,
      };

  // ── Un tirage, avec ou sans animation
  function lancer(silencieux: boolean) {
    const maintenant = performance.now();
    if (mode === 'mesure') {
      const haut = Math.random() < probPlus(angle, 0);
      const y = G.disque.y + (haut ? -1 : 1) * G.ecartTaches;
      const compter = () => {
        if (haut) nHaut++; else nBas++;
        impacts.push({ x: G.ecran + (Math.random() - 0.5) * 0.012, y: y + (Math.random() - 0.5) * 0.06 });
        if (impacts.length > 600) impacts.shift();
        eclair = { haut, debut: performance.now() };
        flecheApres = haut ? 0 : 180;
        if (!silencieux) annonce.textContent = t.resultat(haut);
        majTextes();
      };
      if (reduit || silencieux) { compter(); return; }
      vols.push({
        debut: maintenant,
        etapes: [
          { x: G.disque.x, y: G.disque.y, angle },
          { x: G.aimant.x + 0.07, y: G.disque.y, angle: haut ? 0 : 180 },
          { x: G.ecran, y, angle: haut ? 0 : 180 },
        ],
        bloquee: false,
        fin: compter,
      });
      return;
    }
    // Mode deux axes
    const theta0 = Math.random() * 360;
    const etapes = [{ x: G.source, y: 0.5, angle: theta0 }];
    let message = '';
    let bloquee = false;
    let finale: boolean | null = null;
    // Aimant 1 (vertical) : on garde ↑.
    if (Math.random() < probPlus(theta0, 0)) {
      etapes.push({ x: G.m[0] + 0.05, y: 0.5, angle: 0 });
      let theta = 0;
      if (milieu) {
        // Aimant 2 (horizontal) : on garde →.
        if (Math.random() < probPlus(theta, 90)) {
          theta = 90;
          etapes.push({ x: G.m[1] + 0.05, y: 0.5, angle: 90 });
        } else {
          bloquee = true;
          etapes.push({ x: G.m[1] + 0.04, y: 0.5 + (etroit ? 0.36 : 0.17), angle: 270 });
          message = t.etapes.bloque2;
        }
      }
      if (!bloquee) {
        // Aimant 3 (vertical) : mesure finale.
        finale = Math.random() < probPlus(theta, 0);
        etapes.push({ x: G.m[2] + 0.05, y: 0.5, angle: finale ? 0 : 180 });
        etapes.push({ x: G.fin, y: 0.5 + (finale ? -0.2 : 0.2), angle: finale ? 0 : 180 });
        message = t.etapes.final(finale, milieu);
      }
    } else {
      bloquee = true;
      etapes.push({ x: G.m[0] + 0.04, y: 0.5 + (etroit ? 0.36 : 0.17), angle: 180 });
      message = t.etapes.bloque1;
    }
    const compter = () => {
      if (finale !== null) {
        if (finale) n2Haut++; else n2Bas++;
        impacts.push({ x: G.fin + (Math.random() - 0.5) * 0.012, y: 0.5 + (finale ? -0.2 : 0.2) + (Math.random() - 0.5) * 0.06 });
        if (impacts.length > 600) impacts.shift();
        eclair = { haut: finale, debut: performance.now() };
      }
      if (!silencieux) annonce.textContent = message;
      majTextes();
    };
    if (reduit || silencieux) { compter(); return; }
    vols.push({ debut: maintenant, etapes, bloquee, fin: compter });
  }

  // ── Dessin
  function disque(x: number, y: number, r: number, axe: number, alpha = 1, avecFleche = true) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    // Halo lumineux
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.8);
    g.addColorStop(0, `${couleur}66`);
    g.addColorStop(1, `${couleur}00`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(rad(axe));
    // Disque vu en perspective : ellipse perpendiculaire à l'axe.
    ctx.fillStyle = '#1c2a48';
    ctx.strokeStyle = couleur;
    ctx.lineWidth = Math.max(1.5, r * 0.08);
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Repères qui tournent autour de l'axe (l'image de la « rotation »).
    for (let k = 0; k < 3; k++) {
      const a = phase + (k * 2 * Math.PI) / 3;
      const px = r * Math.cos(a), py = r * 0.38 * Math.sin(a);
      const devant = Math.sin(a) > 0;
      ctx.fillStyle = devant ? couleurs.etoile : '#5a6a8a';
      ctx.beginPath(); ctx.arc(px * 0.82, py * 0.82, Math.max(1.8, r * 0.12), 0, Math.PI * 2); ctx.fill();
    }
    // Axe du spin : la flèche.
    if (avecFleche) {
      ctx.strokeStyle = couleurs.chaud;
      ctx.fillStyle = couleurs.chaud;
      ctx.lineWidth = Math.max(2, r * 0.12);
      const L = r * 1.55;
      ctx.beginPath(); ctx.moveTo(0, L * 0.55); ctx.lineTo(0, -L); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -L - r * 0.35); ctx.lineTo(-r * 0.25, -L + r * 0.05); ctx.lineTo(r * 0.25, -L + r * 0.05); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function aimantVertical(x: number, y: number, w: number, hh: number, legende: string, police: number) {
    // Pôle nord pointu en haut, pôle sud plat en bas : le champ n'est pas uniforme.
    ctx.fillStyle = '#c0504d';
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y - hh); ctx.lineTo(x + w / 2, y - hh); ctx.lineTo(x + w / 2, y - hh * 0.45);
    ctx.lineTo(x, y - hh * 0.2); ctx.lineTo(x - w / 2, y - hh * 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4d79c0';
    ctx.fillRect(x - w / 2, y + hh * 0.35, w, hh * 0.65);
    ctx.fillStyle = couleurs.texte;
    ctx.font = `bold ${police}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText('N', x, y - hh * 0.62);
    ctx.fillText('S', x, y + hh * 0.75);
    ctx.font = `${police}px system-ui`;
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(legende, x, y + hh + police * 1.3);
  }

  function aimantHorizontal(x: number, y: number, w: number, hh: number, legende: string, police: number, dessus = false) {
    // Même aimant tourné d'un quart de tour : il trie selon « gauche / droite ».
    ctx.fillStyle = '#c0504d';
    ctx.fillRect(x - w / 2, y - hh, w * 0.42, hh * 2);
    ctx.fillStyle = '#4d79c0';
    ctx.fillRect(x + w * 0.08, y - hh, w * 0.42, hh * 2);
    ctx.fillStyle = couleurs.texte;
    ctx.font = `bold ${police}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText('S', x - w * 0.29, y + police * 0.35);
    ctx.fillText('N', x + w * 0.29, y + police * 0.35);
    ctx.font = `${police}px system-ui`;
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(legende, x, dessus ? y - hh - police * 0.6 : y + hh + police * 1.3);
  }

  function histogramme(x0: number, y0: number, w: number, hh: number, h: number, b: number, prevuHaut: number, police: number) {
    const n = h + b;
    const barres: [string, number, number][] = [[t.haut, h, prevuHaut], [t.bas, b, 1 - prevuHaut]];
    const lb = w * 0.32;
    barres.forEach(([nom, k, p], i) => {
      const x = x0 + i * (w * 0.5) + w * 0.09;
      const hauteur = n ? (k / n) * hh : 0;
      ctx.fillStyle = `${couleur}cc`;
      ctx.fillRect(x, y0 + hh - hauteur, lb, hauteur);
      // Repère « prévu »
      ctx.strokeStyle = couleurs.chaud;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 2;
      const yp = y0 + hh - p * hh;
      ctx.beginPath(); ctx.moveTo(x - 4, yp); ctx.lineTo(x + lb + 4, yp); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = couleurs.texte;
      ctx.font = `${police}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillText(nom, x + lb / 2, y0 + hh + police * 1.3);
      ctx.fillStyle = couleurs.doux;
      ctx.fillText(n ? pourcent(k / n, lang) : '–', x + lb / 2, y0 + hh + police * 2.6);
    });
    ctx.strokeStyle = couleurs.ligne;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, y0 + hh); ctx.lineTo(x0 + w, y0 + hh); ctx.stroke();
    // Légende
    ctx.font = `${police * 0.9}px system-ui`;
    ctx.textAlign = 'left';
    ctx.fillStyle = couleurs.chaud;
    ctx.fillText(`- - ${t.prevu}`, x0, y0 - police * 0.6);
    ctx.fillStyle = couleur;
    ctx.fillText(`■ ${t.obtenu}`, x0 + w * 0.52, y0 - police * 0.6);
  }

  function position(v: Vol, maintenant: number) {
    const n = v.etapes.length - 1;
    const dureeEtape = 650;
    const f = (maintenant - v.debut) / dureeEtape;
    if (f >= n) return null;
    const i = Math.floor(f), s = f - i;
    const a = v.etapes[i], b = v.etapes[i + 1];
    return { x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s, angle: b.angle === a.angle ? a.angle : s < 0.5 ? a.angle : b.angle, fin: i === n - 1 && s > 0.8 };
  }

  function dessiner(maintenant: number) {
    const { l, h } = dim;
    if (!l) return;
    ctx.clearRect(0, 0, l, h);
    const police = Math.max(11, Math.min(15, l * 0.02));
    ctx.font = `${police}px system-ui`;
    const R = etroit ? l * 0.07 : Math.min(l * 0.06, h * 0.12);

    if (mode === 'mesure') {
      const yc = G.disque.y * h;
      // Trajets possibles
      ctx.strokeStyle = couleurs.ligne;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(G.disque.x * l, yc); ctx.lineTo((G.aimant.x + 0.07) * l, yc);
      ctx.lineTo(G.ecran * l, (G.disque.y - G.ecartTaches) * h);
      ctx.moveTo((G.aimant.x + 0.07) * l, yc); ctx.lineTo(G.ecran * l, (G.disque.y + G.ecartTaches) * h); ctx.stroke();
      ctx.setLineDash([]);
      aimantVertical(G.aimant.x * l, yc, l * 0.1, h * G.aimantH, t.aimant, police);
      // Écran
      ctx.strokeStyle = couleurs.doux;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(G.ecran * l, h * G.hautEcran[0]); ctx.lineTo(G.ecran * l, h * G.hautEcran[1]); ctx.stroke();
      ctx.fillStyle = couleurs.doux;
      ctx.textAlign = 'center';
      ctx.fillText(t.ecran, G.ecran * l, h * G.hautEcran[1] + police * 1.4);
      // Impacts
      ctx.fillStyle = couleur;
      for (const p of impacts) { ctx.beginPath(); ctx.arc(p.x * l, p.y * h, 2.2, 0, Math.PI * 2); ctx.fill(); }
      const ecl = eclair && maintenant - eclair.debut < 450 ? eclair : null;
      if (ecl) {
        ctx.fillStyle = `${couleurs.chaud}aa`;
        ctx.beginPath(); ctx.arc(G.ecran * l, (G.disque.y + (ecl.haut ? -1 : 1) * G.ecartTaches) * h, R * 0.7, 0, Math.PI * 2); ctx.fill();
      }
      // Histogramme
      histogramme(l * G.histo.x, h * G.histo.y, l * G.histo.l, h * G.histo.h, nHaut, nBas, probPlus(angle, 0), police * 0.9);
      // La particule de départ (que l'on peut faire tourner)
      disque(G.disque.x * l, yc, R, angle);
      ctx.fillStyle = couleurs.doux;
      ctx.textAlign = 'center';
      ctx.font = `${police}px system-ui`;
      ctx.fillText(`${t.particule} · ${angle}°`, G.disque.x * l, yc + R * 2.4);
      // Après une mesure isolée sans animation : flèche finale près de la tache.
      if (reduit && flecheApres !== null) {
        disque((G.ecran - 0.06) * l, (G.disque.y + (flecheApres === 0 ? -1 : 1) * G.ecartTaches) * h, R * 0.55, flecheApres);
      }
    } else {
      const yc = h * 0.5;
      ctx.strokeStyle = couleurs.ligne;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(G.source * l, yc); ctx.lineTo((G.m[2] + 0.05) * l, yc);
      ctx.lineTo(G.fin * l, yc - 0.2 * h); ctx.moveTo((G.m[2] + 0.05) * l, yc); ctx.lineTo(G.fin * l, yc + 0.2 * h); ctx.stroke();
      ctx.setLineDash([]);
      // Sorties bloquées
      const bas = etroit ? 0.36 : 0.17;
      const bloc = (x: number, legende: string) => {
        ctx.strokeStyle = couleurs.ligne;
        ctx.beginPath(); ctx.moveTo(x * l, yc); ctx.lineTo((x + 0.04) * l, yc + bas * h); ctx.stroke();
        ctx.fillStyle = '#ff9b8a';
        ctx.font = `bold ${police}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillText('✕', (x + 0.04) * l, yc + bas * h + police * 0.35);
        ctx.font = `${police * 0.85}px system-ui`;
        ctx.fillText(legende, (x + 0.04) * l, yc + bas * h + police * 1.5);
      };
      // Source
      ctx.fillStyle = couleurs.chaud;
      ctx.beginPath(); ctx.arc(G.source * l, yc, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = couleurs.doux;
      ctx.font = `${police}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillText(t.source, G.source * l, yc + police * 2);
      aimantVertical(G.m[0] * l, yc, l * 0.08, h * 0.26, t.aimantV, police * 0.9);
      bloc(G.m[0] + 0.05, `${t.bas.split(' ')[0]} ${t.bloque}`);
      if (milieu) {
        aimantHorizontal(G.m[1] * l, yc, l * 0.08, h * 0.2, t.aimantH, police * 0.9, etroit);
        bloc(G.m[1] + 0.05, `← ${t.bloque}`);
      }
      aimantVertical(G.m[2] * l, yc, l * 0.08, h * 0.26, t.aimantV, police * 0.9);
      // Arrivées finales
      ctx.fillStyle = couleurs.texte;
      ctx.font = `${police}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillText(`↑ ${n2Haut}`, (G.fin + 0.05) * l, yc - 0.2 * h + police * 0.4);
      ctx.fillText(`↓ ${n2Bas}`, (G.fin + 0.05) * l, yc + 0.2 * h + police * 0.4);
      ctx.fillStyle = couleur;
      for (const p of impacts) { ctx.beginPath(); ctx.arc(p.x * l, p.y * h, 2, 0, Math.PI * 2); ctx.fill(); }
      // Barres de fréquence (petites, sous les compteurs)
      const n = n2Haut + n2Bas;
      if (n) {
        ctx.fillStyle = couleurs.doux;
        ctx.font = `${police * 0.85}px system-ui`;
        ctx.fillText(pourcent(n2Haut / n, lang), (G.fin + 0.05) * l, yc - 0.2 * h + police * 1.7);
        ctx.fillText(pourcent(n2Bas / n, lang), (G.fin + 0.05) * l, yc + 0.2 * h + police * 1.7);
      }
    }

    // Particules en vol
    for (const v of vols) {
      const p = position(v, maintenant);
      if (!p) { if (!v.fini) { v.fini = true; v.fin(); } continue; }
      const alpha = v.bloquee && p.fin ? 0.4 : 1;
      disque(p.x * l, p.y * h, R * 0.45, p.angle, alpha);
    }
    vols = vols.filter((v) => !v.fini);
  }

  // ── Boucle d'animation (≈ 60 images/s), arrêtée hors de l'écran et quand rien ne bouge
  let visible = true;
  let boucle = 0;
  let precedent = performance.now();
  function image(maintenant: number) {
    const dt = Math.min(0.05, (maintenant - precedent) / 1000);
    precedent = maintenant;
    if (rotation) phase += dt * 2 * Math.PI * 0.6;
    dessiner(maintenant);
    const actif = visible && (rotation || vols.length > 0 || (eclair && maintenant - eclair.debut < 500));
    boucle = actif ? requestAnimationFrame(image) : 0;
  }
  function relancer() {
    if (!boucle) { precedent = performance.now(); boucle = requestAnimationFrame(image); }
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) relancer();
  }).observe(canvas);

  // ── Faire tourner la flèche à la souris / au doigt
  let glisse = false;
  const versAngle = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const dx = e.clientX - r.left - G.disque.x * dim.l;
    const dy = e.clientY - r.top - G.disque.y * dim.h;
    return { a: Math.round(((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360), d: Math.hypot(dx, dy) };
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'mesure') return;
    const { a, d } = versAngle(e);
    if (d > (etroit ? dim.l * 0.07 : Math.min(dim.l * 0.06, dim.h * 0.12)) * 2.6) return;
    glisse = true;
    canvas.setPointerCapture(e.pointerId);
    changerAngle(a);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!glisse) return;
    changerAngle(versAngle(e).a);
  });
  const lacher = () => { glisse = false; };
  canvas.addEventListener('pointerup', lacher);
  canvas.addEventListener('pointercancel', lacher);

  function changerAngle(a: number) {
    if (a === angle) return;
    angle = a;
    cAngle.input.value = String(a);
    remettreAZero();
    majTextes();
    dessiner(performance.now());
  }

  // ── Événements
  cAngle.input.addEventListener('input', () => changerAngle(Number(cAngle.input.value)));
  iMilieu.addEventListener('change', () => {
    milieu = iMilieu.checked;
    remettreAZero();
    majTextes();
    dessiner(performance.now());
  });
  const changerMode = (m: Mode) => {
    if (m === mode) return;
    mode = m;
    remettreAZero();
    majTextes();
    dessiner(performance.now());
  };
  bMesure.addEventListener('click', () => changerMode('mesure'));
  bDeux.addEventListener('click', () => changerMode('deuxAxes'));
  b1.addEventListener('click', () => { lancer(false); relancer(); dessiner(performance.now()); });
  b100.addEventListener('click', () => {
    for (let i = 0; i < 100; i++) lancer(true);
    annonce.textContent = mode === 'mesure' ? t.bilan(nHaut, nBas) : t.bilanDeuxAxes(n2Haut, n2Bas, milieu);
    relancer();
    dessiner(performance.now());
  });
  bZero.addEventListener('click', () => { remettreAZero(); majTextes(); dessiner(performance.now()); });
  bPause.addEventListener('click', () => {
    rotation = !rotation;
    bPause.textContent = rotation ? t.pause : t.lecture;
    bPause.setAttribute('aria-pressed', String(!rotation));
    relancer();
  });

  majTextes();
  relancer();
}
