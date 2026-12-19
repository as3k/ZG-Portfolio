import { strict as assert } from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const ROOT = process.cwd();
const PAGES = join(ROOT, 'src/pages');
const CONTENT = join(ROOT, 'src/content');

function walk(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(full);
  }
  return out;
}

function proseFiles(): string[] {
  return [...walk(PAGES, ['.astro', '.tsx']), ...walk(CONTENT, ['.mdx'])];
}

// Strip frontmatter and HTML/JS comments: code notes are not reader-facing copy.
function stripComments(source: string): string {
  return source
    .replace(/^---[\s\S]*?---\n/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

// Metadata/title/label strings legitimately name the site owner.
function stripMeta(source: string): string {
  return stripComments(source)
    .replace(/(?:const\s+\w*description\s*=|metaTitle\s*:|metaDescription\s*:|alt\s*=|name\s*:|title\s*:)[^;]*;/gi, '')
    .replace(/(?:const\s+\w*description\s*=|metaTitle\s*:|metaDescription\s*:|alt\s*=|name\s*:|title\s*:).*$/gim, '');
}

test('no em dashes in prose files', () => {
  const violations: string[] = [];
  for (const file of proseFiles()) {
    const source = stripComments(readFileSync(file, 'utf8'));
    source.split('\n').forEach((line, i) => {
      if (line.includes('\u2014')) violations.push(`${file}:${i + 1}`);
    });
  }
  assert.deepEqual(violations, [], `em dashes found:\n${violations.join('\n')}`);
});

test('no third-person self-reference in prose', () => {
  const banned = [/\bZachary's\b/, /\bhis brain\b/, /\bused by Zachary\b/, /\bHow Zachary Guerrero\b/];
  const violations: string[] = [];
  for (const file of proseFiles()) {
    const source = stripMeta(readFileSync(file, 'utf8'));
    source.split('\n').forEach((line, i) => {
      for (const pattern of banned) {
        if (pattern.test(line)) violations.push(`${file}:${i + 1} ${pattern}`);
      }
    });
  }
  assert.deepEqual(violations, [], `third-person copy found:\n${violations.join('\n')}`);
});

test('never say "I help" in prose', () => {
  const banned = [/\bI help\b/i, /\bhelping (teams|clients|businesses|companies|people)\b/i, /\bI assist\b/i];
  const violations: string[] = [];
  for (const file of proseFiles()) {
    const source = stripMeta(readFileSync(file, 'utf8'));
    source.split('\n').forEach((line, i) => {
      for (const pattern of banned) {
        if (pattern.test(line)) violations.push(`${file}:${i + 1} ${pattern}`);
      }
    });
  }
  assert.deepEqual(violations, [], `"I help" found:\n${violations.join('\n')}`);
});

test('no banned corporate language in prose', () => {
  const banned = [/\bleverage\b/i, /\bsynergy\b/i, /\bbest-in-class\b/i, /\bcutting-edge\b/i, /\brobust solutions?\b/i, /\bstakeholder alignment\b/i];
  const violations: string[] = [];
  for (const file of proseFiles()) {
    const source = stripMeta(readFileSync(file, 'utf8'));
    source.split('\n').forEach((line, i) => {
      for (const pattern of banned) {
        if (pattern.test(line)) violations.push(`${file}:${i + 1} ${pattern}`);
      }
    });
  }
  assert.deepEqual(violations, [], `banned corporate language found:\n${violations.join('\n')}`);
});
