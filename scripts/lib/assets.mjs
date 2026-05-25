import YAML from "yaml";
import { z } from "zod";

export const AssetManifestSchema = z.object({
  version: z.number().int().positive(),
  policy: z.object({
    defaultUsage: z.string().min(1),
    attributionRequired: z.boolean(),
  }),
  assets: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    type: z.enum(["font", "icon", "photo", "illustration", "template", "chart", "brand"]),
    path: z.string().min(1),
    source: z.string().min(1),
    license: z.string().min(1),
    usage: z.string().min(1),
    tags: z.array(z.string().min(1)).min(1),
  })).min(1),
});

export function parseAssetManifest(source) {
  return AssetManifestSchema.parse(YAML.parse(source));
}

export function validateAssetManifest(manifest) {
  const messages = [];
  const ids = new Set();
  for (const asset of manifest.assets) {
    if (ids.has(asset.id)) messages.push(`Duplicate asset id: ${asset.id}.`);
    ids.add(asset.id);
    if (asset.source.toLowerCase() === "unknown") {
      messages.push(`Asset ${asset.id} must not use an unknown source.`);
    }
    if (!asset.license || asset.license.toLowerCase() === "unknown") {
      messages.push(`Asset ${asset.id} must record a license.`);
    }
    if (asset.tags.length < 1) {
      messages.push(`Asset ${asset.id} needs searchable tags.`);
    }
  }
  return { ok: messages.length === 0, messages };
}
