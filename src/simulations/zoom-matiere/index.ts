/**
 * Zoom continu : pomme → cellules → molécules → atome → noyau → proton.
 * La vue est centrée sur un même point ; sa largeur W va de ~1 m à 10⁻¹⁵ m (échelle logarithmique).
 * Tailles utilisées (ordres de grandeur réels) :
 *   pomme : rayon 4 cm ; cellule de la chair : ~150 µm, noyau cellulaire ~20 µm ;
 *   molécules dissoutes : ~1 à 5 nm ; molécule d'eau : distance O–H 0,96 Å, angle 104,5°, espacement ~3,1 Å ;
 *   nuage électronique de l'oxygène : ~1 Å ; noyau d'oxygène 16 (8 p + 8 n) : rayon ~3 fm ;
 *   proton : rayon de charge 0,84 fm (CODATA 2022) ; quarks : aucune taille mesurée (dessinés comme des points).
 * Les positions des objets (cellules, molécules, nucléons) sont schématiques ; seules les tailles sont à l'échelle.
 */
import { couleurs, accent, creerCanvas, bouton, rangee, zoneAnnonce, mouvementReduit } from '../commun';
import { textes } from './textes';

const LOG_MAX = 0;      // largeur de vue 1 m
const LOG_MIN = -14.9;  // largeur de vue ~1,3 fm
const SEUILS = [-2.3, -5.0, -8.2, -9.6, -11.2, -13.0, -14.4];
const CIBLES = [-0.9, -3.2, -8.9, -9.75, -13.85, -14.75];

/** Hachage déterministe → [0, 1), pour placer les objets de façon stable. */
function hasard(i: number, j: number, couche: number): number {
  let h = (i * 374761393 + j * 668265263 + couche * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
/** Visibilité d'une couche selon log₁₀(W) : 1 dans [lo, hi], fondu sur une demi-décade aux bords. */
function fondu(logW: number, lo: number, hi: number, f = 0.5): number {
  return Math.max(0, Math.min(1, (logW - lo) / f, (hi - logW) / f));
}
function formaterLongueur(m: number, lang: 'fr' | 'en'): string {
  const unites: [number, string][] = [[1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-15, 'fm']];
  const [v, u] = unites.find(([v]) => m >= v * 0.999) ?? unites[unites.length - 1];
  const x = m / v;
  const arrondi = x >= 100 ? Math.round(x) : x >= 10 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100;
  return `${arrondi.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB')} ${u}`;
}
/** Grand nombre lisible : 1 000, 1 million, 3 milliards… */
function formaterFacteur(x: number, lang: 'fr' | 'en'): string {
  if (x < 1e6) return Math.round(x).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB');
  let p = Math.floor(Math.log10(x));
  let m = Math.round(x / 10 ** p);
  if (m === 10) { m = 1; p++; }
  const v = m * 10 ** p;
  const nb = (n: number) => Math.round(n).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB');
  if (lang === 'fr') {
    if (v >= 1e15) { const n = v / 1e15; return `${nb(n)} million${n >= 2 ? 's' : ''} de milliards`; }
    if (v >= 1e9) { const n = v / 1e9; return `${nb(n)} milliard${n >= 2 ? 's' : ''}`; }
    const n = v / 1e6; return `${nb(n)} million${n >= 2 ? 's' : ''}`;
  }
  if (v >= 1e15) return `${nb(v / 1e15)} million billion`;
  if (v >= 1e12) return `${nb(v / 1e12)} trillion`;
  if (v >= 1e9) return `${nb(v / 1e9)} billion`;
  return `${nb(v / 1e6)} million`;
}

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleurAccent = accent(racine);
  let logW = CIBLES[0];
  let anim: { de: number; a: number; debut: number } | null = null;
  let etapeAnnoncee = -1;

  const { ctx, dim } = creerCanvas(racine, 0.75, () => dessiner());

  // Commandes
  const etiquette = document.createElement('label');
  etiquette.className = 'mt-4 flex flex-wrap items-center gap-3';
  const nomCurseur = document.createElement('span');
  nomCurseur.textContent = t.curseur;
  const curseur = document.createElement('input');
  curseur.type = 'range';
  curseur.min = '0';
  curseur.max = '1000';
  curseur.step = '1';
  curseur.className = 'w-full max-w-md accent-[var(--accent)]';
  etiquette.append(nomCurseur, curseur);

  const mesure = document.createElement('p');
  mesure.className = 'mt-2 tabular-nums text-texte';
  const aller = document.createElement('span');
  aller.className = 'text-doux';
  aller.textContent = t.aller;
  const boutons = t.boutons.map((n, i) => {
    const b = bouton(n, i === 0);
    b.addEventListener('click', () => allerA(CIBLES[i]));
    return b;
  });
  const titreEtape = document.createElement('p');
  titreEtape.className = 'mt-4 text-lg font-bold text-white';
  const annonce = zoneAnnonce();
  const note = document.createElement('p');
  note.className = 'mt-1 text-sm text-doux';
  note.textContent = t.noteEchelle;
  racine.append(etiquette, mesure, rangee(aller, ...boutons), titreEtape, annonce, note);

  const versCurseur = (l: number) => String(Math.round(((LOG_MAX - l) / (LOG_MAX - LOG_MIN)) * 1000));
  const depuisCurseur = (v: number) => LOG_MAX - (v / 1000) * (LOG_MAX - LOG_MIN);

  curseur.addEventListener('input', () => {
    anim = null;
    logW = depuisCurseur(Number(curseur.value));
    majTextes();
    dessiner();
  });

  function allerA(cible: number) {
    if (mouvementReduit()) {
      logW = cible;
      majTextes();
      dessiner();
      return;
    }
    anim = { de: logW, a: cible, debut: performance.now() };
    requestAnimationFrame(etapeAnim);
  }
  function etapeAnim(maintenant: number) {
    if (!anim) return;
    // Durée proportionnelle à la distance (en décades), bornée.
    const duree = Math.min(2500, 400 + Math.abs(anim.a - anim.de) * 250);
    const x = Math.min(1, (maintenant - anim.debut) / duree);
    const lisse = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    logW = anim.de + (anim.a - anim.de) * lisse;
    majTextes();
    dessiner();
    if (x < 1) requestAnimationFrame(etapeAnim);
    else anim = null;
  }

  function majTextes() {
    curseur.value = versCurseur(logW);
    const W = 10 ** logW;
    curseur.setAttribute('aria-valuetext', `${t.largeur}${lang === 'fr' ? ' :' : ':'} ${formaterLongueur(W, lang)}`);
    mesure.textContent = `${t.largeur}${lang === 'fr' ? ' :' : ':'} ${formaterLongueur(W, lang)} · ${t.agrandissement} × ${formaterFacteur(10 ** (CIBLES[0] - logW), lang)}`;
    const etape = SEUILS.filter((s) => logW < s).length;
    titreEtape.textContent = t.etapes[etape].nom;
    if (etape !== etapeAnnoncee) {
      etapeAnnoncee = etape;
      annonce.textContent = t.etapes[etape].texte;
    }
  }

  // ——— Dessin ———
  function dessiner() {
    const { l, h } = dim;
    if (!l) return;
    const W = 10 ** logW;
    const k = l / W; // pixels par mètre
    const cx = l / 2, cy = h / 2;
    const X = (m: number) => cx + m * k;
    const Y = (m: number) => cy + m * k;
    const demiW = W / 2, demiH = (h / k) / 2;

    ctx.fillStyle = couleurs.fond;
    ctx.fillRect(0, 0, l, h);

    // 1. La pomme (rayon 4 cm, centrée un peu au-dessus du point visé).
    const aPomme = fondu(logW, -3.2, 1, 0.8);
    if (aPomme > 0) {
      ctx.globalAlpha = aPomme;
      const r = 0.04 * k;
      const g = ctx.createRadialGradient(X(-0.012), Y(-0.018), r * 0.1, X(0), Y(-0.004), r);
      g.addColorStop(0, '#e2574c');
      g.addColorStop(1, '#7a1d1a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(X(0), Y(-0.004), r, 0, 2 * Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#6b4a2a';
      ctx.lineWidth = Math.max(1, 0.003 * k);
      ctx.beginPath();
      ctx.moveTo(X(0), Y(-0.04));
      ctx.quadraticCurveTo(X(0.004), Y(-0.05), X(0.008), Y(-0.056));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 2. Les cellules de la chair (~150 µm), à l'intérieur de la pomme.
    const aCell = fondu(logW, -6.2, -1.6);
    const s = 1.5e-4;
    if (aCell > 0 && W / s < 160) {
      ctx.globalAlpha = aCell;
      ctx.fillStyle = 'rgba(236, 222, 180, 0.07)';
      ctx.strokeStyle = 'rgba(236, 222, 180, 0.55)';
      ctx.lineWidth = 1.2;
      const dy = s * 0.866;
      const j0 = Math.floor(-demiH / dy) - 1, j1 = Math.ceil(demiH / dy) + 1;
      for (let j = j0; j <= j1; j++) {
        const decal = (j & 1) * 0.5 * s;
        const i0 = Math.floor((-demiW - decal) / s) - 1, i1 = Math.ceil((demiW - decal) / s) + 1;
        for (let i = i0; i <= i1; i++) {
          const ccx = i * s + decal + (hasard(i, j, 1) - 0.5) * 0.12 * s;
          const ccy = j * dy + (hasard(i, j, 2) - 0.5) * 0.12 * s;
          if (Math.hypot(ccx, ccy + 0.004) > 0.039) continue;
          ctx.beginPath();
          for (let c = 0; c < 6; c++) {
            const ang = Math.PI / 6 + (c * Math.PI) / 3;
            const rr = 0.52 * s * (0.94 + 0.08 * hasard(i * 7 + c, j, 3));
            const px = X(ccx + rr * Math.cos(ang)), py = Y(ccy + rr * Math.sin(ang));
            if (c === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Noyau de la cellule (~20 µm), décalé du centre.
          const nr = 1e-5 * k;
          if (nr > 0.6) {
            ctx.fillStyle = 'rgba(207, 224, 255, 0.35)';
            ctx.beginPath();
            ctx.arc(X(ccx + 0.22 * s), Y(ccy - 0.18 * s), nr, 0, 2 * Math.PI);
            ctx.fill();
            ctx.fillStyle = 'rgba(236, 222, 180, 0.07)';
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    // 3. Molécules dissoutes dans la cellule (sucres ~1 nm, grosses molécules ~5 nm).
    const aMol = fondu(logW, -8.8, -5.4);
    const tMol = 1.5e-8;
    if (aMol > 0 && W / tMol < 140) {
      ctx.globalAlpha = aMol;
      const i0 = Math.floor(-demiW / tMol) - 1, i1 = Math.ceil(demiW / tMol) + 1;
      const j0 = Math.floor(-demiH / tMol) - 1, j1 = Math.ceil(demiH / tMol) + 1;
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          if (i === 0 && j === 0) continue; // laisser libre le point visé
          const u = hasard(i, j, 4);
          if (u > 0.55) continue;
          const grosse = u < 0.12;
          const r = (grosse ? 2.5e-9 : 0.5e-9) * k;
          if (r < 0.4) continue;
          ctx.fillStyle = grosse ? 'rgba(242, 184, 75, 0.6)' : 'rgba(127, 166, 255, 0.7)';
          ctx.beginPath();
          ctx.arc(X((i + hasard(i, j, 5)) * tMol), Y((j + hasard(i, j, 6)) * tMol), Math.max(r, 0.8), 0, 2 * Math.PI);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    // 4. Molécules d'eau (espacement ~3,1 Å), avec leurs nuages électroniques.
    const aEau = fondu(logW, -11.4, -7.8);
    const tEau = 3.1e-10;
    if (aEau > 0 && W / tEau < 48) {
      const i0 = Math.floor(-demiW / tEau) - 1, i1 = Math.ceil(demiW / tEau) + 1;
      const j0 = Math.floor(-demiH / tEau) - 1, j1 = Math.ceil(demiH / tEau) + 1;
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const centre = i === 0 && j === 0;
          // Toutes les molécules disparaissent quand on entre dans l'atome central, sauf la molécule visée.
          const a = centre ? fondu(logW, -13.2, -7.8) : aEau;
          if (a <= 0) continue;
          const ox = centre ? 0 : (i + (hasard(i, j, 7) - 0.5) * 0.3) * tEau;
          const oy = centre ? 0 : (j + (hasard(i, j, 8) - 0.5) * 0.3) * tEau;
          const theta = hasard(i, j, 9) * 2 * Math.PI;
          ctx.globalAlpha = a;
          const demiAngle = ((104.5 / 2) * Math.PI) / 180;
          for (const sgn of [-1, 1]) {
            const ang = theta + sgn * demiAngle;
            nuage(X(ox + 0.96e-10 * Math.cos(ang)), Y(oy + 0.96e-10 * Math.sin(ang)), 0.55e-10 * k, '#cfe0ff', 0.55);
          }
          nuage(X(ox), Y(oy), 0.95e-10 * k, couleurs.chaud, 0.75);
        }
      }
      ctx.globalAlpha = 1;
    }

    // 5. Le noyau d'oxygène 16 : 8 protons, 8 neutrons (rayon d'un nucléon ~0,84 fm).
    const rNucleon = 0.84e-15 * k;
    const nucleons = positionsNucleons();
    if (rNucleon * 4 < 3) {
      // Trop petit : un simple point repère, pour montrer où il est.
      const aRepere = fondu(logW, -13.6, -9.3);
      if (aRepere > 0) {
        ctx.globalAlpha = aRepere;
        ctx.fillStyle = '#ffd9a0';
        ctx.beginPath();
        ctx.arc(cx, cy, 2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.font = '13px "Atkinson Hyperlegible", sans-serif';
        ctx.fillStyle = couleurs.texte;
        ctx.textAlign = 'left';
        ctx.fillText(`← ${t.noyauMarque}`, cx + 10, cy + 4);
        ctx.globalAlpha = 1;
      }
    } else {
      for (const n of nucleons) {
        const px = X(n.x * 1e-15), py = Y(n.y * 1e-15);
        if (px < -rNucleon || px > l + rNucleon || py < -rNucleon || py > h + rNucleon) continue;
        const g = ctx.createRadialGradient(px - rNucleon * 0.35, py - rNucleon * 0.35, rNucleon * 0.1, px, py, rNucleon);
        g.addColorStop(0, n.proton ? '#ffe6b0' : '#d6e4ff');
        g.addColorStop(1, n.proton ? couleurAccent : '#4f73c9');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, rNucleon, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    // 6. Les trois quarks du proton central, reliés par des gluons.
    const aQuarks = fondu(logW, -16, -14.1, 0.4);
    if (aQuarks > 0) {
      ctx.globalAlpha = aQuarks;
      const q = [
        { x: 0, y: -0.42 },
        { x: -0.36, y: 0.24 },
        { x: 0.36, y: 0.24 },
      ].map((p) => ({ x: X(p.x * 1e-15), y: Y(p.y * 1e-15) }));
      ctx.strokeStyle = 'rgba(7, 11, 24, 0.7)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      q.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'bold 15px "Atkinson Hyperlegible", sans-serif';
      ctx.textAlign = 'center';
      ['u', 'u', 'd'].forEach((nom, i) => {
        ctx.fillStyle = couleurs.fond;
        ctx.beginPath();
        ctx.arc(q[i].x, q[i].y, 5, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillText(nom, q[i].x, q[i].y - 10);
      });
      ctx.globalAlpha = 1;
    }

    // Barre d'échelle : longueur « ronde » proche du quart de la vue.
    const cible = W / 4;
    const p10 = 10 ** Math.floor(Math.log10(cible));
    const mult = [1, 2, 5].reduce((m, x) => (x * p10 <= cible ? x : m), 1);
    const longueur = mult * p10;
    const lpx = longueur * k;
    ctx.strokeStyle = couleurs.texte;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, h - 18);
    ctx.lineTo(16 + lpx, h - 18);
    ctx.moveTo(16, h - 24);
    ctx.lineTo(16, h - 12);
    ctx.moveTo(16 + lpx, h - 24);
    ctx.lineTo(16 + lpx, h - 12);
    ctx.stroke();
    ctx.font = '14px "Atkinson Hyperlegible", sans-serif';
    ctx.fillStyle = couleurs.texte;
    ctx.textAlign = 'left';
    ctx.fillText(formaterLongueur(longueur, lang), 16, h - 30);
  }

  /** Nuage électronique flou (dégradé radial). */
  function nuage(x: number, y: number, r: number, couleur: string, opacite: number) {
    if (r < 1.5) {
      ctx.fillStyle = couleur;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(r, 0.8), 0, 2 * Math.PI);
      ctx.fill();
      return;
    }
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6);
    g.addColorStop(0, hexAlpha(couleur, opacite));
    g.addColorStop(0.5, hexAlpha(couleur, opacite * 0.35));
    g.addColorStop(1, hexAlpha(couleur, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.6, 0, 2 * Math.PI);
    ctx.fill();
  }

  majTextes();
  dessiner();
}

function hexAlpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** 16 nucléons projetés en 2D (en fm), dessinés de l'arrière vers l'avant ; le proton central en dernier. */
let cacheNucleons: { x: number; y: number; proton: boolean }[] | null = null;
function positionsNucleons() {
  if (cacheNucleons) return cacheNucleons;
  const liste: { x: number; y: number; proton: boolean }[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 2 * Math.PI + 0.3;
    liste.push({ x: 2.6 * Math.cos(a), y: 2.6 * Math.sin(a), proton: i % 2 === 0 && i < 8 });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * Math.PI;
    liste.push({ x: 1.45 * Math.cos(a), y: 1.45 * Math.sin(a), proton: i % 2 === 1 });
  }
  liste.push({ x: 0, y: 0, proton: true });
  // Contrôle : 8 protons et 8 neutrons.
  const nbP = liste.filter((n) => n.proton).length;
  if (nbP !== 8 || liste.length !== 16) console.warn('zoom-matiere : composition du noyau incorrecte', nbP, liste.length);
  cacheNucleons = liste;
  return liste;
}
