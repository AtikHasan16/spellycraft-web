import assert from "node:assert/strict";
import test from "node:test";
import { GIT_RELEASE_SNAPSHOT, PRODUCT_ROADMAP } from "../src/data/releaseChangelogData.js";
import { getPageSeo } from "../src/utils/pageSeo.js";

test("release changelog snapshot and roadmap entries have required metadata", () => {
  assert.ok(GIT_RELEASE_SNAPSHOT.length >= 3);
  for (const rel of GIT_RELEASE_SNAPSHOT) {
    assert.ok(rel.version && rel.date && rel.title);
    assert.ok(Array.isArray(rel.highlights) && rel.highlights.length >= 2);
    assert.ok(Array.isArray(rel.commits) && rel.commits.length >= 2);
  }
  assert.ok(PRODUCT_ROADMAP.inProgress.length >= 2);
  assert.ok(PRODUCT_ROADMAP.upNext.length >= 2);
});

test("public /dictionary route carries indexable SEO metadata", () => {
  const seo = getPageSeo("/dictionary");
  assert.equal(seo.robots, "index, follow");
  assert.match(seo.title, /Dictionary.*SpellyCraft/);
  assert.match(seo.description, /IPA.*pronunciation/i);
});
