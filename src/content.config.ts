import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { blogSchema, workSchema } from './content-schemas';

/**
 * Content collections. Schemas live in `src/content-schemas.ts` so plain Node
 * tests can validate the same frontmatter files with `astro/zod`.
 */
const work = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/work' }),
  schema: workSchema,
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/blog' }),
  schema: blogSchema,
});

export const collections = { work, blog };
