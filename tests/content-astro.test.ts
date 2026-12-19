import { strict as assert } from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import matter from 'gray-matter';
import { blogSchema, workSchema } from '../src/content-schemas.ts';
import {
  buildPostList,
  buildWorkList,
  compareWorkOrder,
  toLibItem,
} from '../src/lib/collection-helpers.js';

test('work + blog frontmatter validates against the collection schemas', () => {
  const workDir = path.resolve('src/content/work');
  const blogDir = path.resolve('src/content/blog');
  const workFiles = fs
    .readdirSync(workDir)
    .filter((f) => f.endsWith('.mdx'));
  const blogFiles = fs
    .readdirSync(blogDir)
    .filter((f) => f.endsWith('.mdx'));

  assert.ok(workFiles.length >= 14, `expected work MDX files, found ${workFiles.length}`);
  assert.ok(blogFiles.length >= 7, `expected blog MDX files, found ${blogFiles.length}`);

  for (const file of workFiles) {
    const { data } = matter(fs.readFileSync(path.join(workDir, file), 'utf8'));
    const parsed = workSchema.safeParse(data);
    assert.ok(
      parsed.success,
      `${file}: ${parsed.success ? '' : JSON.stringify(parsed.error.issues, null, 2)}`,
    );
  }

  for (const file of blogFiles) {
    const { data } = matter(fs.readFileSync(path.join(blogDir, file), 'utf8'));
    const parsed = blogSchema.safeParse(data);
    assert.ok(
      parsed.success,
      `${file}: ${parsed.success ? '' : JSON.stringify(parsed.error.issues, null, 2)}`,
    );
    // The old lib sorts with new Date(meta.date); dates must be parseable.
    assert.ok(!Number.isNaN(new Date(data.date).getTime()), `${file}: bad date`);
  }
});

test('collection helpers mirror content.js shape, sorting, and draft/archived rules', () => {
  type Meta = {
    title?: string;
    slug?: string;
    order?: number;
    featured?: boolean;
    draft?: boolean;
    status?: string;
    date?: string;
  };
  type Item = { slug: string; meta: Meta; content: string };

  const entry = (data: Record<string, unknown>) => ({
    id: String((data as Meta).slug ?? (data as Meta).title),
    data,
    body: 'body',
  });
  const make = (over: Meta) => ({
    title: over.title ?? 'T',
    slug: over.slug ?? (over.title ?? 'T').toLowerCase(),
    order: over.order ?? 0,
    featured: over.featured ?? false,
    draft: over.draft ?? false,
    status: over.status,
    date: over.date,
  });

  // toLibItem: { slug, meta, content } shape with slug from frontmatter.
  const item = toLibItem(entry(make({ title: 'Alpha', slug: 'alpha', order: 2 })));
  assert.deepEqual(
    { slug: item.slug, order: item.meta.order, content: item.content },
    { slug: 'alpha', order: 2, content: 'body' },
  );

  // compareWorkOrder: order asc, then title asc.
  const items = (over: Meta) => toLibItem(entry(make(over))) as Item;
  const byOrder = [items({ title: 'Zeta', order: 3 }), items({ title: 'Aaa', order: 1 })];
  assert.deepEqual(
    [...byOrder].sort(compareWorkOrder).map((m) => m.slug),
    ['aaa', 'zeta'],
  );
  const byTitle = [items({ title: 'B', order: 1 }), items({ title: 'A', order: 1 })];
  assert.deepEqual(
    [...byTitle].sort(compareWorkOrder).map((m) => m.slug),
    ['a', 'b'],
  );

  // buildWorkList: drafts excluded by default, archived always excluded,
  // featured surface stays queryable, order asc preserved.
  const work: Item[] = [
    make({ title: 'Public', slug: 'public', order: 1, featured: true }),
    make({ title: 'Draft', slug: 'draft', order: 2, draft: true }),
    make({ title: 'Archived', slug: 'archived', order: 0, status: 'archived' }),
  ].map((meta) => toLibItem(entry(meta)));
  assert.deepEqual(
    buildWorkList(work).map((i: Item) => i.slug),
    ['public'],
  );
  assert.deepEqual(
    buildWorkList(work, { includeDrafts: true }).map((i: Item) => i.slug),
    ['public', 'draft'],
  );

  // buildPostList: date desc, drafts excluded unless included.
  const posts: Item[] = [
    make({ title: 'Old', slug: 'old', date: '2026-01-01' }),
    make({ title: 'New', slug: 'new', date: '2026-09-30' }),
    make({ title: 'Wip', slug: 'wip', date: '2026-10-01', draft: true }),
  ].map((meta) => toLibItem(entry(meta)));
  assert.deepEqual(
    buildPostList(posts).map((i: Item) => i.slug),
    ['new', 'old'],
  );
  assert.deepEqual(
    buildPostList(posts, { includeDrafts: true }).map((i: Item) => i.slug),
    ['wip', 'new', 'old'],
  );
});
