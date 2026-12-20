import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createBlogPostingSchema } from '../src/lib/blog-schema.ts';

const root = fileURLToPath(new URL('..', import.meta.url));

const post = {
  slug: 'test-post',
  title: 'A test post',
  excerpt: 'This is the excerpt.',
  date: '2026-12-01',
  heroImage: '/images/test-hero.webp',
  tags: ['design', 'engineering'],
};

const opts = {
  siteUrl: 'https://www.zacharyguerrero.com',
  personId: 'https://www.zacharyguerrero.com/#person',
  wordCount: 812,
};

test('createBlogPostingSchema emits a BlogPosting with required fields', () => {
  const schema = createBlogPostingSchema(post, opts);

  assert.equal(schema['@type'], 'BlogPosting');
  assert.equal(schema.headline, 'A test post');
  assert.equal(schema.description, 'This is the excerpt.');
  assert.equal(
    schema['@id'],
    'https://www.zacharyguerrero.com/blog/test-post',
  );
  assert.equal(
    schema.mainEntityOfPage,
    'https://www.zacharyguerrero.com/blog/test-post',
  );
  assert.equal(schema.url, 'https://www.zacharyguerrero.com/blog/test-post');
  assert.equal(schema.image, 'https://www.zacharyguerrero.com/images/test-hero.webp');
});

test('createBlogPostingSchema stamps author/publisher by person id and word count', () => {
  const schema = createBlogPostingSchema(post, opts);

  assert.equal(schema.author['@id'], 'https://www.zacharyguerrero.com/#person');
  assert.ok(
    schema.author['@id'].endsWith('/#person'),
    'author @id must end with /#person',
  );
  assert.equal(schema.publisher['@id'], 'https://www.zacharyguerrero.com/#person');
  assert.ok(schema.wordCount > 0, 'wordCount must be > 0');
  assert.equal(schema.wordCount, 812);
  assert.equal(schema.datePublished, '2026-12-01');
  assert.ok('dateModified' in schema, 'dateModified must be present');
  assert.equal(schema.dateModified, '2026-12-01');
  assert.equal(schema.keywords, 'design, engineering');
  assert.equal(schema['@context'], 'https://schema.org');
});

test('RSS endpoint exists and sources posts from getAllPosts', () => {
  const endpointPath = `${root}src/pages/blog/rss.xml.ts`;
  assert.ok(existsSync(endpointPath), 'src/pages/blog/rss.xml.ts must exist');

  const source = readFileSync(endpointPath, 'utf8');
  assert.ok(
    source.includes('getAllPosts'),
    'rss.xml.ts must source posts from getAllPosts',
  );
  assert.ok(
    /GET/.test(source),
    'rss.xml.ts must export a GET handler',
  );
  assert.ok(
    /application\/xml/.test(source),
    'rss.xml.ts must serve Content-Type: application/xml',
  );
});