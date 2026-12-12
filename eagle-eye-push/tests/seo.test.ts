import test from "node:test";
import assert from "node:assert/strict";
import { buildRss, cleanSearchQuery, escapeXml, jsonLdString } from "../src/lib/seo";

test("RSS escapes markup so article text cannot break the feed", () => {
  const xml = buildRss([{ slug: "a-b", title: "Tom & Jerry <script>", excerpt: 'He said "hi"', category: "World News", author: "A", publishedAt: "2026-12-01T10:00:00Z" }], "https://x.test");
  assert.ok(xml.includes("Tom &amp; Jerry &lt;script&gt;"));
  assert.ok(!xml.includes("<script>"));
  assert.ok(xml.includes("https://x.test/article/a-b"));
  assert.ok(xml.includes("Tue, 01 Dec 2026 10:00:00 GMT"));
});
test("JSON-LD cannot close its script tag", () => {
  assert.ok(!jsonLdString({ headline: "</script><script>alert(1)</script>" }).includes("</script>"));
});
test("search text is cleaned and capped", () => {
  assert.equal(cleanSearchQuery("  hello \n\t  world  "), "hello world");
  assert.equal(cleanSearchQuery("x".repeat(300)).length, 100);
  assert.equal(cleanSearchQuery(undefined), "");
});
test("control characters are stripped from XML", () => { assert.equal(escapeXml("a\u0001b"), "ab"); });
