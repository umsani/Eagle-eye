import test from "node:test";
import assert from "node:assert/strict";
import { parseSubmission } from "../src/lib/submission-input";
import { buildDraft, categorySlugFor } from "../src/lib/draft-from-submission";

const ok = { name: "Aisha", email: "Aisha@Example.com", type: "Article", title: "Why local news matters", content: "x".repeat(40), consent: "yes" };

test("valid article submission is normalised", () => {
  const r = parseSubmission(ok);
  assert.ok("value" in r);
  if ("value" in r) { assert.equal(r.value.contributor_email, "aisha@example.com"); assert.equal(r.value.source_url, null); }
});
test("news and video contributions require a source link", () => {
  assert.match((parseSubmission({ ...ok, type: "News summary" }) as { error: string }).error, /original source/);
  assert.match((parseSubmission({ ...ok, type: "Video link" }) as { error: string }).error, /original source/);
  assert.ok("value" in parseSubmission({ ...ok, type: "News summary", source_url: "https://example.com/report" }));
});
test("source link must be http(s)", () => {
  assert.ok("error" in parseSubmission({ ...ok, source_url: "javascript:alert(1)" }));
  assert.ok("error" in parseSubmission({ ...ok, source_url: "not a url" }));
});
test("honeypot field marks the request as spam without an error", () => {
  assert.deepEqual(parseSubmission({ ...ok, website: "http://spam.example" }), { spam: true });
});
test("rejects missing consent, bad email, short content, link stuffing, unknown type", () => {
  assert.ok("error" in parseSubmission({ ...ok, consent: "" }));
  assert.ok("error" in parseSubmission({ ...ok, email: "nope" }));
  assert.ok("error" in parseSubmission({ ...ok, content: "too short" }));
  assert.ok("error" in parseSubmission({ ...ok, content: "http://a.com ".repeat(8) + "x".repeat(30) }));
  assert.ok("error" in parseSubmission({ ...ok, type: "Advert" }));
});
test("draft keeps attribution and source, and starts as a draft", () => {
  const d = buildDraft({ title: "Why local news matters", content: "First para.\n\nSecond para here.", contributor_name: "Aisha", submission_type: "Opinion", source_url: "https://example.com/a" }, "cat-1", "Opinions");
  assert.equal(d.status, "draft");
  assert.equal(d.slug, "why-local-news-matters");
  assert.ok(d.body.some(p => p.startsWith("Original source: https://example.com/a")));
  assert.ok(d.body.at(-1)!.includes("Contributed by Aisha"));
  assert.equal(categorySlugFor("Opinion"), "opinions");
  assert.equal(categorySlugFor("Correction or tip"), "world-news");
});
