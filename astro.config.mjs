// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// SITE_URL is the confirmed production origin. Without it the build is a
// preview build: noindex, no canonical URLs and no sitemap.
const site = process.env.SITE_URL || undefined;

// GFM task-list checkboxes are read-only; give each one the item's text as its accessible name.
/** @param {any} node */
const textOf = (node) => node.type === 'text' ? node.value : (node.children || []).map(textOf).join('');
function taskListLabels() {
  /** @param {any} tree */
  return (tree) => {
    /** @param {any} node */
    const walk = (node) => {
      if (node.tagName === 'li' && node.children) {
        const box = node.children.find((/** @type {any} */ c) => c.tagName === 'input' && c.properties?.type === 'checkbox');
        if (box) box.properties.ariaLabel = textOf(node).trim();
      }
      (node.children || []).forEach(walk);
    };
    walk(tree);
  };
}

export default defineConfig({
  site,
  trailingSlash: 'never',
  // 'file' emits /contact.html, which Cloudflare Pages serves at /contact without a redirect.
  build: { format: 'file' },
  markdown: { rehypePlugins: [taskListLabels] },
  integrations: site ? [sitemap({ filter: (page) => !page.includes('/404') })] : [],
  // Cast: @tailwindcss/vite and Astro bundle different Vite type versions.
  vite: { plugins: [/** @type {any} */ (tailwindcss())] },
});
