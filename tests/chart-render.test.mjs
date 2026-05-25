import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { renderChartSpec } from "../scripts/lib/chart-renderer.mjs";

test("chart renderer creates svg and png assets with manifest metadata", async () => {
  const spec = JSON.parse(await readFile("examples/consulting-strategy/chart-spec.json", "utf8"));
  const result = await renderChartSpec(spec, { outputDir: "tmp/chart-render" });

  await access(result.svgPath);
  await access(result.pngPath);
  assert.equal(result.asset.type, "chart");
  assert.match(result.asset.path, /tmp\/chart-render\/.+\.png/);
  assert.equal(result.asset.source, "Local chart spec");
  assert.ok(result.asset.tags.includes("echarts"));
});
