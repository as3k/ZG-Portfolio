/**
 * Content collection frontmatter schemas.
 *
 * Split out of `src/content.config.ts` so they can also be imported by plain
 * Node tests (`node --test`) via `astro/zod`, which is a standalone re-export.
 * Keep these in sync with the frontmatter fields the old Next lib
 * (`src/lib/content.js`) and the MDX files actually use.
 */
import { z } from 'astro/zod';

const metricSchema = z.object({
  label: z.string(),
  value: z.string(),
  /** Observed values: number | count | percentage | qualitative | range | rating | revenue | speed */
  type: z.string(),
  /** Display suffix, e.g. "%", "people", " 2026" */
  unit: z.string().optional(),
});

const seoSchema = z.object({
  metaTitle: z.string(),
  metaDescription: z.string(),
  keywords: z.array(z.string()),
});

export const workSchema = z.object({
  title: z.string(),
  slug: z.string(),
  client: z.string(),
  year: z.number(),
  featured: z.boolean(),
  order: z.number(),
  excerpt: z.string(),
  category: z.string(),
  tags: z.array(z.string()),
  heroImage: z.string(),
  images: z.array(z.string()).optional(),
  metrics: z.array(metricSchema),
  colors: z.object({
    primary: z.string(),
    accent: z.string(),
  }),
  technologies: z.array(z.string()),
  roles: z.array(z.string()),
  sectionNav: z
    .array(z.object({ id: z.string(), label: z.string() }))
    .optional(),
  seo: seoSchema,
  draft: z.boolean().optional(),
  /** Observed values: "live" | "in-progress" | "archived" */
  status: z.enum(['live', 'in-progress', 'archived']).optional(),
  /** Observed value: "homepage" (controls homepage placement) */
  visibility: z.string().optional(),
  /** Arbitrary string links: { github, npm, demo, chromeStore, ... } */
  links: z.record(z.string(), z.string()).optional(),
  beforeImage: z.string().optional(),
  location: z.string().optional(),
  workInProgress: z.boolean().optional(),
  lastUpdated: z.string().optional(),
  estimatedCompletion: z.string().optional(),
});

export const blogSchema = z.object({
  title: z.string(),
  slug: z.string(),
  /** ISO date string; the old lib parses it with `new Date(meta.date)`. */
  date: z.string(),
  excerpt: z.string(),
  heroImage: z.string(),
  tags: z.array(z.string()),
  readingTime: z.string(),
  links: z
    .array(z.object({ label: z.string(), href: z.string() }))
    .optional(),
  /** Posting-autopilot draft stub — invisible until flipped off. */
  draft: z.boolean().optional(),
});

export type WorkMeta = z.infer<typeof workSchema>;
export type BlogMeta = z.infer<typeof blogSchema>;
