# Data Visualization for PPT

Use native PowerPoint charts when editability matters most. Use generated SVG/PNG charts when visual quality or complex composition matters more.

## Chart Spec Flow

1. Write a chart spec in JSON or YAML.
2. Run `node scripts/render-chart.mjs <chart-spec>`.
3. Register the generated PNG/SVG in `assets/manifest.yaml` if the chart will be used in a deck.
4. In QA, mark generated chart images as non-native visuals.

## Defaults

- Use ECharts for polished chart assets.
- Use Observable Plot for future analytical chart grammar and small multiples.
- Keep axis labels readable at slide distance.
- Avoid decorative 3D charts.
- Pair every chart with a takeaway title.
