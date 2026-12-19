# Astro Migration Plan — zacharyguerrero.com

Status: draft, branch `feat/astro-migration` (cut from `main` @ `4b2701f`).
Goal: rebuild the portfolio on the B&F Astro stack (Astro 7 + Tailwind v4 + `@astrojs/vercel`), same repo, same domain, no regressions in content, SEO, analytics, forms, audio, or resume.

## Target stack (matches `jimmeadows/site`, `snapequityprocessing`)

| Piece | Choice |
| --- | --- |
| Framework | `astro` ^7.4.x |
| Styling | `tailwindcss` ^4.3.x via `@tailwindcss/vite` |
| Adapter | `@astrojs/vercel` ^12 |
| Sitemap | `@astrojs/sitemap` ^3.7 |
| Output | `static`; API routes use `export const prerender = false` |
| Routing | `trailingSlash: 'ignore'`, `build.format: 'directory'` (keep current no-slash URLs) |
| Fonts | `@fontsource/poppins` (replaces `next/font/google`) |
| Images | Astro `<Image />` / `sharp` from `astro:assets` (replaces `next/image`) |
| MDX | Astro content collections + `@astrojs/mdx` (replaces `next-mdx-remote`) |
| Interactivity | Astro islands (`client:load` / `client:visible`) for the ~8 stateful components; everything else is static `.astro` |
| Analytics | Rybbit via env (`PUBLIC_RYBBIT_SITE_ID`, `PUBLIC_RYBBIT_SCRIPT_URL`) with the same fallback site id `fafd29329cd3` |
| Domain | `src/config.ts` `SITE_URL` single source of truth; canonical host is **www** (`https://www.zacharyguerrero.com`) — see "Domain rule" below |

## Domain rule

Canonical host is **www**: `https://www.zacharyguerrero.com`. `src/config.ts` `SITE_URL` is the ONLY place the domain is defined; `astro.config.ts` `site`, canonical tags, og:url, schema, sitemap all derive from it. Never hardcode the domain in any other file. Apex → www redirect happens at the host (Vercel: make www the primary domain), never in code. Current site serves apex — cutover requires adding `www` as primary domain in Vercel and 301 apex → www.

## Inventory of what exists today (Next 16)

### Routes (pages)

- `/` — `src/app/page.js` (note: `src/components/HomeContent.js` is dead/duplicate, do not port)
- `/about`
- `/projects` + `/projects/[slug]` (21 MDX work items) + `/projects/archive` (archived items) + two hand-built pages `/projects/launchbook`, `/projects/ren`
- `/blog` + `/blog/[slug]` (7 MDX posts)
- `/consulting`
- `/lets-talk` (3 form variants: general / FTE / consulting)
- `/now`
- `/process`
- `/resume` + `/api/resume`
- `/privacy-policy`
- `not-found` → `404.astro`

### API routes (→ Astro endpoints, `prerender = false`)

| Next route | Astro | Notes |
| --- | --- | --- |
| `/api/contact` (POST) | `src/pages/api/contact.ts` | Mailgun (`MAILGUN_API_KEY`, `MAILGUN_DOMAIN`). Replace `NextResponse` with plain `Response`. Keep validation exactly (type allow-list, email regex, length caps). |
| `/api/resume` (GET/POST) | `src/pages/api/resume.ts` | `@react-pdf/renderer` renderToBuffer. Node runtime. Needs React JSX inside a `.tsx` endpoint. |
| `/api/featured-work` (GET) | `src/pages/api/featured-work.ts` or prebuild to static JSON | Built from `getFeaturedWork()`; can be `prerender = true` static JSON. |

### Dynamic OG images (`@vercel/og` → `astro-og-canvas` or keep `@vercel/og`)

Three generators: root, `/projects`, `/projects/[slug]`. Options: (a) `@vercel/og` inside `prerender=false` endpoints (keeps visual parity), or (b) `astro-og-canvas` integration with a default template (simpler, lower parity). Recommend (a) for parity on the 3 existing designs.

### Content collections

- `src/content/work/*.mdx` → `src/content/work/` collection (`content.config.ts` schema from current frontmatter: title, slug, client, year, featured, order, excerpt, category, tags, heroImage, metrics[], status, draft, …). 21 files.
- `src/content/blog/*.mdx` → `src/content/blog/` collection. 7 files.
- Port `src/lib/content.js` sorting/filtering semantics 1:1 (`getAllWork`, `getFeaturedWork`, `getPublicWorkBySlug`, `getArchivedProjects`, `isPublicWork` (draft/archived rules), `getAllPosts` newest-first).
- `src/components/MDXComponents.js` → `<Content />` with component mapping (Astro equivalents; check for any React-only MDX components).

### Components (25 files, ~2.8k lines)

Classify by interactivity:

**Static (→ `.astro`, no JS):** Footer, Header nav shell (mobile menu is interactive → island), ProjectCard, ArchiveProjectCard, ProjectBadge, ProjectNavigation, CaseStudyNavigation, ContactMethodCard, ResumeDownloadButton, JsonLd (→ `<Schema>` / `<script type="application/ld+json">`), BlogTableOfContents (interactive scroll-spy → check), MDXComponents.

**Stateful islands (→ React or vanilla island):**
- `FadeIn` / `FadeInStagger` (framer-motion → replace with CSS transition + IntersectionObserver; **drop framer-motion**)
- `AnimatedCounter` (framer-motion spring → vanilla IntersectionObserver + rAF counter; **drop framer-motion**)
- `LayoutWrapper` (page transition; evaluate if still needed)
- `IntentGate` (interactive)
- `ToolkitSection` (check)
- `FieldNotesSection` (check)
- `BlogIndex` (client filtering/search? check)
- `BlogAudioPlayer` (stateful audio player, 231 lines — biggest island; reads manifest)
- `forms/ConsultingForm`, `forms/ContactForm`, `forms/FTEForm` (fetch POST to `/api/contact`)

Recommendation (approved): **plain `.astro` everywhere possible; use a React island only for BlogAudioPlayer and the 3 forms** (`@astrojs/react` + `client:load`). FadeIn/AnimatedCounter become tiny inline JS (IntersectionObserver); mobile-nav slide/scale becomes CSS transition + cubic-bezier. **Drop `framer-motion` entirely.**

### Assets & scripts

- `public/images/**` — reuse as-is (paths unchanged).
- `public/audio/**` (261 files, 7 blog + 11 work manifests) — manifests already point at Vercel Blob URLs; player fetches manifest JSON at build/request. Audio generator scripts (`scripts/generate-blog-audio.mjs`, `audio-provider.mjs`) only need import-path check, they're node scripts not framework-bound.
- `scripts/generate-resume-pdf.tsx` — `prebuild` equivalent → Astro `page:build` or just call from `build` script (`astro build` preceded by `tsx scripts/generate-resume-pdf.tsx`).
- `src/lib/rybbit.js` — client-side `window.rybbit` helpers, port as-is (`src/lib/rybbit.ts`).
- `src/lib/resume-data.js`, `src/lib/blog-date.js`, `blog-filters.js`, `blog-outline.js`, `homepage-blog.js` — pure JS, port with tests.
- `src/lib/__tests__/*.test.mjs` — keep, run with `node --test`.

### SEO / metadata

- Root metadata in `src/app/layout.js` → `src/layouts/Layout.astro` (title/description/og/twitter/canonical/robots meta, JSON-LD person/website/professionalProfile).
- `src/app/sitemap.js` → `@astrojs/sitemap` filtered list + lastmod from blog dates.
- `src/app/robots.js` → `public/robots.txt` or `src/pages/robots.txt.ts`.
- Security headers in `next.config.mjs` → `vercel.json` `headers` (nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy).
- Rewrites to Rybbit (`/analytics/*` → `NEXT_PUBLIC_RYBBIT_HOST || https://stats.zkg.io`) → `vercel.json` rewrites (keep same paths so the script URL fallback `/analytics/script.js` keeps working).
- Canonical URLs currently **have no trailing slash** (e.g. `/about`). Decision: `trailingSlash: 'ignore'` and emit no trailing slash — keep current URLs byte-identical, no redirect churn.

### Env vars (Vercel prod, already in `.env.local`, gitignored)

Live: `MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, `BLOB_READ_WRITE_TOKEN`.
Dead (umami-era / payload-era — no code refs): `NEXT_PUBLIC_UMAMI_*`, `DATABASE_URL`, `PAYLOAD_SECRET`, `DOPPLER_*`.
Astro naming: client-exposed vars need `PUBLIC_` prefix → `PUBLIC_RYBBIT_SITE_ID`, `PUBLIC_RYBBIT_SCRIPT_URL`. Add to `vercel env` before first prod deploy. Mailgun + blob stay unprefixed (server-only).
New key to set in Vercel: `PUBLIC_RYBBIT_SITE_ID=fafd29329cd3` (currently a hardcoded fallback), `PUBLIC_RYBBIT_SCRIPT_URL=/analytics/script.js`.
Do **not** carry umami/payload/db vars into the Astro project; they're dead weight. (User asked to "copy over all env vars" — copying values into `.env.local` is done; the dead ones stay only in local file.)

### Existing tests

- `src/lib/__tests__/blog-date.test.mjs`
- `src/lib/__tests__/blog-filters.test.mjs`
- `src/lib/__tests__/blog-outline.test.mjs`
- `src/lib/__tests__/homepage-blog.test.mjs`
Port paths/imports; run with `node --test`.

## Migration phases

### Phase 0 — Scaffold (branch already exists)
- Remove Next runtime deps/config (`next`, `react` stays only if islands; `next/*` imports, `next.config.mjs`, `postcss.config.mjs`, `tailwind.config.js`, `jsconfig.json`, `next-env.d.ts`).
- Add `astro.config.ts` (site from `src/config.ts`, adapter, sitemap, tailwind vite, trailingSlash policy), `tsconfig.json` (astro strict), `src/config.ts`.
- `package.json`: scripts `dev/build/preview/astro` + `test`; engines node 24.x.
- Tailwind v4 theme in `src/styles/global.css` port of `tailwind.config.js` custom tokens (zg-teal*, zg-dark*, zg-coral, 60+ fontSize tokens as `--text-*`, `shadow-zg`, container, typography/forms plugin equivalents).
- `src/layouts/Layout.astro` (head, fonts via fontsource Poppins, Rybbit script, skip link, header/footer).
- `vercel.json`: headers, rewrites (`/analytics/*`), trailing-slash policy.
- Build must pass with an empty home page before touching content.

### Phase 1 — Content + pure libs
- `src/content.config.ts` collections (work, blog) with schemas.
- Port `src/lib/*` (content, blog-*, homepage-blog, rybbit, resume-data) + tests passing.
- Port MDX pipeline; verify one work + one blog page renders identical HTML.
- Copy `public/`, `src/content/`, `scripts/`.

### Phase 2 — Static pages
- In order of traffic: `/` (home), `/projects`, `/projects/[slug]`, `/about`, `/resume`, `/process`, `/consulting`, `/now`, `/lets-talk`, `/blog`, `/blog/[slug]`, `/projects/archive`, `/projects/launchbook`, `/projects/ren`, `/privacy-policy`, 404.
- Header/Footer first (shared), then page by page.
- OG images (3) + JSON-LD + sitemap + robots.

### Phase 3 — Interactivity
- Islands: BlogAudioPlayer, ContactForm, FTEForm, ConsultingForm (React via `@astrojs/react`).
- Replace FadeIn/AnimatedCounter/LayoutWrapper/IntentGate with tiny inline scripts or `.astro` + IntersectionObserver; drop framer-motion.
- Verify mobile header menu, TOC scroll-spy, audio playback, form POST to `/api/contact`.

### Phase 4 — API endpoints
- `api/contact.ts`, `api/resume.ts`, `api/featured-work.ts` as `prerender=false` (or static JSON for featured-work).
- Port + smoke-test locally: contact POST (Mailgun test), resume GET (PDF bytes), featured-work GET.

### Phase 5 — Parity verification
- Route-by-route HTML diff against production (curl both, diff text/headers/status).
- Check redirects: all current URLs return 200 with no extra redirect hop (or expected 308s).
- SEO: canonical, og tags, sitemap count, robots, JSON-LD valid.
- Analytics: Rybbit script loads from `/analytics/script.js`, site id correct, events fire.
- Forms: each of 3 variants submits → email arrives.
- Audio: play a blog chunk + a work chunk from Blob.
- Resume: `/api/resume` returns PDF; `/resume` page downloads it.
- Run `node --test`, build, lint (biome or astro check).

### Phase 6 — Cutover
- Deploy preview on Vercel (`vercel --prod` only after parity).
- Env: add `PUBLIC_RYBBIT_*` to Vercel prod.
- **Domain cutover is operator-owned**: same Vercel project (`prj_9Fki7teyJkjLOJv5APMuEE682xcO`), `zacharyguerrero.com` alias moves automatically if deploying to the same project. Verify alias after deploy.
- Keep Next branch on git history for rollback; main can be switched back to old commit if needed.

## DRY review (component reuse targets)

Audit of current Next code found duplicated patterns to consolidate once, in `src/components/ui/*.astro`, and reuse everywhere:

### High-value shared primitives

| Pattern | Duplication today | New component/prop |
| --- | --- | --- |
| Back-link with arrow | 3 identical blocks (`projects/launchbook`, `projects/ren`, `blog/[slug]`) + 5 other "Back to …" one-offs | `<BackLink href="/projects" label="Back to Case Studies" />` — owns the `inline-flex items-center gap-2 text-microcopy-2 text-gray-400 hover:text-zg-teal transition-colors mb-8` class + arrow SVG |
| Page wrapper | 11× `container my-12 lg:my-16` (+ variants `my-3`, `my-24`, `min-h-[60vh]`…) | `<PageContainer size="default\|narrow\|center" />` |
| Muted text link | 9× `text-gray-400 hover:text-zg-teal transition-colors` + 3 variants with `group … duration-300 text-body-1-semibold inline-flex items-center gap-2` | `<TextLink href accent>` or shared utility class `.link-muted` in `global.css` for the plain variant; keep component for the `group` variants |
| Breadcrumb schema | `createBreadcrumbSchema([...])` called 29× across pages, each hand-writing `{name, url}` + hardcoded domain | `<Breadcrumbs trail={["Home", "Case Studies", "LaunchBook"]} />` that emits both the JSON-LD and (optionally) visible crumbs from one array; uses `SITE_URL` |
| JSON-LD wrapper | 43 `<JsonLd data={…} />` usages | `<Schema schema={…} />` at layout/page level, accepts object or array (same as jimmeadows) |
| Card surface | `group block bg-zg-dark-0 rounded-lg overflow-hidden hover:ring-2 hover:ring-zg-teal hover:shadow-xl hover:shadow-zg-teal/10 hover:-translate-y-1 transition-all duration-300` ×4 classes repeated; two more card variants | `<Card href as` or `.card-surface` utility; `<ProjectCard>` stays the domain component |
| Form input/textarea | 4× identical input class block, 3× textarea class block (same tokens, different `min-h`) | `<FormField>` / `<FormInput>` `<FormTextarea>` `<FormSelect>` primitives in `src/components/ui/`, used by all 3 forms |
| Section heading | `text-heading-4-bold mb-4` ×13, `mb-6` ×6, `text-heading-2-bold md:text-heading-1-bold mb-4` ×5, etc. | `<SectionHeading level={2|3|4} size>` — maps to the existing type scale, one `space-y` prop |
| Project/media frame | `relative aspect-video rounded-lg overflow-hidden mb-16` + `<Image fill object-cover>` repeated on hero images | `<MediaFrame src alt aspect ratio priority>` (wraps Astro `<Image>`; supports `aspect-video`, `aspect-square`) |
| Domain string | `https://zacharyguerrero.com` hardcoded in 17 files (24+ occurrences) | Import `SITE_URL` from `src/config.ts` everywhere; only `src/config.ts` defines it |
| Metadata | 11 `export const metadata` objects each re-writing title/description/openGraph | `<Layout title description ogImage>` props + `src/data/meta.ts` for repeated strings; Astro `Layout.astro` derives canonical/og from `SITE_URL` |
| Track links | 7 direct `trackExternalLinkClick(...)` calls + 9 `trackFooterNavClick` | Wrap in `<TrackedLink>` (a `<a>` that calls a tracker helper on click) or keep helper calls; component ensures consistent event names |
| Section icon list | `ServiceCard` + toolkit/process icon rows use same icon+title+desc markup | `<IconFeature icon title description>` |

### Avoid over-abstraction

- Do **not** merge `ProjectCard` / `ArchiveProjectCard` into one mega-component — they carry different data shape and layout; share only the surface utility class.
- Keep `JsonLd`/`Schema` accepting free-form object; schema builders in `src/lib/schema.ts` (`personSchema`, `websiteSchema`, `breadcrumbSchema`, `articleSchema`).
- Names: prefer the jimmeadows conventions (`Layout.astro`, `Schema.astro`, `src/components/ui/*.astro`, `src/data/*.ts`).
- Any component used once stays local to the page; promote into `ui/` only on second use.

### Migration rule

When porting a page, replace inline duplicates with the shared component immediately instead of porting the duplication. Add the shared component in the same commit that introduces its second caller.

## Risks / open questions

1. ~~Trailing slash policy~~ — decided: `ignore`, keep no-slash URLs.
2. **`@vercel/og` vs `astro-og-canvas`** — recommend keeping `@vercel/og` for pixel parity.
3. ~~framer-motion removal~~ — decided: drop framer-motion; CSS + IntersectionObserver for FadeIn/AnimatedCounter, CSS transition for mobile nav.
4. **`@react-pdf/renderer` inside Astro endpoint** — verify it bundles under the Vercel Node function (it's a server-only lib; should work in `.tsx` endpoint with `export const prerender = false`).
5. **Resume PDF prebuild** — Astro has no `prebuild`; wire `tsx scripts/generate-resume-pdf.tsx && astro build` in `build` script.
6. **Audio manifest read** — `src/lib/blog-audio.js` uses `fs` at build time; in Astro it must run in getStaticPaths/build (fine for static) — ensure not imported into client island.
7. ~~Domain rule~~ — decided: canonical www (`https://www.zacharyguerrero.com`); add www as Vercel primary domain + apex→www 301 at cutover.
8. **Dead env vars** — Umami/DB/Payload vars copied to local `.env.local` per "copy over all env vars" but not needed; prune from Vercel project after cutover if desired.

## Verification checklist (done-when)

- [ ] `astro build` succeeds clean
- [ ] `astro check` / lint passes
- [ ] `node --test` passes (ported lib tests)
- [ ] All routes return expected status (200/404) on preview
- [ ] Contact form → Mailgun email received (all 3 variants)
- [ ] `/api/resume` returns valid PDF
- [ ] Audio player plays blog + work chunks from Blob
- [ ] Rybbit script loads + event fires
- [ ] sitemap.xml lists same URLs as today
- [ ] canonical/og/title/description match production (only intended diffs)
- [ ] Vercel prod deploy + domain alias verified
