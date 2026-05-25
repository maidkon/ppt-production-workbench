import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { XMLParser } from "fast-xml-parser";

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" });

export async function inspectPptx(pptxPath) {
  const zip = await JSZip.loadAsync(await readFile(pptxPath));
  const slideFiles = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort(sortSlideFiles);
  const warnings = [];
  let rasterOnlySlides = 0;

  for (const slideFile of slideFiles) {
    const xml = await zip.file(slideFile).async("string");
    const parsed = parser.parse(xml);
    const shapeTree = parsed?.["p:sld"]?.["p:cSld"]?.["p:spTree"];
    const textCount = countNodes(shapeTree, "a:t");
    const pictureCount = countNodes(shapeTree, "p:pic");
    const shapeCount = countNodes(shapeTree, "p:sp");
    if (pictureCount > 0 && textCount === 0 && shapeCount <= 1) rasterOnlySlides += 1;
    if (textCount === 0) warnings.push(`${slideFile} has no editable text.`);
  }

  return {
    slideCount: slideFiles.length,
    hasRasterOnlySlides: rasterOnlySlides > 0,
    rasterOnlySlides,
    warnings,
  };
}

function sortSlideFiles(a, b) {
  return slideNumber(a) - slideNumber(b);
}

function slideNumber(name) {
  return Number(name.match(/slide(\d+)\.xml$/)?.[1] ?? 0);
}

function countNodes(node, key) {
  if (!node || typeof node !== "object") return 0;
  let count = Object.prototype.hasOwnProperty.call(node, key) ? countArray(node[key]) : 0;
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) count += value.reduce((sum, item) => sum + countNodes(item, key), 0);
    else if (value && typeof value === "object") count += countNodes(value, key);
  }
  return count;
}

function countArray(value) {
  return Array.isArray(value) ? value.length : 1;
}
