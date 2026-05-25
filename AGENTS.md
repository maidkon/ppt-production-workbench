# PPT Production Workbench Agent Instructions

本项目用于制作高质量、可编辑的 PowerPoint 演示文稿。工作默认用中文简洁汇报。

## 默认流程

1. 先读取 `systemrules/skills/ppt-outline-writer/SKILL.md`，把资料整理成 brief、故事线、章节结构和逐页 action title。
2. 再读取 `systemrules/skills/ppt-production/SKILL.md`，生成可编辑 `.pptx`、authoring 脚本、预览和 QA 报告。
3. 每个外部素材必须登记在 `assets/manifest.yaml`。
4. 修改脚本后运行 `npm test`；生成样例后运行 `npm run build:example`、`npm run qa:example`，可用时再运行 `npm run preview:example`。
5. 需要吸收旧 PPT 模板时，读取 `systemrules/skills/ppt-template-intake/SKILL.md`。

## PPT 质量底线

- 每页只讲一个核心观点。
- 标题优先写结论，而不是话题标签。
- 文本、图表、形状优先保持 PowerPoint 原生可编辑。
- 默认不要堆 bullet；优先用对比、流程、矩阵、时间线、数据卡片和图表。
- 如果依赖 LibreOffice、Poppler、Canva、Figma 或图片生成工具失败，要在 QA 报告中写明可替代路径。
