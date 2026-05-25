import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import pptxgen from "pptxgenjs";

const LAYOUT = {
  width: 13.333,
  height: 7.5,
  marginX: 0.62,
  top: 0.46,
};

const CHART_COLORS = ["2F6BFF", "00A676", "FFB000", "EF476F", "6C63FF"];

export async function buildDeck(deck, options = {}) {
  const outputDir = options.outputDir ?? join("dist", deck.meta.id);
  await mkdir(outputDir, { recursive: true });
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "Codex PPT Production Workbench";
  pptx.company = "Local Codex Workbench";
  pptx.subject = deck.meta.goal;
  pptx.title = deck.meta.title;
  pptx.lang = deck.meta.language;
  pptx.theme = {
    headFontFace: deck.design.fonts.title,
    bodyFontFace: deck.design.fonts.body,
    lang: deck.meta.language,
  };
  pptx.defineLayout({ name: "LAYOUT_WIDE", width: LAYOUT.width, height: LAYOUT.height });

  const theme = normalizeTheme(deck.design);
  for (const [index, slideSpec] of deck.slides.entries()) {
    addSlide(pptx, deck, slideSpec, index, theme);
  }

  const pptxPath = join(outputDir, `${deck.meta.id}.pptx`);
  await pptx.writeFile({ fileName: pptxPath });
  return { pptxPath, slideCount: deck.slides.length };
}

function addSlide(pptx, deck, slideSpec, index, theme) {
  const slide = pptx.addSlide();
  slide.background = { color: index === 0 ? theme.ink : theme.paper };
  slide.addNotes(slideSpec.notes);

  if (slideSpec.type === "cover") return addCover(slide, deck, slideSpec, theme);
  if (slideSpec.type === "section") return addSection(slide, slideSpec, theme);
  if (slideSpec.type === "closing") return addClosing(slide, deck, slideSpec, theme);

  addChrome(slide, deck, slideSpec, index, theme);
  switch (slideSpec.type) {
    case "agenda":
      return addAgenda(slide, deck, slideSpec, theme);
    case "comparison":
      return addComparison(slide, slideSpec, theme);
    case "matrix":
      return addMatrix(slide, slideSpec, theme);
    case "timeline":
      return addTimeline(slide, slideSpec, theme);
    case "chart":
      return addChartSlide(slide, slideSpec, theme);
    default:
      return addInsight(slide, slideSpec, theme);
  }
}

function addCover(slide, deck, spec, theme) {
  slide.addShape("rect", { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: theme.ink }, line: { transparency: 100 } });
  slide.addShape("rect", { x: 0.6, y: 0.5, w: 0.1, h: 6.4, fill: { color: theme.accent }, line: { transparency: 100 } });
  slide.addText(spec.title, {
    x: 0.95,
    y: 1.2,
    w: 8.8,
    h: 1.5,
    fontFace: deck.design.fonts.title,
    fontSize: 34,
    bold: true,
    color: "FFFFFF",
    breakLine: false,
    fit: "shrink",
    margin: 0,
  });
  slide.addText(deck.meta.title, {
    x: 0.95,
    y: 0.72,
    w: 7.8,
    h: 0.3,
    fontFace: deck.design.fonts.body,
    fontSize: 10,
    color: "AAB7D8",
    margin: 0,
    fit: "shrink",
  });
  slide.addText(spec.takeaway, {
    x: 0.95,
    y: 2.85,
    w: 7.8,
    h: 0.8,
    fontFace: deck.design.fonts.body,
    fontSize: 15,
    color: "EAF0FF",
    fit: "shrink",
    margin: 0,
  });
  addMetricCard(slide, "目标受众", deck.meta.audience, 9.0, 1.25, theme, true);
  addMetricCard(slide, "演示时长", `${deck.meta.durationMinutes} 分钟`, 9.0, 2.65, theme, true);
  addMetricCard(slide, "生产模式", "大纲优先 / 可编辑 PPTX", 9.0, 4.05, theme, true);
  slide.addText(deck.narrative.thesis, {
    x: 0.95,
    y: 6.35,
    w: 10.8,
    h: 0.35,
    fontSize: 9,
    color: "AAB7D8",
    margin: 0,
    fit: "shrink",
  });
}

function addSection(slide, spec, theme) {
  slide.background = { color: theme.accent };
  slide.addShape("rect", { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: theme.accent }, line: { transparency: 100 } });
  slide.addText(spec.section, { x: 0.85, y: 0.72, w: 3.2, h: 0.35, color: "DCE6FF", fontSize: 10, margin: 0 });
  slide.addText(spec.title, { x: 0.85, y: 2.0, w: 9.8, h: 1.35, color: "FFFFFF", fontSize: 34, bold: true, fit: "shrink", margin: 0 });
  slide.addText(spec.takeaway, { x: 0.85, y: 3.7, w: 7.4, h: 0.6, color: "F5F8FF", fontSize: 15, fit: "shrink", margin: 0 });
  slide.addShape("arc", { x: 9.2, y: 1.1, w: 3.8, h: 3.8, line: { color: "FFFFFF", transparency: 55, width: 2 }, adjustPoint: 0.2 });
  slide.addShape("arc", { x: 8.55, y: 2.55, w: 2.7, h: 2.7, line: { color: theme.gold, transparency: 15, width: 4 }, adjustPoint: 0.35 });
}

function addClosing(slide, deck, spec, theme) {
  slide.background = { color: theme.ink };
  slide.addText(spec.title, { x: 0.85, y: 1.0, w: 7.5, h: 1.0, color: "FFFFFF", fontSize: 30, bold: true, margin: 0 });
  slide.addText(spec.takeaway, { x: 0.85, y: 2.2, w: 6.8, h: 0.72, color: "DDE7FF", fontSize: 16, margin: 0, fit: "shrink" });
  spec.body.slice(0, 3).forEach((item, idx) => addMetricCard(slide, `行动 ${idx + 1}`, item, 0.85 + idx * 4.05, 4.25, theme, true));
  slide.addText(deck.meta.title, { x: 0.85, y: 6.72, w: 7.5, h: 0.25, color: "7F8DA8", fontSize: 8, margin: 0 });
}

function addChrome(slide, deck, spec, index, theme) {
  slide.addText(spec.section, { x: LAYOUT.marginX, y: 0.27, w: 2.2, h: 0.2, color: theme.muted, fontSize: 7, margin: 0 });
  slide.addText(pad(index + 1), { x: 12.2, y: 0.27, w: 0.5, h: 0.2, color: theme.muted, fontSize: 7, align: "right", margin: 0 });
  slide.addText(spec.title, { x: LAYOUT.marginX, y: 0.64, w: 10.9, h: 0.54, color: theme.ink, fontSize: 21, bold: true, margin: 0, fit: "shrink" });
  slide.addText(spec.takeaway, { x: LAYOUT.marginX, y: 1.23, w: 9.6, h: 0.35, color: theme.accent, fontSize: 11, bold: true, margin: 0, fit: "shrink" });
  slide.addShape("line", { x: LAYOUT.marginX, y: 1.75, w: 12.1, h: 0, line: { color: theme.line, width: 1 } });
}

function addAgenda(slide, deck, spec, theme) {
  const sections = [...new Set(deck.slides.filter((item) => !["cover", "closing"].includes(item.type)).map((item) => item.section))];
  sections.slice(0, 5).forEach((section, idx) => {
    const y = 2.15 + idx * 0.78;
    slide.addShape("rect", { x: 0.75, y, w: 0.36, h: 0.36, rectRadius: 0.05, fill: { color: idx === 0 ? theme.accent : theme.soft }, line: { transparency: 100 } });
    slide.addText(pad(idx + 1), { x: 0.8, y: y + 0.07, w: 0.26, h: 0.16, color: idx === 0 ? "FFFFFF" : theme.accent, fontSize: 7, bold: true, align: "center", margin: 0 });
    slide.addText(section, { x: 1.32, y: y - 0.03, w: 8.5, h: 0.35, color: theme.ink, fontSize: 15, bold: true, margin: 0 });
  });
  addEvidenceRail(slide, spec, theme);
}

function addInsight(slide, spec, theme) {
  const body = spec.body.slice(0, 3);
  body.forEach((item, idx) => addMetricCard(slide, `洞察 ${idx + 1}`, item, 0.72 + idx * 3.95, 2.28, theme, false));
  addEvidenceRail(slide, spec, theme);
}

function addComparison(slide, spec, theme) {
  const items = spec.body.slice(0, 4);
  const left = items.slice(0, 2);
  const right = items.slice(2, 4);
  addColumnPanel(slide, "现状惯性", left, 0.75, 2.0, theme, "F4F7FB");
  addColumnPanel(slide, "转型打法", right, 6.95, 2.0, theme, "EDF6FF");
  slide.addShape("chevron", { x: 6.25, y: 3.28, w: 0.55, h: 0.55, fill: { color: theme.accent }, line: { transparency: 100 }, rotate: 0 });
  addEvidenceRail(slide, spec, theme);
}

function addMatrix(slide, spec, theme) {
  const labels = spec.body.slice(0, 4);
  const positions = [
    [0.8, 2.12],
    [6.68, 2.12],
    [0.8, 4.1],
    [6.68, 4.1],
  ];
  slide.addShape("line", { x: 6.15, y: 2.0, w: 0, h: 3.5, line: { color: theme.line, width: 1 } });
  slide.addShape("line", { x: 0.8, y: 3.73, w: 10.85, h: 0, line: { color: theme.line, width: 1 } });
  labels.forEach((label, idx) => {
    const [x, y] = positions[idx];
    slide.addText(label, { x, y, w: 4.65, h: 0.55, color: theme.ink, fontSize: 14, bold: true, margin: 0.04, fit: "shrink" });
    slide.addShape("rect", { x, y: y + 0.77, w: 2.2, h: 0.16, fill: { color: idx % 2 ? theme.green : theme.accent }, line: { transparency: 100 } });
  });
  addEvidenceRail(slide, spec, theme);
}

function addTimeline(slide, spec, theme) {
  const items = spec.body.slice(0, 4);
  slide.addShape("line", { x: 1.1, y: 3.55, w: 10.6, h: 0, line: { color: theme.accent, width: 2 } });
  items.forEach((item, idx) => {
    const x = 1.1 + idx * 3.25;
    slide.addShape("ellipse", { x, y: 3.32, w: 0.46, h: 0.46, fill: { color: theme.paper }, line: { color: theme.accent, width: 2 } });
    slide.addText(`阶段 ${idx + 1}`, { x: x - 0.15, y: 2.48, w: 1.1, h: 0.25, color: theme.accent, fontSize: 9, bold: true, margin: 0 });
    slide.addText(item, { x: x - 0.15, y: 4.05, w: 2.2, h: 0.58, color: theme.ink, fontSize: 12, bold: true, margin: 0, fit: "shrink" });
  });
  addEvidenceRail(slide, spec, theme);
}

function addChartSlide(slide, spec, theme) {
  const data = spec.visual.data ?? [];
  if (data.length >= 2) {
    const max = Math.max(...data.map((item) => Number(item.value)));
    data.slice(0, 5).forEach((item, idx) => {
      const value = Number(item.value);
      const barW = Math.max(0.25, (value / max) * 7.2);
      const y = 2.15 + idx * 0.58;
      slide.addText(item.label, { x: 0.82, y, w: 2.35, h: 0.25, color: theme.ink, fontSize: 9, margin: 0, fit: "shrink" });
      slide.addShape("rect", { x: 3.35, y: y + 0.03, w: 7.2, h: 0.22, fill: { color: theme.soft }, line: { transparency: 100 } });
      slide.addShape("rect", { x: 3.35, y: y + 0.03, w: barW, h: 0.22, fill: { color: CHART_COLORS[idx % CHART_COLORS.length] }, line: { transparency: 100 } });
      slide.addText(String(item.value), { x: 10.75, y, w: 0.8, h: 0.25, color: theme.ink, fontSize: 9, bold: true, margin: 0 });
    });
  } else {
    addInsight(slide, spec, theme);
  }
  addEvidenceRail(slide, spec, theme);
}

function addColumnPanel(slide, title, items, x, y, theme, fill) {
  slide.addShape("roundRect", { x, y, w: 5.55, h: 3.35, rectRadius: 0.12, fill: { color: fill }, line: { color: theme.line, width: 1 } });
  slide.addText(title, { x: x + 0.3, y: y + 0.28, w: 4.5, h: 0.3, color: theme.accent, fontSize: 13, bold: true, margin: 0 });
  items.forEach((item, idx) => {
    slide.addShape("ellipse", { x: x + 0.34, y: y + 0.92 + idx * 0.72, w: 0.18, h: 0.18, fill: { color: theme.gold }, line: { transparency: 100 } });
    slide.addText(item, { x: x + 0.65, y: y + 0.82 + idx * 0.72, w: 4.2, h: 0.42, color: theme.ink, fontSize: 11.5, margin: 0, fit: "shrink" });
  });
}

function addMetricCard(slide, label, value, x, y, theme, dark) {
  const fill = dark ? "16213F" : "FFFFFF";
  const labelColor = dark ? "AAB7D8" : theme.muted;
  const valueColor = dark ? "FFFFFF" : theme.ink;
  slide.addShape("roundRect", { x, y, w: 3.45, h: 1.08, rectRadius: 0.08, fill: { color: fill, transparency: dark ? 8 : 0 }, line: { color: dark ? "2E3C64" : theme.line, width: 1 } });
  slide.addText(label, { x: x + 0.22, y: y + 0.18, w: 2.9, h: 0.18, color: labelColor, fontSize: 7, margin: 0 });
  slide.addText(value, { x: x + 0.22, y: y + 0.48, w: 2.95, h: 0.38, color: valueColor, fontSize: 12, bold: true, margin: 0, fit: "shrink" });
}

function addEvidenceRail(slide, spec, theme) {
  slide.addShape("rect", { x: 0.65, y: 6.25, w: 12.0, h: 0.55, fill: { color: theme.soft }, line: { transparency: 100 } });
  const text = `证据: ${spec.evidence.slice(0, 3).join(" / ")}`;
  slide.addText(text, { x: 0.86, y: 6.43, w: 11.45, h: 0.17, color: theme.muted, fontSize: 7.5, margin: 0, fit: "shrink" });
}

function normalizeTheme(design) {
  const [ink, accent, green, gold, paper] = design.palette.map((color) => color.replace("#", ""));
  return {
    ink: ink ?? "101828",
    accent: accent ?? "2F6BFF",
    green: green ?? "00A676",
    gold: gold ?? "FFB000",
    paper: paper ?? "F8FAFC",
    soft: "EEF4FF",
    muted: "667085",
    line: "D0D5DD",
  };
}

function pad(value) {
  return String(value).padStart(2, "0");
}
