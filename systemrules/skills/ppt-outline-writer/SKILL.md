---
name: ppt-outline-writer
description: Use when creating or improving PowerPoint outlines, storylines, slide titles, SCQA, pyramid structure, evidence matrices, speaker notes, or slide-by-slide specs before generating a PPT deck.
---

# PPT Outline Writer

Use this skill before making slides. The output is a decision-grade outline, not a decorative deck.

## Workflow

1. Read the user's brief and available source material.
2. Define audience, desired decision, resistance, time limit, and success criteria.
3. Write SCQA: situation, complication, question, answer.
4. Write one thesis sentence and 3-4 supporting claims.
5. Create a slide-by-slide story with action titles.
6. Add evidence to every slide: metric, source, example, quote, observation, or assumption.
7. Assign a visual job to every slide: compare, quantify, sequence, prioritize, map, explain, or close.
8. Write concise speaker notes with transitions and caveats.
9. Validate the outline before production. Use `references/rubrics.md` for deck-type scoring.

## Quality Rules

- Every slide has one takeaway.
- Titles should be conclusions, not labels. Prefer "渠道效率正在拉开利润差距" over "渠道分析".
- If all titles are read in order, the story must still make sense.
- Do not invent hard facts. Mark assumptions explicitly.
- Keep body points short; if a slide needs more than five points, split it.
- Use `templates/deck-spec.schema.yaml` for YAML shape and `methods/outline-method.md` for story structure.
- Use `references/rubrics.md` when checking consulting, fundraising, launch, training, or research decks.

## Output

For production, write a deck spec with:

- `meta`
- `narrative`
- `design`
- `slides[]`

Each slide needs `id`, `section`, `type`, `title`, `takeaway`, `body`, `evidence`, `visual`, `notes`, and `sourceRefs`.
