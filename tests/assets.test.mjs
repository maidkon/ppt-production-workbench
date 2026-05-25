import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseAssetManifest, validateAssetManifest } from "../scripts/lib/assets.mjs";

test("asset manifest records source, license, usage and tags for every asset", async () => {
  const source = await readFile("assets/manifest.yaml", "utf8");
  const manifest = parseAssetManifest(source);
  const report = validateAssetManifest(manifest);

  assert.equal(report.ok, true, report.messages.join("\n"));
  assert.ok(manifest.assets.length >= 5);
});
