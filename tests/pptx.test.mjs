import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { buildDeck } from "../scripts/lib/pptx-builder.mjs";
import { parseDeckSpec } from "../scripts/lib/deck-spec.mjs";
import { inspectPptx } from "../scripts/lib/pptx-inspector.mjs";

test("builder creates an editable pptx with one slide per outline item", async () => {
  const deck = parseDeckSpec(await readFile("examples/consulting-strategy/deck.yaml", "utf8"));
  const output = await buildDeck(deck, { outputDir: "tmp/test-pptx" });
  await access(output.pptxPath);

  const inspection = await inspectPptx(output.pptxPath);
  assert.equal(inspection.slideCount, deck.slides.length);
  assert.equal(inspection.hasRasterOnlySlides, false);
  assert.equal(inspection.warnings.length, 0, inspection.warnings.join("\n"));
});
