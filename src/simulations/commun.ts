/** Outils partagés par toutes les simulations (canvas net, boutons, hasard, accessibilité). */

export const couleurs = {
  fond: '#070b18',
  ligne: '#2a3242',
  texte: '#ebe7df',
  doux: '#b4b9c4',
  etoile: '#cfe0ff',
  chaud: '#ffd9a0',
};

export const mouvementReduit = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function accent(el: HTMLElement): string {
  return getComputedStyle(el).getPropertyValue('--accent').trim() || '#9fc3ff';
}

/** Canvas qui suit la largeur de son conteneur et reste net sur les écrans haute densité. */
export function creerCanvas(parent: HTMLElement, ratio: number, surRedim: () => void) {
  const canvas = document.createElement('canvas');
  canvas.className = 'block w-full rounded-xl bg-nuit';
  canvas.setAttribute('aria-hidden', 'true');
  parent.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;
  const dim = { l: 0, h: 0 };
  const ajuster = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dim.l = canvas.clientWidth;
    dim.h = Math.round(dim.l * ratio);
    canvas.style.height = `${dim.h}px`;
    canvas.width = dim.l * dpr;
    canvas.height = dim.h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    surRedim();
  };
  // On ne réagit qu'aux changements de largeur, au prochain rafraîchissement : modifier la hauteur
  // du canvas observé dans le rappel provoquait l'avertissement « ResizeObserver loop ».
  let largeurPrecedente = -1;
  let attente = 0;
  const ro = new ResizeObserver(() => {
    if (canvas.clientWidth === largeurPrecedente) return;
    largeurPrecedente = canvas.clientWidth;
    cancelAnimationFrame(attente);
    attente = requestAnimationFrame(ajuster);
  });
  ro.observe(canvas);
  return { canvas, ctx, dim, detruire: () => ro.disconnect() };
}

export function bouton(texte: string, principal = false): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = texte;
  b.className = principal
    ? 'rounded-lg bg-etoile px-4 py-2 font-bold text-nuit hover:bg-white disabled:opacity-50'
    : 'rounded-lg border border-ligne px-4 py-2 text-texte hover:border-doux disabled:opacity-50';
  return b;
}

export function interrupteur(texte: string): { label: HTMLLabelElement; input: HTMLInputElement } {
  const label = document.createElement('label');
  label.className = 'flex cursor-pointer items-center gap-2 rounded-lg border border-ligne px-4 py-2 hover:border-doux';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.className = 'h-5 w-5 accent-[var(--accent)]';
  label.append(input, document.createTextNode(texte));
  return { label, input };
}

export function curseur(texte: string, min: number, max: number, pas: number, valeur: number) {
  const label = document.createElement('label');
  label.className = 'flex flex-wrap items-center gap-3';
  const span = document.createElement('span');
  span.textContent = texte;
  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(pas);
  input.value = String(valeur);
  input.className = 'w-48 accent-[var(--accent)]';
  const sortie = document.createElement('output');
  sortie.className = 'min-w-[4ch] font-bold tabular-nums';
  label.append(span, input, sortie);
  return { label, input, sortie };
}

export function rangee(...enfants: HTMLElement[]): HTMLDivElement {
  const d = document.createElement('div');
  d.className = 'mt-4 flex flex-wrap items-center gap-3';
  d.append(...enfants);
  return d;
}

/** Zone lue par les lecteurs d'écran pour annoncer les résultats. */
export function zoneAnnonce(): HTMLParagraphElement {
  const p = document.createElement('p');
  p.className = 'mt-3 min-h-[1.5em] text-doux';
  p.setAttribute('aria-live', 'polite');
  return p;
}

/** Tirage selon une densité de probabilité quelconque sur [a, b] (méthode du rejet). */
export function tirerSelon(densite: (x: number) => number, a: number, b: number, max: number): number {
  for (let i = 0; i < 100000; i++) {
    const x = a + Math.random() * (b - a);
    if (Math.random() * max <= densite(x)) return x;
  }
  return (a + b) / 2;
}

/** Maximum approximatif d'une fonction sur [a, b]. */
export function maximum(f: (x: number) => number, a: number, b: number, n = 2000): number {
  let m = 0;
  for (let i = 0; i <= n; i++) m = Math.max(m, f(a + ((b - a) * i) / n));
  return m;
}

export const pourcent = (x: number, lang: 'fr' | 'en') =>
  lang === 'fr' ? `${Math.round(x * 100)} %` : `${Math.round(x * 100)}%`;
