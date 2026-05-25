---
name: ppt-production
description: Use when generating, editing, QAing, previewing, or packaging high-quality editable PowerPoint PPTX decks from a YAML outline or brief.
---

# PPT Production

Use after `ppt-outline-writer` has produced a validated outline.

## Production Flow

1. Validate the YAML deck spec with `npm test` or the library parser.
2. Build the editable PPTX with `npm run build:example` or `node scripts/build-pptx.mjs <deck.yaml>`.
3. Run QA with `node scripts/qa-pptx.mjs <deck.yaml> <deck.pptx>`.
4. Export previews with `node scripts/render-preview.mjs <deck.pptx>`; it tries Gotenberg, then LibreOffice, then records a fallback status.
5. Check the QA report before telling the user the deck is ready.

## Design Rules

- Keep text, shapes, cards, timelines, matrices, and basic charts native to PowerPoint.
- Use images only for subject matter, cover backgrounds, or generated illustrations that improve communication.
- Use a stable palette and motif from the deck spec.
- Add an evidence rail to analytical slides.
- Prefer chart, comparison, matrix, timeline, and insight layouts over bullet-only pages.

## Deliverables

Each completed deck should include:

- `dist/<deck-id>/<deck-id>.pptx`
- `dist/<deck-id>/authoring.js`
- source `deck.yaml`
- `dist/<deck-id>/qa-report.md`
- `dist/<deck-id>/preview/` when export succeeds

## Failure Handling

- If official/global `slides` skill is unavailable, use the local `pptxgenjs` builder.
- If Gotenberg and LibreOffice conversion fail, record the issue and ask for manual PDF export only when previews are required.
- If a source image or icon has unclear licensing, do not use it; register it in `assets/manifest.yaml` first.

## References

- Rendering fallback: `references/rendering.md`
