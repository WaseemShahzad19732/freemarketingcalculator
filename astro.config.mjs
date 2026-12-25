import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import pageLastmod from './src/data/page-lastmod.json' with { type: 'json' };

export default defineConfig({
  site: 'https://freemarketingcalculator.com',
  integrations: [sitemap({
    // Per-page dates from git (see scripts/update-lastmod.mjs), not the build time.
    serialize(item) {
      const lastmod = pageLastmod[new URL(item.url).pathname];
      if (lastmod) item.lastmod = lastmod;
      return item;
    },
    changefreq: 'weekly',
    priority: 0.8,
    customPages: [],
  })],
  compressHTML: true,
  build: {
    inlineStylesheets: 'always',
  },
});
