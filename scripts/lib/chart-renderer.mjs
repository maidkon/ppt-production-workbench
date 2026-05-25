import { mkdir, writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import * as echarts from "echarts";
import sharp from "sharp";
import YAML from "yaml";
import { z } from "zod";

const ChartSpecSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string().min(1),
  width: z.number().int().positive().default(1280),
  height: z.number().int().positive().default(720),
  theme: z.object({
    background: z.string().default("#FFFFFF"),
    ink: z.string().default("#101828"),
    accent: z.string().default("#2F6BFF"),
    palette: z.array(z.string()).min(1).default(["#2F6BFF", "#00A676", "#FFB000", "#EF476F"]),
  }).default({}),
  chart: z.object({
    type: z.enum(["bar", "line", "area"]),
    xLabel: z.string().default(""),
    yLabel: z.string().default(""),
    data: z.array(z.object({
      label: z.string(),
      value: z.number(),
    })).min(1),
  }),
  tags: z.array(z.string()).default([]),
});

export async function readChartSpec(path) {
  const source = await readFile(path, "utf8");
  return ChartSpecSchema.parse(path.endsWith(".json") ? JSON.parse(source) : YAML.parse(source));
}

export async function renderChartSpec(inputSpec, options = {}) {
  const spec = ChartSpecSchema.parse(inputSpec);
  const outputDir = options.outputDir ?? join("dist", "charts", spec.id);
  await mkdir(outputDir, { recursive: true });

  const chart = echarts.init(null, null, {
    renderer: "svg",
    ssr: true,
    width: spec.width,
    height: spec.height,
  });
  chart.setOption(toEchartsOption(spec));
  const svg = chart.renderToSVGString();
  chart.dispose();

  const svgPath = normalizePath(join(outputDir, `${spec.id}.svg`));
  const pngPath = normalizePath(join(outputDir, `${spec.id}.png`));
  await writeFile(svgPath, svg, "utf8");
  await sharp(Buffer.from(svg)).png().toFile(pngPath);

  return {
    svgPath,
    pngPath,
    asset: {
      id: `chart-${spec.id}`,
      type: "chart",
      path: pngPath,
      source: "Local chart spec",
      license: "Project internal",
      usage: spec.description,
      tags: [...new Set(["chart", "echarts", ...spec.tags])],
    },
  };
}

function toEchartsOption(spec) {
  const isLine = spec.chart.type === "line" || spec.chart.type === "area";
  const series = {
    type: isLine ? "line" : "bar",
    data: spec.chart.data.map((item) => item.value),
    smooth: isLine,
    symbolSize: 9,
    lineStyle: { width: 4 },
    areaStyle: spec.chart.type === "area" ? { opacity: 0.14 } : undefined,
    itemStyle: { borderRadius: spec.chart.type === "bar" ? [8, 8, 0, 0] : 0 },
  };

  return {
    backgroundColor: spec.theme.background,
    color: spec.theme.palette,
    title: {
      text: spec.title,
      left: 48,
      top: 34,
      textStyle: {
        color: spec.theme.ink,
        fontSize: 30,
        fontWeight: 700,
        fontFamily: "Microsoft YaHei",
      },
    },
    grid: { left: 82, right: 58, top: 130, bottom: 78 },
    xAxis: {
      type: "category",
      name: spec.chart.xLabel,
      data: spec.chart.data.map((item) => item.label),
      axisLabel: { color: "#475467", fontSize: 16, interval: 0 },
      axisLine: { lineStyle: { color: "#D0D5DD" } },
      axisTick: { show: false },
    },
    yAxis: {
      type: "value",
      name: spec.chart.yLabel,
      axisLabel: { color: "#667085", fontSize: 14 },
      splitLine: { lineStyle: { color: "#EAECF0" } },
    },
    series: [series],
  };
}

function normalizePath(path) {
  return path.replaceAll("\\", "/");
}
