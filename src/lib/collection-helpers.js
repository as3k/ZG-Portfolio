/**
 * Pure, dependency-free helpers shared by the Astro collection layer
 * (`content-astro.ts`). They operate on the old Next lib item shape:
 * `{ slug, meta, content }` so page code ports over unchanged.
 *
 * Kept free of `astro:*` imports so `node --test` can exercise them directly.
 */

/** Map an Astro content-layer entry to the old `{ slug, meta, content }` shape. */
export function toLibItem(entry) {
  const data = entry?.data ?? {};
  return {
    slug: data.slug ?? entry?.id,
    meta: data,
    content: entry?.body ?? '',
  };
}

/**
 * Whether a work item may be published as a public case study.
 * Drafts and archived work can be read by build-time tooling, but must not
 * receive public detail pages. Mirrors `content.js#isPublicWork`.
 */
export function isPublicMeta(meta) {
  return !meta.draft && meta.status !== 'archived';
}

/** Order asc, then title asc. Mirrors `content.js#getAllWork` sorting. */
export function compareWorkOrder(a, b) {
  return (
    (a.meta.order || 0) - (b.meta.order || 0) ||
    String(a.meta.title || '').localeCompare(String(b.meta.title || ''))
  );
}

/** Date desc (newest first). Mirrors `content.js#getAllPosts` sorting. */
export function comparePostDateDesc(a, b) {
  const dateA = new Date(a.meta.date || 0);
  const dateB = new Date(b.meta.date || 0);
  return dateB - dateA;
}

/**
 * Work listing pipeline: drop drafts (unless included), drop archived,
 * sort by order/title. Mirrors `content.js#getAllWork` exactly — archived
 * items stay excluded even when `includeDrafts` is true.
 */
export function buildWorkList(items, { includeDrafts = false } = {}) {
  return items
    .filter((item) => includeDrafts || isPublicMeta(item.meta))
    .filter((item) => item.meta.status !== 'archived')
    .sort(compareWorkOrder);
}

/** Blog listing pipeline: drop drafts (unless included), sort date desc. */
export function buildPostList(items, { includeDrafts = false } = {}) {
  return items
    .filter((item) => includeDrafts || !item.meta.draft)
    .sort(comparePostDateDesc);
}
