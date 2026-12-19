/**
 * Default (site-root) Open Graph image generator.
 *
 * Mirrors the old Next.js `src/app/opengraph-image.js` (an edge-rendered
 * `@vercel/og` ImageResponse): 1200×630 PNG, near-black background with a teal
 * glow in the top-right and a coral glow in the bottom-left, name / role /
 * summary copy, and the domain as the footer line.
 *
 * Astro has no built-in ImageResponse, so the layout is authored as SVG and
 * rasterized to PNG with `sharp` (bundled with Astro for `astro:assets`) at
 * build time inside a prerendered endpoint — no runtime dependency and no new
 * package.json entry.
 */
import sharp from 'sharp';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const OG_ALT = 'Zachary Guerrero - Design Engineer';

/** Accent colors shared with the old opengraph-image.js design. */
export const OG_TEAL = '#54ccbe';
export const OG_CORAL = 'rgb(255, 108, 100)';

const OG_NAME = 'Zachary Guerrero';
const OG_ROLE = 'Design Engineer';
const OG_TAGLINE_LINES = [
  'Product design, frontend engineering, and systems',
  'thinking for complex products.',
];
const OG_DOMAIN = 'zacharyguerrero.com';

/**
 * Build the 1200×630 OG layout as SVG.
 *
 * The old JSX used CSS radial gradients with `filter: blur(80px)`; a radial
 * gradient fading to transparent by 70% is visually equivalent, so no SVG
 * filter is needed. The description is line-broken manually (SVG has no
 * auto-wrap), matching the ~900px max-width the old layout used at 24px.
 */
export function renderOgSvg(): string {
  // Glow geometry derived from the old absolute-positioned divs
  // (top/right -10%, 50%×50% of the 1200×630 canvas).
  const glowRadius = 339; // farthest-corner radius of a 600×315 box
  const tealCenterX = 1020;
  const tealCenterY = 94;
  const coralCenterX = 180;
  const coralCenterY = 536;

  const [taglineLine1, taglineLine2] = OG_TAGLINE_LINES;

  const fontStack = "system-ui, -apple-system, 'Helvetica Neue', Arial, 'DejaVu Sans', sans-serif";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <defs>
    <radialGradient id="og-teal" gradientUnits="userSpaceOnUse" cx="${tealCenterX}" cy="${tealCenterY}" r="${glowRadius}">
      <stop offset="0" stop-color="rgb(84, 204, 190)" stop-opacity="0.15"/>
      <stop offset="0.7" stop-color="rgb(84, 204, 190)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="og-coral" gradientUnits="userSpaceOnUse" cx="${coralCenterX}" cy="${coralCenterY}" r="${glowRadius}">
      <stop offset="0" stop-color="${OG_CORAL}" stop-opacity="0.1"/>
      <stop offset="0.7" stop-color="${OG_CORAL}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="#0f0f0f"/>
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#og-teal)"/>
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#og-coral)"/>
  <g font-family="${fontStack}">
    <text x="80" y="138" font-size="72" font-weight="700" fill="#ffffff" letter-spacing="-1">${OG_NAME}</text>
    <text x="80" y="216" font-size="32" font-weight="600" fill="${OG_TEAL}">${OG_ROLE}</text>
    <text x="80" y="266" font-size="24" fill="#9ca3af">${taglineLine1}</text>
    <text x="80" y="300" font-size="24" fill="#9ca3af">${taglineLine2}</text>
    <text x="80" y="550" font-size="20" font-weight="600" fill="${OG_TEAL}">${OG_DOMAIN}</text>
  </g>
</svg>`;
}

/** Rasterize the OG SVG to PNG bytes (build-time only). */
export async function renderOgPng(): Promise<ArrayBuffer> {
  const png = await sharp(Buffer.from(renderOgSvg()))
    .png()
    .toBuffer();
  const ab = new ArrayBuffer(png.byteLength);
  new Uint8Array(ab).set(png);
  return ab;
}

/** Tagline lines (exported so tests can pin the manual line-break contract). */
export function ogTaglineLines(): string[] {
  return [...OG_TAGLINE_LINES];
}
