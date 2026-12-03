/**
 * L'« effet observateur » : un détecteur de chemin plus ou moins fiable devant deux fentes.
 *
 * Physique (relation de complémentarité d'Englert, Greenberger et Yasin, 1988-1996) :
 *   D² + V² ≤ 1, avec égalité quand le détecteur et la particule restent dans un état pur.
 *   D = « distinguabilité » des deux chemins grâce au détecteur ; probabilité de deviner la bonne fente = (1 + D) / 2.
 *   V = visibilité des franges : ici V = √(1 − D²).
 * Figure sur l'écran : P(y) ∝ sinc²(βπy) · [1 + V cos(2γy)] / 2 (voir ../franges.ts).
 * Le détecteur est un objet physique qui interagit avec l'électron : aucune conscience n'intervient.
 */
import { accent, creerCanvas, bouton, curseur, rangee, zoneAnnonce, couleurs, mouvementReduit } from '../commun';
import { creerEcran } from '../franges';
import { textes } from './textes';

export function monter(racine: HTMLElement, lang: 'fr' | 'en') {
  const t = textes[lang];
  const couleur = accent(racine);
  const ecran = creerEcran();
  let D = 0;
  const V = () => Math.sqrt(Math.max(0, 1 - D * D));
  let enCours = !mouvementReduit();
  let dernier = 0;
  let flash = { haut: false, t: 0 };

  const { ctx, dim } = creerCanvas(racine, 0.55, () => dessiner(performance.now()));

  const bLancer = bouton(enCours ? t.pause : t.lancer, true);
  bLancer.setAttribute('aria-pressed', String(enCours));
  const bEffacer = bouton(t.effacer);
  const cD = curseur(t.fiabilite, 0, 100, 5, 0);
  cD.sortie.textContent = '0 %';
  const compteur = document.createElement('span');
  compteur.className = 'text-doux tabular-nums';
  const lecture = document.createElement('p');
  lecture.className = 'mt-3 font-bold tabular-nums';
  const annonce = zoneAnnonce();
  racine.append(rangee(bLancer, bEffacer, compteur), rangee(cD.label), lecture, annonce);

  const maj = () => {
    cD.sortie.textContent = lang === 'fr' ? `${Math.round(D * 100)} %` : `${Math.round(D * 100)}%`;
    lecture.textContent = t.lecture(D, V());
    compteur.textContent = t.compteur(ecran.n);
  };
  bLancer.addEventListener('click', () => {
    enCours = !enCours;
    bLancer.textContent = enCours ? t.pause : t.lancer;
    bLancer.setAttribute('aria-pressed', String(enCours));
  });
  bEffacer.addEventListener('click', () => { ecran.effacer(); maj(); });
  cD.input.addEventListener('input', () => {
    D = Number(cD.input.value) / 100;
    ecran.effacer();
    // En pause (ou mouvement réduit), on montre tout de suite le résultat de 1 500 électrons
    if (!enCours) for (let i = 0; i < 1500; i++) ecran.tirer(V());
    maj();
    annonce.textContent = t.annonce(D, V());
  });

  function dessiner(maintenant: number) {
    const { l, h } = dim;
    if (!l) return;
    ctx.clearRect(0, 0, l, h);
    const xSource = l * 0.06, xMur = l * 0.33, xEcran = l * 0.7, largEcran = l * 0.05;
    const yM = h / 2, demiH = h * 0.42, sep = h * 0.12, fente = h * 0.035;
    ctx.font = `${Math.max(11, l * 0.018)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillStyle = couleurs.chaud;
    ctx.beginPath(); ctx.arc(xSource, yM, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = couleurs.doux;
    ctx.fillText(t.source, xSource + 6, yM + 26);
    ctx.fillText(t.ecran, xEcran + largEcran / 2, h - 4);
    // Mur et fentes
    ctx.fillStyle = '#3a4357';
    ctx.fillRect(xMur - 3, 0, 6, yM - sep - fente / 2);
    ctx.fillRect(xMur - 3, yM - sep + fente / 2, 6, 2 * sep - fente);
    ctx.fillRect(xMur - 3, yM + sep + fente / 2, 6, h);
    // Détecteur : plus il est fiable, plus il est visible ; il s'allume sur la fente qu'il « devine »
    if (D > 0) {
      const actif = maintenant - flash.t < 120;
      for (const haut of [true, false]) {
        const yF = yM + (haut ? -sep : sep);
        ctx.globalAlpha = 0.3 + 0.7 * D;
        ctx.strokeStyle = couleur;
        ctx.lineWidth = 2;
        ctx.strokeRect(xMur + 10, yF - 9, 18, 18);
        if (actif && flash.haut === haut) { ctx.fillStyle = couleur; ctx.fillRect(xMur + 10, yF - 9, 18, 18); }
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = couleurs.doux;
      ctx.fillText(t.detecteur, xMur + 19, yM - sep - 18);
    }
    ecran.dessiner(ctx, xEcran, yM - demiH, demiH * 2, largEcran, l - xEcran - largEcran - 14, V(), couleur);
  }

  function boucle(maintenant: number) {
    if (enCours && maintenant - dernier > 30) {
      const n = ecran.n < 300 ? 2 : 6;
      for (let i = 0; i < n; i++) ecran.tirer(V());
      // Le détecteur « devine » une fente : la bonne avec la probabilité (1 + D) / 2 (affichage seulement)
      if (D > 0) flash = { haut: Math.random() < 0.5, t: maintenant };
      dernier = maintenant;
      compteur.textContent = t.compteur(ecran.n);
    }
    dessiner(maintenant);
    requestAnimationFrame(boucle);
  }
  maj();
  annonce.textContent = t.annonce(D, V());
  if (!enCours) for (let i = 0; i < 1500; i++) ecran.tirer(V());
  maj();
  requestAnimationFrame(boucle);
}
