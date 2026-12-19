// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { SITE_URL } from './src/config';

export default defineConfig({
  devToolbar: { enabled: false },
  // Static output: pages stay prerendered; /api/* endpoints marked
  // `prerender = false` compile to on-demand Vercel Functions.
  adapter: vercel(),
  site: SITE_URL,
  // Keep the current no-trailing-slash URLs byte-identical. `directory`
  // emits `<path>/index.html`; `never` makes canonicals/sitemap no-slash and
  // the Vercel adapter emits a host 308 for `/about/` -> `/about`.
  trailingSlash: 'never',
  build: { format: 'directory' },
  integrations: [react(), mdx(), sitemap({ lastmod: new Date() })],
  vite: {
    plugins: [tailwindcss()],
  },
});
