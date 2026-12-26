// Writes src/data/page-lastmod.json: the date each page file last changed in git.
// Run `npm run lastmod` before a release, from a full (not shallow) clone, and commit the result.
// The sitemap reads this file, so a page's <lastmod> changes only when that page changes.
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const pagesDir = 'src/pages';
const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository']).toString().trim();
if (shallow === 'true') {
  console.error('Shallow clone: git dates would be wrong. Run `git fetch --unshallow` first.');
  process.exit(1);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : full.endsWith('.astro') ? [full] : [];
  });
}

const out = {};
for (const file of walk(pagesDir).sort()) {
  let route = relative(pagesDir, file).split(sep).join('/').replace(/\.astro$/, '');
  if (route === '404') continue;
  route = route === 'index' ? '/' : route.endsWith('/index') ? `/${route.slice(0, -5)}` : `/${route}/`;
  const date = execFileSync('git', ['log', '-1', '--format=%cI', '--', file]).toString().trim();
  if (date) out[route] = new Date(date).toISOString();
}
writeFileSync('src/data/page-lastmod.json', JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote ${Object.keys(out).length} page dates to src/data/page-lastmod.json`);
