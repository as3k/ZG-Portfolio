import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { SITE_DESCRIPTION, SITE_TITLE, SITE_NAME } from '../src/config.ts';

/**
 * SEO slice 1: titles and meta descriptions.
 * Pure Node (no astro import): reads page source files and checks the
 * title/description strings by regex.
 *
 * Rules enforced here:
 * - every tested sitemap-page description is 100-170 chars
 * - titles are unique across tested pages
 * - the blog tag hub pages carry TAG_DESCRIPTIONS within the same bounds
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const readPage = (rel: string): string =>
  readFileSync(join(ROOT, rel), 'utf8');

const MIN = 100;
const MAX = 170;

function inRange(s: string): boolean {
  return s.length >= MIN && s.length <= MAX;
}

/** Extract `const name = '...' | "..."` (single-line string, may be on next line). */
function constString(file: string, name: string): string | undefined {
  const re = new RegExp(`const ${name} =\\s*(['"])([\\s\\S]*?)\\1\\s*;`);
  return readPage(file).match(re)?.[2];
}

/** Extract `attr="..."` (inline double-quoted attribute). */
function inlineQuoted(file: string, attr: string): string | undefined {
  return readPage(file).match(new RegExp(`${attr}="([^"]+)"`))?.[1];
}

/** Extract `attr={`...${SITE_NAME}...`}` and substitute SITE_NAME. */
function inlineTemplate(file: string, attr: string): string | undefined {
  const raw = readPage(file).match(new RegExp(`${attr}=\\{\`([^\`]+)\`\\}`))?.[1];
  if (raw === undefined) return undefined;
  return raw.replaceAll('${SITE_NAME}', SITE_NAME);
}

type PageMeta = { title: string; description: string };

const pageMeta: Record<string, PageMeta> = {};

// Home page pulls title/description from config.
pageMeta['/'] = { title: SITE_TITLE, description: SITE_DESCRIPTION };

for (const file of [
  'about.astro',
  'consulting.astro',
  'lets-talk.astro',
  'now.astro',
  'process.astro',
]) {
  const rel = `src/pages/${file}`;
  const title = constString(rel, 'title');
  const description = constString(rel, 'description');
  assert.ok(title, `${rel}: no const title found`);
  assert.ok(description, `${rel}: no const description found`);
  pageMeta[`/${file.replace('.astro', '')}`] = { title, description: description as string };
}

// Inline-attribute pages.
pageMeta['/projects'] = {
  title: inlineQuoted('src/pages/projects/index.astro', 'title') ?? '',
  description: inlineQuoted('src/pages/projects/index.astro', 'description') ?? '',
};
pageMeta['/blog'] = {
  title: inlineTemplate('src/pages/blog/index.astro', 'title') ?? '',
  description: inlineQuoted('src/pages/blog/index.astro', 'description') ?? '',
};

const HUB_TAGS = [
  'design-engineering',
  'ai-systems',
  'product-design',
  'case-study',
  'ux',
  'infrastructure',
] as const;

function tagDescriptions(): Record<string, string> {
  const source = readPage('src/pages/blog/tag/[tag].astro');
  const block = source.match(/const TAG_DESCRIPTIONS[\s\S]*?\};/)?.[0] ?? '';
  const map: Record<string, string> = {};
  for (const m of block.matchAll(/['\"]?([a-z0-9-]+)['\"]?:\s*'([^']*)'/g)) {
    map[m[1]] = m[2];
  }
  return map;
}

test('SITE_DESCRIPTION (home) is 100-170 chars', () => {
  assert.ok(
    inRange(SITE_DESCRIPTION),
    `SITE_DESCRIPTION is ${SITE_DESCRIPTION.length} chars: ${SITE_DESCRIPTION}`,
  );
});

test('every tested sitemap page description is 100-170 chars', () => {
  for (const [path, meta] of Object.entries(pageMeta)) {
    assert.ok(
      inRange(meta.description),
      `${path} description is ${meta.description.length} chars: ${meta.description}`,
    );
  }
});

test('blog index description is 100-170 chars', () => {
  const description = pageMeta['/blog'].description;
  assert.ok(
    inRange(description),
    `blog index description is ${description.length} chars: ${description}`,
  );
});

test('consulting description is 100-170 chars', () => {
  const description = pageMeta['/consulting'].description;
  assert.ok(
    inRange(description),
    `consulting description is ${description.length} chars: ${description}`,
  );
});

test('titles are unique across tested sitemap pages', () => {
  const seen = new Map<string, string>();
  for (const [path, meta] of Object.entries(pageMeta)) {
    const prior = seen.get(meta.title);
    assert.ok(!prior, `duplicate title on ${path} and ${prior}`);
    seen.set(meta.title, path);
  }
});

test('blog index title is the design engineering blog', () => {
  assert.equal(pageMeta['/blog'].title, `Design Engineering Blog | ${SITE_NAME}`);
});

test('every blog tag hub page has a 100-170 char description', () => {
  const map = tagDescriptions();
  for (const tag of HUB_TAGS) {
    const description = map[tag];
    assert.ok(description, `TAG_DESCRIPTIONS is missing hub tag "${tag}"`);
    assert.ok(
      inRange(description),
      `tag "${tag}" description is ${description.length} chars: ${description}`,
    );
  }
});