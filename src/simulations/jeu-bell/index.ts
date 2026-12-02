/**
 * Jeu CHSH : questions x, y ∈ {A, B} tirées au hasard ; réponses a, b ∈ {0, 1} ; victoire si a ⊕ b = (x = B et y = B).
 * Équipe classique : stratégie déterministe choisie par l'utilisateur (a = f(x), b = g(y)) ; taux exact = (nombre de
 *   couples de questions gagnés) / 4, au plus 3/4 (aucune stratégie locale, même aléatoire, ne fait mieux).
 * Équipe quantique : photons dans l'état |Φ+⟩, polariseurs à α(A) = 0°, α(B) = 45°, β(A) = 22,5°, β(B) = −22,5° ;
 *   P(réponses identiques) = cos²(α − β). Taux de victoire = cos²(22,5°) = (2 + √2)/4 ≈ 0,854 pour chaque couple.
 *   Tirage : la réponse d'Alice est 0 ou 1 avec probabilité 1/2, celle de Bob est identique avec probabilité cos²(α − β).
 */
import { couleurs, accent, creerCanvas, bouton, rangee, zoneAnnonce } from '../commun';
import { textes } from './textes';

const DEG = Math.PI / 180;
const ANGLES_ALICE = { A: 0, B: 45 } as const;
const ANGLES_BOB = { A: 22.5, B: -22.5 } as const;
type Q = 'A' | 'B';

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  // Stratégie classique : réponse d'Alice et de Bob à chaque question.
  const strat = { alice: { A: 0, B: 0 }, bob: { A: 0, B: 0 } } as Record<'alice' | 'bob', Record<Q, number>>;
  let nC = 0, gC = 0, nQ = 0, gQ = 0;

  const regle = document.createElement('p');
  regle.className = 'mb-4 text-texte';
  regle.textContent = t.regle;

  // Panneau de stratégie classique
  const panneau = document.createElement('div');
  panneau.className = 'rounded-xl border border-ligne p-4';
  const titreC = document.createElement('p');
  titreC.className = 'mb-2 font-bold text-white';
  titreC.textContent = t.classique;
  panneau.append(titreC);
  const attendu = document.createElement('p');
  attendu.className = 'mt-2 text-doux';

  for (const joueur of ['alice', 'bob'] as const) {
    for (const q of ['A', 'B'] as Q[]) {
      const ligne = document.createElement('div');
      ligne.className = 'mt-2 flex flex-wrap items-center gap-2';
      const etiquette = document.createElement('span');
      etiquette.className = 'min-w-[11ch]';
      etiquette.textContent = `${joueur === 'alice' ? t.alice : t.bob} · ${t.siQuestion(q)}`;
      const groupe = document.createElement('div');
      groupe.setAttribute('role', 'radiogroup');
      groupe.setAttribute('aria-label', etiquette.textContent);
      groupe.className = 'flex gap-2';
      const boutons = [0, 1].map((v) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.textContent = String(v);
        b.className = 'h-10 w-12 rounded-lg border font-bold';
        b.addEventListener('click', () => {
          strat[joueur][q] = v;
          majBoutons();
          nC = gC = 0;
          majTextes();
          dessiner();
        });
        return b;
      });
      const majBoutons = () =>
        boutons.forEach((b, v) => {
          const actif = strat[joueur][q] === v;
          b.setAttribute('aria-checked', String(actif));
          b.className = `h-10 w-12 rounded-lg border font-bold ${actif ? 'border-transparent bg-etoile text-nuit' : 'border-ligne text-texte hover:border-doux'}`;
        });
      majBoutons();
      groupe.append(...boutons);
      ligne.append(etiquette, groupe);
      panneau.append(ligne);
    }
  }
  panneau.append(attendu);

  const panneauQ = document.createElement('div');
  panneauQ.className = 'mt-3 rounded-xl border border-ligne p-4';
  const titreQ = document.createElement('p');
  titreQ.className = 'mb-1 font-bold text-white';
  titreQ.textContent = t.quantique;
  const explQ = document.createElement('p');
  explQ.className = 'text-doux';
  explQ.textContent = t.quantiqueExplication;
  panneauQ.append(titreQ, explQ);

  const b1 = bouton(t.un, true);
  const b100 = bouton(t.cent);
  const bZ = bouton(t.effacer);
  const scores = document.createElement('p');
  scores.className = 'mt-3 tabular-nums text-texte';
  const annonce = zoneAnnonce();

  racine.append(regle, panneau, panneauQ);
  const { ctx, dim } = creerCanvas(racine, 0.32, () => dessiner());
  racine.append(rangee(b1, b100, bZ), scores, annonce);
  ctx.canvas.classList.add('mt-4');

  const gagne = (x: Q, y: Q, a: number, b: number) => (a ^ b) === (x === 'B' && y === 'B' ? 1 : 0);
  const tauxClassique = () => {
    let g = 0;
    for (const x of ['A', 'B'] as Q[]) for (const y of ['A', 'B'] as Q[]) if (gagne(x, y, strat.alice[x], strat.bob[y])) g++;
    return g / 4;
  };

  function manche() {
    const x: Q = Math.random() < 0.5 ? 'A' : 'B';
    const y: Q = Math.random() < 0.5 ? 'A' : 'B';
    const ra = strat.alice[x], rb = strat.bob[y];
    const gc = gagne(x, y, ra, rb);
    nC++;
    if (gc) gC++;
    const aQ = Math.random() < 0.5 ? 1 : 0;
    const identiques = Math.random() < Math.cos((ANGLES_ALICE[x] - ANGLES_BOB[y]) * DEG) ** 2;
    const bQ = identiques ? aQ : 1 - aQ;
    const gq = gagne(x, y, aQ, bQ);
    nQ++;
    if (gq) gQ++;
    return { x, y, ra, rb, gc, aQ, bQ, gq };
  }

  b1.addEventListener('click', () => {
    const m = manche();
    annonce.textContent = t.manche(m.x, m.y, m.ra, m.rb, m.gc, m.aQ, m.bQ, m.gq);
    majTextes();
    dessiner();
  });
  b100.addEventListener('click', () => {
    for (let i = 0; i < 100; i++) manche();
    annonce.textContent = '';
    majTextes();
    dessiner();
  });
  bZ.addEventListener('click', () => {
    nC = gC = nQ = gQ = 0;
    annonce.textContent = '';
    majTextes();
    dessiner();
  });

  function majTextes() {
    attendu.textContent = t.attendu(t.pourcent(tauxClassique()));
    scores.textContent = nC
      ? `${t.classique} : ${t.score(gC, nC, t.pourcent(gC / nC))} · ${t.quantique} : ${t.score(gQ, nQ, t.pourcent(gQ / nQ))}`.replaceAll(' :', lang === 'fr' ? ' :' : ':')
      : '';
  }

  function dessiner() {
    const { l, h } = dim;
    if (!l) return;
    ctx.fillStyle = couleurs.fond;
    ctx.fillRect(0, 0, l, h);
    const g = 16, d = l - 16;
    const X = (p: number) => g + p * (d - g);
    const barres = [
      { y: h * 0.22, p: nC ? gC / nC : 0, c: couleurs.doux, nom: t.classique },
      { y: h * 0.58, p: nQ ? gQ / nQ : 0, c: couleur, nom: t.quantique },
    ];
    ctx.font = '13px "Atkinson Hyperlegible", sans-serif';
    for (const b of barres) {
      ctx.fillStyle = '#1c2230';
      ctx.fillRect(X(0), b.y, X(1) - X(0), h * 0.2);
      ctx.fillStyle = b.c;
      ctx.fillRect(X(0), b.y, X(b.p) - X(0), h * 0.2);
      ctx.fillStyle = couleurs.texte;
      ctx.textAlign = 'left';
      ctx.fillText(b.nom, X(0) + 6, b.y - 5);
    }
    // Lignes de référence : 75 % et 85,4 %.
    const refs = [
      { p: 0.75, txt: t.limite, c: '#ff8f66' },
      { p: Math.cos(22.5 * DEG) ** 2, txt: t.quantiqueMax, c: couleurs.etoile },
    ];
    refs.forEach((r, i) => {
      ctx.strokeStyle = r.c;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(X(r.p), h * 0.12);
      ctx.lineTo(X(r.p), h * 0.86);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = r.c;
      ctx.textAlign = 'right';
      ctx.fillText(r.txt, X(r.p) - 4, i === 0 ? h * 0.1 : h * 0.97);
    });
  }

  majTextes();
  dessiner();
}
