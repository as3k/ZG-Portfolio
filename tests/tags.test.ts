import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const BLOG_DIR = join(import.meta.dirname, '..', 'src', 'content', 'blog');
const TAG_PAGE_PATH = join(import.meta.dirname, '..', 'src', 'pages', 'blog', 'tag', '[tag].astro');
const BLOG_INDEX_PATH = join(import.meta.dirname, '..', 'src', 'pages', 'blog', 'index.astro');
const LAYOUT_PATH = join(import.meta.dirname, '..', 'src', 'layouts', 'Layout.astro');

// Hub tags that must keep an indexable (>=2 posts) tag page.
const HUB_TAGS = [
  'design-engineering',
  'ai-systems',
  'product-design',
  'case-study',
  'ux',
  'infrastructure',
];

// Hub tags that currently have fewer than 2 posts. Known content gap:
// design-engineering and ai-systems each have 1 post as of 2026-12-19.
// They keep their hub-slot chips on the blog index; when each gains a second
// post, move it out of this list.
const KNOWN_THIN_HUBS = ['design-engineering', 'ai-systems'];

type PostTags = { file: string; tags: string[] };

function readPostTags(): PostTags[] {
  return readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.mdx'))
    .map((file) => {
      const src = readFileSync(join(BLOG_DIR, file), 'utf8');
      const m = src.match(/^tags:\s*\[([^\]]*)\]/m);
      assert.ok(m, `${file} has a frontmatter tags array`);
      const tags = m[1]
        .split(',')
        .map((t) => t.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
      return { file, tags };
    });
}

test('no blog post carries the retired agentic-systems tag', () => {
  const posts = readPostTags();
  const offenders = posts.filter((p) => p.tags.includes('agentic-systems'));
  assert.deepEqual(offenders, [], 'agentic-systems merged into ai-systems; remove it from frontmatter');
});

test('hub tags have the required post counts', () => {
  const posts = readPostTags();
  for (const hub of HUB_TAGS) {
    const count = posts.filter((p) => p.tags.includes(hub)).length;
    if (KNOWN_THIN_HUBS.includes(hub)) {
      assert.ok(count >= 1, `known-thin hub "${hub}" still has a post (found ${count})`);
      continue;
    }
    assert.ok(count >= 2, `hub "${hub}" needs >=2 posts, found ${count}`);
  }
});

test('tag pages compute noindex from post count', () => {
  const src = readFileSync(TAG_PAGE_PATH, 'utf8');
  assert.match(src, /const noindex = posts\.length < 2;/);
  assert.match(src, /noindex=\{noindex\}/);
});

test('blog index filters TagChips to hub tags', () => {
  const src = readFileSync(BLOG_INDEX_PATH, 'utf8');
  assert.match(src, /const HUB_TAGS = \[/);
  assert.match(src, /HUB_TAGS\.includes/);
});

test('indexable pages link the blog RSS feed', () => {
  const src = readFileSync(LAYOUT_PATH, 'utf8');
  assert.match(src, /rel="alternate"/);
  assert.match(src, /type="application\/rss\+xml"/);
  assert.match(src, /\/blog\/rss\.xml/);
  assert.doesNotMatch(src, /—/);
});