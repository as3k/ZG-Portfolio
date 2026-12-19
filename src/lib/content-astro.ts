/**
 * Astro content-collection helpers. This is the layer Astro pages should use:
 * it reads the `work` and `blog` collections defined in `src/content.config.ts`
 * (frontmatter validated by zod at build time) and returns items in the same
 * `{ slug, meta, content }` shape the old Next lib (`src/lib/content.js`)
 * produced, so components port over unchanged.
 *
 * `src/lib/content.js` stays as the filesystem-based implementation used by
 * scripts and plain-Node tests; prefer these helpers inside Astro pages and
 * endpoints.
 */
import { getCollection } from 'astro:content';
import type { BlogMeta, WorkMeta } from '../content-schemas';
import {
  buildPostList,
  buildWorkList,
  toLibItem,
} from './collection-helpers.js';

export type { BlogMeta, WorkMeta };

/** Old-shape item: `{ slug, meta, content }`. */
type LibItem<M extends object = Record<string, unknown>> = {
  slug: string;
  meta: M;
  content: string;
};

type WorkLibItem = LibItem<WorkMeta>;
type BlogLibItem = LibItem<BlogMeta>;

async function loadWork(): Promise<WorkLibItem[]> {
  const entries = await getCollection('work');
  return entries.map((entry) => toLibItem(entry) as WorkLibItem);
}

async function loadBlog(): Promise<BlogLibItem[]> {
  const entries = await getCollection('blog');
  return entries.map((entry) => toLibItem(entry) as BlogLibItem);
}

/**
 * Get all work items sorted by order (excludes drafts by default, archived always)
 * @param {{ includeDrafts?: boolean }} options
 */
export async function getAllWork({ includeDrafts = false } = {}): Promise<WorkLibItem[]> {
  return buildWorkList(await loadWork(), { includeDrafts });
}

/** Get featured work items (public, sorted). */
export async function getFeaturedWork(): Promise<WorkLibItem[]> {
  return (await getAllWork()).filter((item) => item.meta.featured === true);
}

/**
 * Get all blog posts sorted by date, newest first (excludes drafts by default)
 * @param {{ includeDrafts?: boolean }} options
 */
export async function getAllPosts({ includeDrafts = false } = {}): Promise<BlogLibItem[]> {
  return buildPostList(await loadBlog(), { includeDrafts });
}

/** Get a single work item by slug, regardless of draft/archived status. */
export async function getWorkBySlug(slug: string): Promise<WorkLibItem | null> {
  const items = await loadWork();
  return items.find((item) => item.slug === slug) ?? null;
}

/**
 * Get a public work item by slug (null for drafts and archived work).
 */
export async function getPublicWorkBySlug(slug: string): Promise<WorkLibItem | null> {
  const work = await getWorkBySlug(slug);
  return work && !work.meta.draft && work.meta.status !== 'archived' ? work : null;
}

/** Get a single blog post by slug. */
export async function getBlogBySlug(slug: string): Promise<BlogLibItem | null> {
  const items = await loadBlog();
  return items.find((item) => item.slug === slug) ?? null;
}

/** Get all projects for the projects page (public, sorted). */
export async function getProjectsPageProjects(): Promise<WorkLibItem[]> {
  return getAllWork();
}

/** Get projects by category (public, sorted). */
export async function getProjectsByCategory(category: string): Promise<WorkLibItem[]> {
  return (await getAllWork()).filter((item) => item.meta.category === category);
}

/** Get archived projects (not drafts), sorted by order/title. */
export async function getArchivedProjects(): Promise<WorkLibItem[]> {
  const items = await loadWork();
  return items
    .filter((item) => !item.meta.draft && item.meta.status === 'archived')
    .sort(
      (a, b) =>
        (a.meta.order || 0) - (b.meta.order || 0) ||
        String(a.meta.title || '').localeCompare(String(b.meta.title || '')),
    );
}
