import { intakeTemplate } from "./lib/template-intake.mjs";

const pptxPath = process.argv[2];
if (!pptxPath) {
  console.error("Usage: node scripts/intake-template.mjs <reference.pptx> [output-dir]");
  process.exit(1);
}

const output = await intakeTemplate(pptxPath, { outputDir: process.argv[3] });
console.log(`Wrote ${output.brandKitPath}`);
console.log(`Wrote ${output.inventoryPath}`);
