import { appendFile } from "node:fs/promises";
import YAML from "yaml";
import { readChartSpec, renderChartSpec } from "./lib/chart-renderer.mjs";

const specPath = process.argv[2];
if (!specPath) {
  console.error("Usage: node scripts/render-chart.mjs <chart-spec.json|yaml> [--manifest]");
  process.exit(1);
}

const spec = await readChartSpec(specPath);
const result = await renderChartSpec(spec);
if (process.argv.includes("--manifest")) {
  await appendFile("assets/manifest.yaml", `\n  - ${YAML.stringify(result.asset).split("\n").filter(Boolean).join("\n    ")}\n`, "utf8");
}
console.log(`Wrote ${result.svgPath}`);
console.log(`Wrote ${result.pngPath}`);
