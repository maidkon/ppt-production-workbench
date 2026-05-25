import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseDeckSpec } from "./lib/deck-spec.mjs";
import { buildDeck } from "./lib/pptx-builder.mjs";

const specPath = process.argv[2];
if (!specPath) {
  console.error("Usage: node scripts/build-pptx.mjs <deck.yaml>");
  process.exit(1);
}

const deck = parseDeckSpec(await readFile(specPath, "utf8"));
const output = await buildDeck(deck);
const authoringPath = join(dirname(output.pptxPath), "authoring.js");
await mkdir(dirname(authoringPath), { recursive: true });
await writeFile(authoringPath, authoringTemplate(specPath), "utf8");
console.log(`Wrote ${output.pptxPath}`);

function authoringTemplate(sourcePath) {
  const rel = sourcePath.replaceAll("\\", "/");
  const builderPath = fileURLToPath(new URL("./build-pptx.mjs", import.meta.url)).replaceAll("\\", "/");
  return `// Reproducible authoring entrypoint for this deck.\n// Run from project root: node scripts/build-pptx.mjs ${rel}\nimport { spawnSync } from "node:child_process";\n\nconst result = spawnSync(process.execPath, ["${builderPath}", "${rel}"], { stdio: "inherit" });\nprocess.exit(result.status ?? 1);\n`;
}
