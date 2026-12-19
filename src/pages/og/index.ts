/**
 * Site-root Open Graph image, served at `/og`.
 *
 * `Layout.astro` defaults `og:image` / `twitter:image` to
 * `absoluteUrl('/og')`, so this endpoint must exist at exactly that path.
 * It is prerendered at build time (`src/lib/og.ts` renders the 1200×630 PNG
 * with sharp), so the deployed file is a static asset — no runtime cost.
 *
 * Note: as a static build output the file has no extension (`og`), so Vercel
 * serves it with a generic content type. Major scrapers (Facebook, X, Slack,
 * LinkedIn) detect the image from magic bytes, but if a consumer ever needs a
 * strict `image/png` header, the fix is a one-line Layout default change to
 * `/og.png` plus an `og.png.ts` endpoint — Layout is owned by another slice.
 */
import type { APIRoute } from 'astro';
import { OG_ALT, renderOgPng } from '../../lib/og';

export const GET: APIRoute = async () => {
  const png = await renderOgPng();
  return new Response(png, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};

/** Exposed so tooling (and tests) can read the image's alt text. */
export { OG_ALT };
