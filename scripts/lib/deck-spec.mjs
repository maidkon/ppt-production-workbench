import YAML from "yaml";
import { z } from "zod";

const textArray = z.array(z.string().min(1)).default([]);

export const DeckSpecSchema = z.object({
  meta: z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(2),
    audience: z.string().min(2),
    goal: z.string().min(4),
    durationMinutes: z.number().int().positive(),
    language: z.string().default("zh-CN"),
    authoringMode: z.string().default("editable-pptx"),
    brandKit: z.string().min(1),
  }),
  narrative: z.object({
    situation: z.string().min(2),
    complication: z.string().min(2),
    question: z.string().min(2),
    answer: z.string().min(2),
    thesis: z.string().min(2),
  }),
  design: z.object({
    palette: z.array(z.string()).min(4),
    fonts: z.object({
      title: z.string().min(1),
      body: z.string().min(1),
      mono: z.string().min(1).optional(),
    }),
    motif: z.string().min(2),
  }),
  slides: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    section: z.string().min(1),
    type: z.enum(["cover", "section", "agenda", "insight", "comparison", "matrix", "timeline", "chart", "closing"]),
    title: z.string().min(2),
    takeaway: z.string().min(8),
    body: textArray,
    evidence: z.array(z.string().min(2)).min(1),
    visual: z.object({
      kind: z.string().min(2),
      instruction: z.string().min(2),
      data: z.array(z.object({
        label: z.string(),
        value: z.union([z.string(), z.number()]),
      })).optional(),
    }),
    notes: z.string().min(1),
    sourceRefs: textArray,
  })).min(1),
});

export function parseDeckSpec(source) {
  const parsed = YAML.parse(source);
  return DeckSpecSchema.parse(parsed);
}

export function validateOutlineQuality(deck) {
  const messages = [];
  const seenIds = new Set();

  if (deck.slides.length < 8 || deck.slides.length > 12) {
    messages.push(`Example decks should use 8-12 slides; found ${deck.slides.length}.`);
  }

  for (const [index, slide] of deck.slides.entries()) {
    if (seenIds.has(slide.id)) messages.push(`Duplicate slide id: ${slide.id}.`);
    seenIds.add(slide.id);

    if (!looksLikeActionTitle(slide.title, slide.takeaway)) {
      messages.push(`Slide ${index + 1} title should read as an action title: ${slide.title}`);
    }

    if (slide.body.length > 5) {
      messages.push(`Slide ${index + 1} is overloaded with ${slide.body.length} body bullets.`);
    }

    if (slide.evidence.length < 1) {
      messages.push(`Slide ${index + 1} needs at least one evidence item.`);
    }

    if (slide.notes.length < 12) {
      messages.push(`Slide ${index + 1} needs useful speaker notes.`);
    }
  }

  const sectionNames = new Set(deck.slides.map((slide) => slide.section));
  if (sectionNames.size < 3) messages.push("Deck should have at least 3 narrative sections.");

  return { ok: messages.length === 0, messages };
}

function looksLikeActionTitle(title, takeaway) {
  if (title.length >= 12 && /[，。；:：、0-9%倍增降提优转]/.test(title)) return true;
  return takeaway.includes(title) || takeaway.length >= 16;
}
