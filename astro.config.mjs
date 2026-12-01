// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// SITE_URL is the confirmed production origin. Without it the build is a
// preview build: noindex, no canonical URLs and no sitemap.
const site = process.env.SITE_URL || undefined;

export default defineConfig({
  site,
  trailingSlash: 'never',
  build: { format: 'directory' },
  integrations: site ? [sitemap({ filter: (page) => !page.includes('/404') })] : [],
  // Cast: @tailwindcss/vite and Astro bundle different Vite type versions.
  vite: { plugins: [/** @type {any} */ (tailwindcss())] },
});
