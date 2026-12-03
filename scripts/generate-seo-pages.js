#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPageSeo, SEO_PAGE_PATHS } from '../src/utils/pageSeo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_PATH = path.join(__dirname, '..', 'dist');
const INDEX_PATH = path.join(DIST_PATH, 'index.html');

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceMetaContent(html, attribute, key, content) {
  const selector = new RegExp(
    `<meta\\b(?=[^>]*\\b${attribute}="${key}")[^>]*>`,
    'i',
  );
  let found = false;
  const updated = html.replace(selector, (tag) => {
    found = true;
    return tag.replace(
      /\bcontent="[^"]*"/i,
      `content="${escapeHtml(content)}"`,
    );
  });

  assert(found, `Missing meta tag: ${attribute}="${key}"`);
  return updated;
}

function replaceCanonical(html, canonical) {
  const selector = /<link\b(?=[^>]*\brel="canonical")[^>]*>/i;
  let found = false;
  const updated = html.replace(selector, (tag) => {
    found = true;
    return tag.replace(
      /\bhref="[^"]*"/i,
      `href="${escapeHtml(canonical)}"`,
    );
  });

  assert(found, 'Missing canonical link');
  return updated;
}

function renderSeoHtml(template, seo) {
  let html = template.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(seo.title)}</title>`,
  );

  html = replaceMetaContent(html, 'name', 'title', seo.title);
  html = replaceMetaContent(html, 'name', 'description', seo.description);
  html = replaceMetaContent(html, 'name', 'robots', seo.robots);
  html = replaceMetaContent(html, 'property', 'og:url', seo.canonical);
  html = replaceMetaContent(html, 'property', 'og:title', seo.title);
  html = replaceMetaContent(html, 'property', 'og:description', seo.description);
  html = replaceMetaContent(html, 'name', 'twitter:url', seo.canonical);
  html = replaceMetaContent(html, 'name', 'twitter:title', seo.title);
  html = replaceMetaContent(html, 'name', 'twitter:description', seo.description);

  return replaceCanonical(html, seo.canonical);
}

function generateSeoPages() {
  const template = fs.readFileSync(INDEX_PATH, 'utf8');

  for (const routePath of SEO_PAGE_PATHS) {
    const seo = getPageSeo(routePath);
    const routeDirectory = path.join(DIST_PATH, routePath.replace(/^\/|\/$/g, ''));
    const outputPath = routePath === '/'
      ? INDEX_PATH
      : path.join(routeDirectory, 'index.html');
    const html = renderSeoHtml(template, seo);

    fs.mkdirSync(routeDirectory, { recursive: true });
    fs.writeFileSync(outputPath, html, 'utf8');

    assert.ok(html.includes(`<title>${escapeHtml(seo.title)}</title>`));
    assert.ok(html.includes(`href="${escapeHtml(seo.canonical)}"`));
    assert.ok(html.includes(`name="robots" content="${escapeHtml(seo.robots)}"`));
  }

  console.log(`Generated route-specific SEO metadata for ${SEO_PAGE_PATHS.length} routes.`);
}

generateSeoPages();
