# SEO Implementation Plan — Consulting + Blog

Date: 2026-12-19. Source: SEO audit on www.zacharyguerrero.com (53 sitemap URLs).
Scope: the four audit items — consulting schema, tag consolidation, RSS + BlogPosting, meta rewrite.

All copy obeys `docs/voice-and-tone.md` and must pass `npm test` (voice guard).

---

## 1. Consulting: Service schema + offer anchors + proof links

**Goal:** give Google a structured Services entity for the consulting offer and an
indexable keyword surface, without changing the voice.

**Files**
- `src/lib/schema.ts` — add `createServiceSchema(offers)` export:
  `@type: ProfessionalService`, `name: 'Product Engineering Consulting'`,
  `provider: { '@id': PERSON_ID }`, `areaServed: 'Worldwide'` (remote) + `address`
  Riverside CA, `url: absoluteUrl('/consulting')`,
  `hasOfferCatalog` with one `Offer` per tier:
  `name`, `description`, `price`, `priceCurrency: 'USD'`,
  `priceSpecification` for the range, `category: 'Product engineering'`.
- `src/pages/consulting.astro`:
  - pass `[serviceSchema, breadcrumbSchema]` to `<Layout>`.
  - add `id` to each offer card: `#diagnosis`, `#rewire`, `#embedded`
    (target: `/consulting#rewire`).
  - add H2 keyword line under hero: "Product design and engineering consulting
    for B2B SaaS teams" (keep the H1 as-is; H1 is the brand hook).
  - add links from each offer to a matching case study (Rewire → member-splash,
    Embedded → member-splash too, or beetle-and-frog for independent work).
  - `ogImage`: add a consulting OG route (`/og?title=...` already exists — check
    `src/pages/og` and pass query) so the share card isn't generic.

**Verify:** `npm run check`, `npm test`, build; `curl` JSON-LD block on
`/consulting`; click anchors.

---

## 2. Blog tags: consolidate to real clusters, noindex thin tags

**Goal:** 24 tag pages with 1 post each dilute crawl and compete with posts.
Keep tags that represent a real topic cluster; noindex the rest.

**Tags today (7 posts):** feature-design, product-design, ux, design-engineering,
case-study, design, development, workflow, ai-systems, agentic-systems,
internal-tools, infrastructure, performance, b2b-saas, accessibility, speed,
scoping, nonprofit, constraints, business-impact, cli, design-thinking.

**Keep as hubs (≥2 posts or a real topic):**
- `design-engineering` (the brand term)
- `ai-systems` + `agentic-systems` → **merge** into `ai-systems`
- `product-design`
- `case-study`
- `ux`
- `infrastructure`

**Drop or noindex (single-post):** design, development, workflow, internal-tools,
performance, b2b-saas, accessibility, speed, scoping, nonprofit, constraints,
business-impact, cli, design-thinking, feature-design.

**Implementation**
- `src/pages/blog/tag/[tag].astro`:
  - compute `count` per tag; if `posts.length < 2`, pass `noindex` to `<Layout>`.
  - tag page title/desc get a real topic line (not `"<tag> articles"`):
    a small `TAG_DESCRIPTIONS` map for the kept hubs, e.g.
    `design-engineering: 'Writing on design engineering: where product design meets shipping code.'`
  - H1 stays `Articles tagged "design engineering".`
- `src/content/blog/*.mdx`: merge `agentic-systems` into `ai-systems` (remove from
  frontmatter tags, add to ai-systems — keep both only if the post genuinely
  covers both; otherwise drop agentic-systems).
- `src/pages/blog/index.astro`: only render chips for tags that are hubs
  (filter `tags` to kept set) so the index links to indexable tags only.
- `public/robots.txt`: no change (sitemap auto-updates).
- Optional: redirect single-post tags → the post (Vercel `redirects` in
  `vercel.json`) instead of leaving noindex pages. Prefer **noindex + keep
  sitemap exclusion** for simplicity; sitemap excludes noindex pages if we add
  `exclude` in astro sitemap config.

**Verify:** build; assert `sitemap-0.xml` excludes 1-post tags (if excluded);
check `<meta name="robots" content="noindex">` on a thin tag page.

---

## 3. Feed + BlogPosting correctness

**Goal:** give a feed to readers/organizers and load full Article metadata.

**RSS/Atom**
- Add `@astrojs/rss` (`npm i @astrojs/rss`) or hand-write `src/pages/blog/rss.xml.ts`
  (static endpoint) reading `getAllPosts()`:
  title, description = excerpt, pubDate = date, link = absoluteUrl(`/blog/${slug}`),
  customData: `<language>en</language>`, `<item>` with `<author>Zachary Guerrero</author>`.
- Link `<link rel="alternate" type="application/rss+xml" href={absoluteUrl('/blog/rss.xml')}>`
  in `src/layouts/Layout.astro` `<head>`; add `RSS` link in blog index beside
  "LATEST WRITING".
- Add `/blog/rss.xml` to `public/robots.txt`? No — feeds should be indexable or
  at least not blocked; leave as-is.

**BlogPosting**
- `src/pages/blog/[slug].astro`: change `articleSchema` `@type` → `BlogPosting`,
  add `dateModified` (use post date if no updated field), `mainEntityOfPage`,
  `wordCount` (compute from content text), `keywords` (tags.join), `author`
  and `publisher` → `{ '@id': PERSON_ID }` (currently `{ '@type': 'Person',
  name: SITE_NAME }` — name is the site name, not the person; fix to PERSON_ID
  or `name: 'Zachary Guerrero'`).
- `src/pages/blog/index.astro` `blogPageSchema` — add `mainEntity` `ItemList`
  of the posts.
- `src/lib/schema.ts`: export `createBlogPostingSchema(post)` so tests can
  import it (matches how other schemas are testable in `tests/schema.test.ts`).

**Verify:** `curl` a post, check `@type: BlogPosting` + `author` id; feed 200 +
valid XML; Layout head has alternate link.

---

## 4. Titles / descriptions across the site

**Goal:** every indexable URL has a unique, 50-60 char title and 130-160 char
description that names the topic (not just "X | Zachary Guerrero").

**Rewrite list**
- `src/config.ts` `SITE_DESCRIPTION` — 209 chars → ~150. Homepage uses it.
  Draft: "I design and build software for B2B SaaS teams: product design,
  frontend engineering, and systems work in one person who ships. Riverside, CA."
- `src/pages/blog/index.astro` — 62-char desc → ~150: "Field notes on design
  engineering, shipping products, AI systems, and the work behind what ships."
  Title stays `Blog | Zachary Guerrero` (or "Design Engineering Blog | Zachary
  Guerrero" for keyword surface).
- `src/pages/blog/tag/[tag].astro` — use `TAG_DESCRIPTIONS` map (see §2) for
  kept hubs; thin tags are noindex anyway.
- `src/pages/consulting.astro` — 149 chars, good; capture `Service` intent:
  keep, add "Product engineering consulting for B2B SaaS teams…" unchanged.
- `src/pages/projects/index.astro` — verify title/desc (check before).
- Case studies: title pattern `X Case Study | Zachary Guerrero` — good; verify
  each description 130-160.
- `/lets-talk`, `/now`, `/process`, `/about` — verify desc lengths, tune.
- `src/lib/schema.ts` Person `sameAs` — add X (handle?), Mastodon, Bluesky if
  he has them; ask before adding handles.

**OG images**
- Add `ogImage` to `/consulting` and `/lets-talk` using the `/og` endpoint with
  a query title (or create static `og` routes if not supported). Check
  `src/pages/og` for params.

**Verify:** script crawl all 53 sitemap URLs, assert every page has
title/desc/canonical and description 100-170 chars; keep as `tests/seo.test.ts`.

---

## Order

1. §4 meta rewrite (small, no schema risk) — 30 min.
2. §3 BlogPosting + RSS — 30 min.
3. §1 Service schema + anchors — 45 min.
4. §2 tags consolidation — 30 min, touches content frontmatter.

`npm test` + `npm run check` + build after each. Commit per section.
