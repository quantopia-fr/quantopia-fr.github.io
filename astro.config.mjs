// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Domaine du site : un seul endroit à changer au moment du déploiement (sert au sitemap, aux URL canoniques et au partage).
const SITE = 'https://quantopia.vercel.app';

/** Accessibilité des formules : KaTeX écrit chaque formule deux fois pour les lecteurs d'écran
 *  (MathML + code LaTeX dans <annotation>). On retire le code LaTeX : seul le MathML est lu,
 *  le rendu visuel (katex-html, aria-hidden) ne change pas. */
function rehypeSansAnnotationLatex() {
  /** @param {any} n */
  const nettoyer = (n) => {
    if (!n.children) return;
    n.children = n.children.filter((/** @type {any} */ c) => !(c.type === 'element' && c.tagName === 'annotation'));
    n.children.forEach(nettoyer);
  };
  return nettoyer;
}

export default defineConfig({
  site: SITE,
  integrations: [
    mdx(),
    // Pages exclues : redirection racine, 404, recherche (pas de contenu propre).
    sitemap({ filter: (url) => !/\/(404|recherche|search|moderation)\/?$/.test(new URL(url).pathname) && new URL(url).pathname !== '/' }),
  ],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex, rehypeSansAnnotationLatex],
  },
  vite: { plugins: [tailwindcss()] },
});
