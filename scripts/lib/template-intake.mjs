import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import JSZip from "jszip";
import { XMLParser } from "fast-xml-parser";
import YAML from "yaml";

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" });

export async function intakeTemplate(pptxPath, options = {}) {
  const outputDir = options.outputDir ?? join("dist", "template-intake");
  await mkdir(outputDir, { recursive: true });
  const zip = await JSZip.loadAsync(await readFile(pptxPath));
  const slideFiles = Object.keys(zip.files).filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name)).sort(sortSlideFiles);
  const summary = { slideCount: slideFiles.length, titles: [], colors: [], fonts: [], layouts: [] };
  const colorCounts = new Map();
  const fontCounts = new Map();
  const layoutRows = [];

  for (const [index, slideFile] of slideFiles.entries()) {
    const xml = await zip.file(slideFile).async("string");
    const parsed = parser.parse(xml);
    const shapeTree = parsed?.["p:sld"]?.["p:cSld"]?.["p:spTree"];
    const texts = collectValues(shapeTree, "a:t").filter((text) => typeof text === "string" && text.trim());
    const fonts = collectObjects(shapeTree, "a:latin").map((node) => node.typeface).filter(Boolean);
    const eaFonts = collectObjects(shapeTree, "a:ea").map((node) => node.typeface).filter(Boolean);
    const colors = [
      ...collectObjects(shapeTree, "a:srgbClr").map((node) => node.val),
      ...collectObjects(shapeTree, "a:solidFill").flatMap((node) => collectObjects(node, "a:srgbClr").map((child) => child.val)),
    ].filter(Boolean);
    const shapeCount = collectObjects(shapeTree, "p:sp").length;
    const pictureCount = collectObjects(shapeTree, "p:pic").length;
    const title = chooseTitle(texts, index);

    summary.titles.push(title);
    fonts.concat(eaFonts).forEach((font) => increment(fontCounts, font));
    colors.forEach((color) => increment(colorCounts, color.toUpperCase()));
    const layoutType = inferLayoutType({ textCount: texts.length, shapeCount, pictureCount });
    summary.layouts.push(layoutType);
    layoutRows.push({ index: index + 1, title, textCount: texts.length, shapeCount, pictureCount, layoutType });
  }

  summary.colors = topKeys(colorCounts, 10);
  summary.fonts = topKeys(fontCounts, 10);
  const brandKitPath = normalizePath(join(outputDir, "brand-kit.yaml"));
  const inventoryPath = normalizePath(join(outputDir, "layout-inventory.md"));
  await writeFile(brandKitPath, YAML.stringify({
    source: pptxPath,
    slideCount: summary.slideCount,
    palette: summary.colors,
    fonts: summary.fonts,
    usage: "Reference only; verify brand authorization before reuse.",
  }), "utf8");
  await writeFile(inventoryPath, renderInventory(summary, layoutRows), "utf8");
  return { brandKitPath, inventoryPath, summary };
}

function renderInventory(summary, rows) {
  return [
    "# Layout Inventory",
    "",
    `Slides: ${summary.slideCount}`,
    `Palette: ${summary.colors.join(", ") || "not detected"}`,
    `Fonts: ${summary.fonts.join(", ") || "not detected"}`,
    "",
    "| # | Title | Text | Shapes | Pictures | Layout |",
    "|---|---|---:|---:|---:|---|",
    ...rows.map((row) => `| ${row.index} | ${escapePipe(row.title)} | ${row.textCount} | ${row.shapeCount} | ${row.pictureCount} | ${row.layoutType} |`),
    "",
  ].join("\n");
}

function collectValues(node, key) {
  if (!node || typeof node !== "object") return [];
  const values = [];
  if (Object.prototype.hasOwnProperty.call(node, key)) {
    const value = node[key];
    values.push(...(Array.isArray(value) ? value : [value]));
  }
  for (const child of Object.values(node)) {
    if (Array.isArray(child)) values.push(...child.flatMap((item) => collectValues(item, key)));
    else if (child && typeof child === "object") values.push(...collectValues(child, key));
  }
  return values;
}

function collectObjects(node, key) {
  return collectValues(node, key).filter((value) => value && typeof value === "object");
}

function inferLayoutType({ textCount, shapeCount, pictureCount }) {
  if (pictureCount > 0 && textCount <= 3) return "image-led";
  if (textCount >= 8) return "text-dense";
  if (shapeCount >= 10) return "diagram";
  if (textCount <= 3) return "divider-or-cover";
  return "content";
}

function chooseTitle(texts, index) {
  const candidates = texts
    .map((text) => String(text).replace(/\s+/g, " ").trim())
    .filter((text) => text.length >= 4)
    .filter((text) => !/^\d+$/.test(text))
    .filter((text) => !text.startsWith("证据:"));
  candidates.sort((a, b) => scoreTitle(b) - scoreTitle(a));
  return candidates[0] ?? texts[0] ?? `Slide ${index + 1}`;
}

function scoreTitle(text) {
  let score = Math.min(text.length, 30);
  if (/[，；:：%倍增降提优转]/.test(text)) score += 14;
  if (/[0-9]/.test(text)) score += 6;
  if (text.length > 34) score -= (text.length - 34) * 3;
  if (/[。.!！?？]$/.test(text)) score -= 14;
  if (/^(目标受众|演示时长|生产模式|行动 \d+)$/.test(text)) score -= 40;
  return score;
}

function increment(map, key) {
  map.set(key, (map.get(key) ?? 0) + 1);
}

function topKeys(map, limit) {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([key]) => key);
}

function sortSlideFiles(a, b) {
  return Number(a.match(/slide(\d+)\.xml$/)?.[1] ?? 0) - Number(b.match(/slide(\d+)\.xml$/)?.[1] ?? 0);
}

function escapePipe(text) {
  return String(text).replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
}

function normalizePath(path) {
  return path.replaceAll("\\", "/");
}
