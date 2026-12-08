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

const NAV_SITELINK_ANCHORS = [
  ['/', 'Home'],
  ['/dictionary', 'English IPA Dictionary'],
  ['/ielts', 'IELTS Mock Tests'],
  ['/ielts/reading-mock', 'IELTS Reading Mocks'],
  ['/ielts/listening-mock', 'IELTS Listening Mocks'],
  ['/ielts/writing-mock', 'IELTS Writing Mocks'],
  ['/ielts/speaking-mock', 'IELTS Speaking Mocks'],
  ['/det', 'Duolingo English Test (DET) Mocks'],
  ['/det/question-type-practice', '13 DET Question Types'],
  ['/resources', 'Free Study Resources'],
  ['/pricing', 'Free Learning Access'],
  ['/about', 'About SpellyCraft'],
];

function buildFallbackBody(seo) {
  if (seo.robots !== 'index, follow') return '';
  const heading = seo.title.replace(/\s*\|\s*SpellyCraft$/i, '');
  const links = NAV_SITELINK_ANCHORS
    .map(([href, label]) => `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`)
    .join(' · ');
  return `<main data-seo-fallback="true" style="max-width:68rem;margin:0 auto;padding:2rem 1rem;font-family:system-ui,sans-serif"><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(seo.description)}</p><nav aria-label="Primary sections">${links}</nav></main>`;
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
  html = replaceCanonical(html, seo.canonical);

  const fallback = buildFallbackBody(seo);
  return fallback
    ? html.replace('<div id="root"></div>', `<div id="root">${fallback}</div>`)
    : html;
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
    if (seo.robots === 'index, follow') {
      assert.ok(html.includes('data-seo-fallback="true"'));
      assert.ok(html.includes('<h1>'));
    }
  }

  console.log(`Generated route-specific SEO metadata for ${SEO_PAGE_PATHS.length} routes.`);
}

generateSeoPages();
