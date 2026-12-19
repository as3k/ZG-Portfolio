import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { SITE_URL, absoluteUrl, canonicalPath } from '../src/config.ts';

test('canonical host is www', () => {
  assert.equal(SITE_URL, 'https://www.zacharyguerrero.com');
});

test('absoluteUrl builds no-slash URLs from SITE_URL', () => {
  assert.equal(absoluteUrl('/'), 'https://www.zacharyguerrero.com/');
  assert.equal(absoluteUrl('/about'), 'https://www.zacharyguerrero.com/about');
  assert.equal(absoluteUrl('/about/'), 'https://www.zacharyguerrero.com/about');
  assert.equal(absoluteUrl('projects/foo'), 'https://www.zacharyguerrero.com/projects/foo');
});

test('canonicalPath strips trailing slashes but keeps root', () => {
  assert.equal(canonicalPath('/'), '/');
  assert.equal(canonicalPath('/about/'), '/about');
  assert.equal(canonicalPath('/projects/foo/'), '/projects/foo');
});

test('DOM-less track() is a safe no-op', async () => {
  const { track } = await import('../src/lib/rybbit.ts');
  assert.doesNotThrow(() => track('test_event', { a: 1, b: null, c: true }));
});
