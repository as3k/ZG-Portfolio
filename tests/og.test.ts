import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  OG_HEIGHT,
  OG_TEAL,
  OG_WIDTH,
  ogTaglineLines,
  renderOgPng,
  renderOgSvg,
} from '../src/lib/og.ts';

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test('OG SVG mirrors the old opengraph-image.js copy and palette', () => {
  const svg = renderOgSvg();
  assert.ok(svg.includes('Zachary Guerrero'), 'name missing');
  assert.ok(svg.includes('Design Engineer'), 'role missing');
  assert.ok(svg.includes('zacharyguerrero.com'), 'domain missing');
  assert.ok(svg.includes(OG_TEAL), 'teal accent missing');
  assert.ok(svg.includes('#0f0f0f'), 'near-black background missing');
  for (const line of ogTaglineLines()) {
    assert.ok(svg.includes(line), `tagline line missing: ${line}`);
  }
});

test('OG SVG canvas is 1200×630', () => {
  const svg = renderOgSvg();
  assert.ok(svg.includes(`width="${OG_WIDTH}"`));
  assert.ok(svg.includes(`height="${OG_HEIGHT}"`));
});

test('OG PNG is valid, non-trivial PNG bytes', async () => {
  const png = await renderOgPng();
  assert.ok(png.byteLength > 1000, `PNG suspiciously small: ${png.byteLength} bytes`);
  const head = Buffer.from(new Uint8Array(png.slice(0, 8)));
  assert.ok(head.equals(PNG_MAGIC), 'missing PNG magic bytes');
});

test('OG tagline line-breaks the old 900px max-width copy', () => {
  const lines = ogTaglineLines();
  assert.equal(lines.length, 2);
  assert.equal(lines.join(' '), 'Product design, frontend engineering, and systems thinking for complex products.');
});
