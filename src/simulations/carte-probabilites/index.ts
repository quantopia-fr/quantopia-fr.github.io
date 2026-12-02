/**
 * Particule dans une boîte (puits infini de largeur 1) — solution exacte de l'équation de Schrödinger.
 *   ψₙ(x) = √2 · sin(nπx),  énergie Eₙ ∝ n²,  évolution : ψₙ(x, t) = ψₙ(x) · e^(−i n² ω t)
 * États proposés : n = 1, 2, 3, et le mélange (ψ₁ + ψ₂)/√2, dont la densité oscille dans le temps.
 * Règle de Born : la probabilité de trouver la particule près de x est |ψ(x, t)|².
 */
import { couleurs, accent, creerCanvas, bouton, rangee, zoneAnnonce, tirerSelon, mouvementReduit } from '../commun';
import { textes } from './textes';

const OMEGA = 0.9; // vitesse de rotation de la phase du niveau 1 (rad/s), choisie pour être lisible
const NB_CASES = 40;

type Etat = 0 | 1 | 2 | 3;

function psi(etat: Etat, x: number, t: number): [number, number] {
  const mode = (n: number) => {
    const a = Math.SQRT2 * Math.sin(n * Math.PI * x);
    const phase = -n * n * OMEGA * t;
    return [a * Math.cos(phase), a * Math.sin(phase)] as [number, number];
  };
  if (etat < 3) return mode(etat + 1);
  const [r1, i1] = mode(1), [r2, i2] = mode(2);
  return [(r1 + r2) / Math.SQRT2, (i1 + i2) / Math.SQRT2];
}
const densite = (etat: Etat, x: number, t: number) => {
  const [r, i] = psi(etat, x, t);
  return r * r + i * i;
};

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  let etat: Etat = 0;
  let temps = 0;
  let enMarche = !mouvementReduit();
  let mesures: number[] = [];
  let cases = new Array(NB_CASES).fill(0);
  let flash: { x: number; debut: number } | null = null;

  const { ctx, dim } = creerCanvas(racine, 0.62, () => dessiner());

  // --- Contrôles -----------------------------------------------------------
  const groupe = document.createElement('fieldset');
  groupe.className = 'mt-4 flex flex-wrap gap-2';
  const legende = document.createElement('legend');
  legende.className = 'mb-2 text-doux';
  legende.textContent = t.etat;
  groupe.append(legende);
  t.etats.forEach((nom, i) => {
    const lab = document.createElement('label');
    lab.className = 'flex cursor-pointer items-center gap-2 rounded-lg border border-ligne px-3 py-1.5 hover:border-doux has-[:checked]:border-[var(--accent)]';
    const r = document.createElement('input');
    r.type = 'radio';
    r.name = `etat-${Math.random()}`;
    r.className = 'accent-[var(--accent)]';
    r.checked = i === 0;
    r.addEventListener('change', () => {
      etat = i as Etat;
      effacer();
      annonce.textContent = etat === 3 ? t.bouge : t.stable;
    });
    lab.append(r, document.createTextNode(nom));
    groupe.append(lab);
  });

  const b1 = bouton(t.mesurer1, true);
  const b100 = bouton(t.mesurer100);
  const bEff = bouton(t.effacer);
  const bLecture = bouton(enMarche ? t.pause : t.lecture);
  const compteur = document.createElement('span');
  compteur.className = 'text-doux tabular-nums';
  const note = document.createElement('p');
  note.className = 'mt-3 text-sm text-doux';
  note.textContent = t.note;
  const annonce = zoneAnnonce();
  annonce.textContent = t.stable;
  const legendes = document.createElement('ul');
  legendes.className = 'mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm';
  for (const [texte, c, forme] of [
    [t.legendeOnde, couleurs.etoile, 'h-0.5 w-6'],
    [t.legendeCarte, couleur, 'h-3 w-6 opacity-70'],
  ] as const) {
    const li = document.createElement('li');
    li.className = 'flex items-center gap-2 text-doux';
    const pastille = document.createElement('span');
    pastille.className = `inline-block ${forme}`;
    pastille.style.background = c;
    li.append(pastille, document.createTextNode(texte));
    legendes.append(li);
  }
  racine.append(legendes, groupe, rangee(b1, b100, bEff, bLecture, compteur), annonce, note);

  function effacer() {
    mesures = [];
    cases = new Array(NB_CASES).fill(0);
    compteur.textContent = t.compteur(0);
    dessiner();
  }
  function mesurer() {
    const x = tirerSelon((x) => densite(etat, x, temps), 0, 1, 4.1);
    mesures.push(x);
    cases[Math.min(NB_CASES - 1, Math.floor(x * NB_CASES))]++;
    compteur.textContent = t.compteur(mesures.length);
    return x;
  }
  b1.addEventListener('click', () => {
    const x = mesurer();
    flash = { x, debut: performance.now() };
    annonce.textContent = t.resultat(x);
    dessiner();
  });
  b100.addEventListener('click', () => {
    for (let i = 0; i < 100; i++) mesurer();
    dessiner();
  });
  bEff.addEventListener('click', effacer);
  bLecture.addEventListener('click', () => {
    enMarche = !enMarche;
    bLecture.textContent = enMarche ? t.pause : t.lecture;
    // Pour le mélange, la carte change avec le temps : les anciennes mesures ne correspondent plus.
    if (enMarche && etat === 3) effacer();
  });
  // Pour le mélange, on fige l'instant afin de comparer les mesures à la carte de CE moment.
  const figerSiMelange = () => {
    if (etat === 3 && enMarche) {
      enMarche = false;
      bLecture.textContent = t.lecture;
    }
  };
  b1.addEventListener('click', figerSiMelange, { capture: true });
  b100.addEventListener('click', figerSiMelange, { capture: true });

  // --- Dessin --------------------------------------------------------------
  function dessiner() {
    const { l, h } = dim;
    if (!l) return;
    ctx.clearRect(0, 0, l, h);
    const g = l * 0.12, d = l * 0.95;
    const yBase = h * 0.72, ampli = h * 0.1, hCarte = h * 0.12;
    const X = (x: number) => g + x * (d - g);
    const police = Math.max(11, l * 0.017);
    ctx.font = `${police}px system-ui`;

    // Murs de la boîte
    ctx.fillStyle = '#3a4357';
    ctx.fillRect(g - 6, h * 0.08, 6, yBase - h * 0.08 + 2);
    ctx.fillRect(d, h * 0.08, 6, yBase - h * 0.08 + 2);
    ctx.fillRect(g - 6, yBase, d - g + 12, 2);

    // Histogramme des mesures (derrière la carte)
    const total = mesures.length;
    if (total) {
      // Échelle : même aire que la carte → comparaison directe
      const echelle = (NB_CASES / total) * (hCarte / 1);
      ctx.fillStyle = 'rgba(207,224,255,0.18)';
      cases.forEach((n, i) => {
        const hb = Math.min(n * echelle, h * 0.6);
        ctx.fillRect(X(i / NB_CASES) + 1, yBase - hb, (d - g) / NB_CASES - 2, hb);
      });
    }

    // Carte |ψ|² (zone colorée)
    ctx.beginPath();
    ctx.moveTo(X(0), yBase);
    for (let i = 0; i <= 300; i++) {
      const x = i / 300;
      ctx.lineTo(X(x), yBase - densite(etat, x, temps) * hCarte);
    }
    ctx.lineTo(X(1), yBase);
    ctx.closePath();
    ctx.fillStyle = couleur + '55';
    ctx.fill();
    ctx.strokeStyle = couleur;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Partie réelle de ψ (ligne fine), autour d'un axe au-dessus
    const yAxe = h * 0.17;
    ctx.strokeStyle = couleurs.doux;
    ctx.globalAlpha = 0.3;
    ctx.beginPath(); ctx.moveTo(X(0), yAxe); ctx.lineTo(X(1), yAxe); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let i = 0; i <= 300; i++) {
      const x = i / 300;
      const [re] = psi(etat, x, temps);
      const y = yAxe - (re / Math.SQRT2) * ampli;
      if (i === 0) ctx.moveTo(X(x), y); else ctx.lineTo(X(x), y);
    }
    ctx.strokeStyle = couleurs.etoile;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Mesures : points sur une bande sous la boîte
    const yPoints = yBase + h * 0.09;
    ctx.fillStyle = couleurs.etoile;
    const recentes = mesures.slice(-400);
    recentes.forEach((x, i) => {
      ctx.globalAlpha = 0.25 + 0.75 * (i / recentes.length);
      ctx.fillRect(X(x) - 1.5, yPoints - 6 + ((i * 7) % 12), 3, 3);
    });
    ctx.globalAlpha = 1;
    if (flash) {
      const f = (performance.now() - flash.debut) / 900;
      if (f < 1) {
        ctx.strokeStyle = couleurs.chaud;
        ctx.globalAlpha = 1 - f;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(X(flash.x), yPoints, 6 + f * 18, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      } else flash = null;
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(t.legendeMesures, 4, yPoints + police * 0.35);
  }

  let precedent = performance.now();
  function boucle(maintenant: number) {
    const dt = (maintenant - precedent) / 1000;
    precedent = maintenant;
    if (enMarche) temps += dt;
    dessiner();
    requestAnimationFrame(boucle);
  }
  compteur.textContent = t.compteur(0);
  requestAnimationFrame(boucle);
}
