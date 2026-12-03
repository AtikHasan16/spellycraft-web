#!/usr/bin/env node
/**
 * Generate sitemap.xml for SpellyCraft
 * Run as part of the build process: npm run build
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INDEXABLE_PAGE_PATHS } from '../src/utils/pageSeo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://www.spellycraft.com';
const OUTPUT_PATH = path.join(__dirname, '..', 'public', 'sitemap.xml');

function generateSitemap() {
  const today = new Date().toISOString().split('T')[0];

  const urlEntries = INDEXABLE_PAGE_PATHS.map((routePath) => {
    const url = new URL(routePath, BASE_URL).toString();
    return `  <url>
    <loc>${url}</loc>
    <lastmod>${today}</lastmod>
  </url>`;
  }).join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;

  fs.writeFileSync(OUTPUT_PATH, sitemap, 'utf8');
  console.log(`✅ Sitemap generated at ${OUTPUT_PATH}`);
  console.log(`📄 Indexed ${INDEXABLE_PAGE_PATHS.length} URLs:`);
  INDEXABLE_PAGE_PATHS.forEach((routePath) => {
    console.log(`   ${new URL(routePath, BASE_URL).toString()}`);
  });
}

generateSitemap();
