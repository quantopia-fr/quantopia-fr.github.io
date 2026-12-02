// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Domaine du site : un seul endroit à changer au moment du déploiement (sert au sitemap, aux URL canoniques et au partage).
const SITE = 'https://ferrettitufanojason-cpu.github.io';

export default defineConfig({
  site: SITE,
  integrations: [
    mdx(),
    // Pages exclues : redirection racine, 404, recherche (pas de contenu propre).
    sitemap({ filter: (url) => !/\/(404|recherche|search)\/?$/.test(new URL(url).pathname) && new URL(url).pathname !== '/' }),
  ],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
  vite: { plugins: [tailwindcss()] },
});
