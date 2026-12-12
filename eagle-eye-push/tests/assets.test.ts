import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// A malformed SVG shows as a broken image in browsers, so every bundled SVG must be well-formed.
test("bundled SVG images are well-formed", () => {
  const dir = join(process.cwd(), "public", "images");
  for (const file of readdirSync(dir).filter(f => f.endsWith(".svg"))) {
    const text = readFileSync(join(dir, file), "utf8");
    assert.ok(text.trimStart().startsWith("<svg"), `${file} must start with <svg`);
    assert.ok(!/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i.test(text), `${file} has an unescaped &`);
    const opens = (text.match(/<(?!\/|!|\?)[a-zA-Z]/g) ?? []).length;
    const closes = (text.match(/<\/[a-zA-Z]+>|\/>/g) ?? []).length;
    assert.equal(opens, closes, `${file} has unbalanced tags`);
  }
});
