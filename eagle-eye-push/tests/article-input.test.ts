import test from "node:test";
import assert from "node:assert/strict";
import { parseArticleInput, slugify } from "../src/lib/article-input";

const CAT = "11111111-1111-4111-8111-111111111111";
const lookup = (id: string) => (id === CAT ? "World News" : undefined);
const good = { title: "A Valid Headline", excerpt: "A summary long enough.", body: "One.\n\nTwo.", category_id: CAT };

test("slugify makes safe web addresses", () => {
  assert.equal(slugify("  Héllo, World! 2026 "), "hello-world-2026");
  assert.equal(slugify("../../etc/passwd"), "etc-passwd");
});
test("accepts a valid article and derives slug, paragraphs and reading time", () => {
  const r = parseArticleInput(good, lookup);
  assert.ok("value" in r);
  if ("value" in r) { assert.equal(r.value.slug, "a-valid-headline"); assert.deepEqual(r.value.body, ["One.", "Two."]); assert.equal(r.value.reading_minutes, 1); assert.equal(r.value.category, "World News"); }
});
test("rejects short headline, missing text, unknown category, bad date", () => {
  assert.ok("error" in parseArticleInput({ ...good, title: "ab" }, lookup));
  assert.ok("error" in parseArticleInput({ ...good, body: "   " }, lookup));
  assert.ok("error" in parseArticleInput({ ...good, category_id: "22222222-2222-4222-8222-222222222222" }, lookup));
  assert.ok("error" in parseArticleInput({ ...good, category_id: "not-a-uuid" }, lookup));
  assert.ok("error" in parseArticleInput({ ...good, published_at: "tomorrow-ish" }, lookup));
});
test("rejects outside image links, allows local images", () => {
  assert.ok("error" in parseArticleInput({ ...good, cover_image_url: "https://evil.example/x.png" }, lookup));
  assert.ok("error" in parseArticleInput({ ...good, cover_image_url: "javascript:alert(1)" }, lookup));
  assert.ok("value" in parseArticleInput({ ...good, cover_image_url: "/images/world.svg" }, lookup));
});
test("HTML in text is kept as plain text, never executed (rendered by React as text)", () => {
  const r = parseArticleInput({ ...good, title: "<script>alert(1)</script> Headline" }, lookup);
  assert.ok("value" in r);
});

import { sniffImage } from "../src/lib/image-sniff";
test("upload type is detected from file contents, not the file name", () => {
  assert.equal(sniffImage(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))?.mime, "image/jpeg");
  assert.equal(sniffImage(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))?.mime, "image/png");
  assert.equal(sniffImage(Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))?.mime, "image/webp");
  assert.equal(sniffImage(new TextEncoder().encode("<svg onload=alert(1)></svg>")), null);
  assert.equal(sniffImage(new TextEncoder().encode("MZ executable renamed .png")), null);
});
