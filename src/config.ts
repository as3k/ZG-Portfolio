/**
 * Single source of truth for the site's canonical base URL.
 *
 * RULE: this is the ONLY place the domain may be defined. astro.config.ts
 * (site), Layout/Schema canonical tags, og:url, schema, sitemap, and robots
 * all derive from here. Never hardcode the domain in any other file.
 *
 * Canonical host is www. The apex must redirect to www at the host
 * (Vercel: make www the primary domain) — never via code-level redirects.
 */
export const SITE_URL = 'https://www.zacharyguerrero.com';

export const SITE_NAME = 'Zachary Guerrero';
export const SITE_TITLE = 'Zachary Guerrero | Design Engineer';
export const SITE_DESCRIPTION =
  'Design Engineer and UX Engineer working across product design, frontend engineering, and systems thinking. I take complex product work from research and interaction design through implementation and iteration.';

/** Build an absolute URL from a site-relative path (no trailing slash). */
export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//.test(path)) return path;
  const clean = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}`;
  return clean === '/' ? `${SITE_URL}/` : `${SITE_URL}${clean}`;
}

/** Normalize a pathname to the no-trailing-slash canonical form (`/` stays `/`). */
export function canonicalPath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}
