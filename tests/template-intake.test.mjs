import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { buildDeck } from "../scripts/lib/pptx-builder.mjs";
import { parseDeckSpec } from "../scripts/lib/deck-spec.mjs";
import { intakeTemplate } from "../scripts/lib/template-intake.mjs";

test("template intake extracts titles, fonts and palette from a reference pptx", async () => {
  const deck = parseDeckSpec(await readFile("examples/consulting-strategy/deck.yaml", "utf8"));
  const built = await buildDeck(deck, { outputDir: "tmp/template-fixture" });
  const result = await intakeTemplate(built.pptxPath, { outputDir: "tmp/template-intake" });

  await access(result.brandKitPath);
  await access(result.inventoryPath);
  assert.equal(result.summary.slideCount, deck.slides.length);
  assert.ok(result.summary.titles.includes(deck.slides[0].title));
  assert.ok(result.summary.colors.length >= 4);
  assert.ok(result.summary.fonts.some((font) => /Microsoft YaHei/i.test(font)));
});
