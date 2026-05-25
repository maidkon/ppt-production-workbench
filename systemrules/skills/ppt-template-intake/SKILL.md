---
name: ppt-template-intake
description: Use when absorbing an existing PPTX, brand deck, or presentation template into this project by extracting slide titles, text density, colors, fonts, layout patterns, and reusable brand guidance.
---

# PPT Template Intake

Use this skill before reusing a user's old deck or brand template.

## Workflow

1. Confirm the PPTX is authorized for reuse.
2. Run `node scripts/intake-template.mjs <reference.pptx> <output-dir>`.
3. Read `brand-kit.yaml` for colors, fonts, slide count, and reuse caveats.
4. Read `layout-inventory.md` to identify cover, divider, content, diagram, and text-heavy patterns.
5. Convert useful patterns into project templates or deck-specific design guidance.

## Rules

- Do not copy brand assets unless the user owns or authorizes them.
- Treat extracted palettes and fonts as references, not automatic usage rights.
- Prefer reusing structure and rhythm before copying decorative details.
- If intake misses a title, inspect the slide XML or open the deck manually.

## Output

Template intake should leave:

- `brand-kit.yaml`
- `layout-inventory.md`
- any follow-up notes in the deck brief or method file
