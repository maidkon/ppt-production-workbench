import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, parse } from "node:path";
import { spawnSync } from "node:child_process";

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: node scripts/render-preview.mjs <deck.pptx|deck.pdf>");
  process.exit(1);
}

const outDir = join(dirname(inputPath), "preview");
await mkdir(outDir, { recursive: true });

const sourcePdf = inputPath.toLowerCase().endsWith(".pdf")
  ? inputPath
  : await convertWithGotenberg(inputPath, outDir) ?? await convertWithLibreOffice(inputPath, outDir);

if (!sourcePdf) {
  await writeStatus("Preview export skipped because neither Gotenberg nor LibreOffice/soffice converted the PPTX to PDF.", [
    "Start Gotenberg with Docker, or install LibreOffice, or export the PPTX to PDF manually and rerun this script with the PDF path.",
  ]);
  console.error("Preview skipped: no PPTX-to-PDF converter available.");
  process.exit(2);
}

const pdftoppm = findCommand(["pdftoppm"], ["Microsoft/WinGet/Packages", "poppler", "pdftoppm.exe"]);
if (!pdftoppm) {
  await writeStatus("Preview export skipped because Poppler/pdftoppm is not available.", [
    "Install Poppler or add pdftoppm to PATH, then rerun this script.",
  ]);
  console.error("Preview skipped: pdftoppm unavailable.");
  process.exit(2);
}

const prefix = join(outDir, parse(sourcePdf).name);
const raster = spawnSync(pdftoppm, ["-png", "-r", "144", sourcePdf, prefix], { encoding: "utf8" });
if (raster.status !== 0) {
  await writeStatus("PDF rasterization failed.", [raster.stderr || raster.stdout || "No tool output."]);
  console.error(raster.stderr || raster.stdout);
  process.exit(raster.status ?? 1);
}

console.log(`Wrote preview PNGs to ${outDir}`);

async function convertWithGotenberg(filePath, outDir) {
  const endpoint = process.env.GOTENBERG_URL ?? "http://localhost:3000/forms/libreoffice/convert";
  const curl = findCommand(["curl"]);
  if (!curl) return null;
  const outputPdf = join(outDir, `${parse(filePath).name}.pdf`);
  const result = spawnSync(curl, ["-sS", "--fail", "-X", "POST", "-F", `files=@${filePath}`, "-o", outputPdf, endpoint], { encoding: "utf8" });
  return result.status === 0 ? outputPdf : null;
}

async function convertWithLibreOffice(filePath, outDir) {
  const soffice = findCommand(["soffice", "libreoffice"], ["LibreOffice", "program", "soffice.exe"]);
  if (!soffice) return null;
  const result = spawnSync(soffice, ["--headless", "--convert-to", "pdf", "--outdir", outDir, filePath], { encoding: "utf8" });
  if (result.status !== 0) return null;
  return join(outDir, `${parse(filePath).name}.pdf`);
}

async function writeStatus(message, details = []) {
  await writeFile(join(outDir, "preview-status.md"), ["# Preview Status", "", message, "", ...details, ""].join("\n"), "utf8");
}

function findCommand(names, fallbackSegments = []) {
  for (const name of names) {
    const result = spawnSync(name, ["--version"], { encoding: "utf8" });
    if (result.status === 0) return name;
  }
  if (process.platform === "win32" && fallbackSegments.length > 0) {
    const found = findWindowsExecutable(fallbackSegments);
    if (found) return found;
  }
  return null;
}

function findWindowsExecutable(segments) {
  const roots = [process.env.LOCALAPPDATA, process.env.ProgramFiles, process.env["ProgramFiles(x86)"]].filter(Boolean);
  for (const root of roots) {
    const result = spawnSync("powershell", [
      "-NoProfile",
      "-Command",
      [
        `$root = ${JSON.stringify(root)}`,
        `$items = Get-ChildItem -LiteralPath $root -Recurse -Filter ${JSON.stringify(segments.at(-1))} -ErrorAction SilentlyContinue`,
        `$match = $items | Where-Object { ${segments.slice(0, -1).map((segment) => `$_.FullName -like '*${segment.replaceAll("'", "''")}*'`).join(" -and ")} } | Select-Object -First 1 -ExpandProperty FullName`,
        "if ($match) { Write-Output $match }",
      ].join("; "),
    ], { encoding: "utf8" });
    const candidate = result.stdout.trim();
    if (result.status === 0 && candidate) return candidate;
  }
  return null;
}
