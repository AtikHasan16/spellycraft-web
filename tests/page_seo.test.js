import assert from "node:assert/strict";
import test from "node:test";
import {
  getPageSeo,
  INDEXABLE_PAGE_PATHS,
  SEO_PAGE_PATHS,
} from "../src/utils/pageSeo.js";

test("provides branded titles and descriptions for public pages", () => {
  const seo = getPageSeo("/");

  assert.equal(
    seo.title,
    "English Spelling, Vocabulary & Reading Practice | SpellyCraft",
  );
  assert.match(seo.description, /spelling.*academic vocabulary.*reading fluency.*grammar/i);
  assert.doesNotMatch(seo.title, /IELTS/i);
  assert.equal(seo.robots, "index, follow");
  assert.equal(seo.canonical, "https://www.spellycraft.com/");
});

test("sitemap routes are indexable and route metadata is generated for private pages", () => {
  assert.ok(INDEXABLE_PAGE_PATHS.includes("/contact"));
  assert.ok(!INDEXABLE_PAGE_PATHS.includes("/login"));
  assert.ok(!INDEXABLE_PAGE_PATHS.some((path) => path.startsWith("/workspace")));
  assert.ok(SEO_PAGE_PATHS.includes("/login"));
  assert.ok(SEO_PAGE_PATHS.includes("/workspace/grammar/lesson/parallelism"));
  assert.ok(INDEXABLE_PAGE_PATHS.includes("/ielts/reading-mock"));
  assert.ok(INDEXABLE_PAGE_PATHS.includes("/det/question-type-practice"));
  assert.equal(getPageSeo("/ielts/listening-mock").robots, "index, follow");
  assert.equal(getPageSeo("/ielts-workspace/listening-mock").robots, "noindex, nofollow");
  assert.equal(getPageSeo("/det/speaking-practice").robots, "index, follow");
  assert.equal(getPageSeo("/det-workspace/speaking-practice").robots, "noindex, nofollow");
});

test("page titles keep one brand suffix when page copy already includes the brand", () => {
  assert.equal(
    getPageSeo("/about").title,
    "About SpellyCraft | English Orthography, Pronunciation & Reading Studio",
  );
  assert.equal(getPageSeo("/pricing").title, "Free Pricing | SpellyCraft");
});

test("marks private workspace and password reset pages as non-indexable", () => {
  for (const path of [
    "/workspace/grammar",
    "/workspace/upload-monitor",
    "/reset-password",
    "/login",
    "/register",
  ]) {
    assert.equal(getPageSeo(path).robots, "noindex, nofollow");
  }
});

test("indexes the public resource directory but keeps member resources private", () => {
  const publicResources = getPageSeo("/resources");
  assert.equal(publicResources.robots, "index, follow");
  assert.equal(
    publicResources.canonical,
    "https://www.spellycraft.com/resources",
  );
  assert.match(publicResources.description, /phonetic.*spelling.*reading/i);
  assert.doesNotMatch(publicResources.title, /IELTS/i);
  assert.equal(
    getPageSeo("/workspace/resources").robots,
    "noindex, nofollow",
  );
});

test("keeps the community and developer tools private", () => {
  const community = getPageSeo("/workspace/community");
  assert.equal(community.robots, "noindex, nofollow");
  assert.match(community.title, /Community & Development/);
  assert.match(getPageSeo("/contribute").robots, /noindex/);
  assert.equal(getPageSeo("/workspace/developer").robots, "noindex, nofollow");
  assert.equal(getPageSeo("/workspace/developer/application").robots, "noindex, nofollow");
});

test("resolves grammar lesson metadata and noindexes unknown paths", () => {
  const lesson = getPageSeo("/workspace/grammar/lesson/parallelism");
  assert.match(lesson.title, /Parallelism & Correlative Conjunctions Lesson/);
  assert.equal(lesson.robots, "noindex, nofollow");

  const unknown = getPageSeo("/not-a-page");
  assert.match(unknown.title, /Page Not Found/);
  assert.equal(unknown.robots, "noindex, nofollow");
});
