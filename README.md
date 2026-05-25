# PPT Production Workbench

这是一个面向高质量 PowerPoint 生产的本地工作台，默认流程是：

1. 先写大纲和故事线。
2. 再设计视觉系统。
3. 最后生成可编辑 `.pptx` 并运行 QA。

## Quick Start

```powershell
npm install
npm test
npm run build:example
npm run qa:example
npm run preview:example
npm run chart:example
npm run intake:example
```

`preview:example` 优先尝试 Gotenberg，再尝试 LibreOffice，把 PPTX 转成 PDF 后用 Poppler 输出 PNG。若转换器不可用，脚本会在 `dist/<deck>/preview/preview-status.md` 写明原因。

## Project Skills

- `systemrules/skills/ppt-outline-writer/SKILL.md`: 用于 brief、SCQA、金字塔结构、逐页 action title、证据矩阵和讲者备注。
- `systemrules/skills/ppt-production/SKILL.md`: 用于生成、QA 和交付可编辑 PPTX。

## Core Files

- `examples/consulting-strategy/deck.yaml`: 9 页中文咨询汇报样例。
- `scripts/build-pptx.mjs`: 从 YAML 生成 `.pptx`。
- `scripts/qa-pptx.mjs`: 检查大纲质量和 PPTX 是否可编辑。
- `scripts/export-preview.mjs`: 可用时导出预览 PNG。
- `scripts/render-preview.mjs`: Gotenberg/LibreOffice/Poppler 预览渲染入口。
- `scripts/render-chart.mjs`: 从 chart spec 生成 SVG/PNG 图表资产。
- `scripts/intake-template.mjs`: 从参考 PPTX 提取品牌和版式摘要。
- `assets/manifest.yaml`: 素材来源、授权和用途索引。
- `methods/`: PPT 大纲、视觉系统和 deck pattern 方法库。

## Output Contract

每个正式 deck 至少交付：

- 可编辑 `.pptx`
- 可复现 `authoring.js`
- 源 `deck.yaml`
- `qa-report.md`
- 预览图或 `preview-status.md`
