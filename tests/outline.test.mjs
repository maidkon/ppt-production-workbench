import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseDeckSpec, validateOutlineQuality } from "../scripts/lib/deck-spec.mjs";

test("example deck has a decision-grade outline with action titles and evidence", async () => {
  const source = await readFile("examples/consulting-strategy/deck.yaml", "utf8");
  const deck = parseDeckSpec(source);
  const report = validateOutlineQuality(deck);

  assert.equal(report.ok, true, report.messages.join("\n"));
  assert.equal(deck.slides.length, 9);
  assert.equal(deck.slides.every((slide) => slide.takeaway.length >= 12), true);
  assert.equal(deck.slides.every((slide) => slide.evidence.length >= 1), true);
});
