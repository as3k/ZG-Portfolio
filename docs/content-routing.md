# MDX Content and Routing

Guidance for structuring MDX content for work (case studies) and blog (articles) in the Astro app, and how routes map those files.

## Content layout

- `src/content/work/*.mdx` for case studies; one file per project with frontmatter (title, excerpt, category, tags, heroImage, status, order).
- `src/content/blog/*.mdx` for articles; same frontmatter shape (title, slug, date, excerpt, heroImage, tags, readingTime).
- Slugs use the filename without `.mdx`, lowercase-kebab (example: `redesign-metrics.mdx`).
- Schemas are defined in `src/content.config.ts` (Astro content collections, `glob` loader + Zod schemas) with shared helpers in `src/content-schemas.ts`.

## MDX rendering setup

- MDX is handled by `@astrojs/mdx` (configured in `astro.config.ts`); collections are declared in `src/content.config.ts` and rendered via `entry.render()` in `[slug].astro` pages.
- Markdown/MDX styling comes from `@tailwindcss/typography` (`prose`) plus project overrides in `src/styles/global.css`.
- Content helpers live in `src/lib/content-astro.ts` (loaders) and `src/lib/content.js` (frontmatter helpers for cards/filters).

## Routing (Astro file-based)

- `/projects` → `src/pages/projects/index.astro` lists case studies from `src/content/work` via `getProjectsPageProjects()` / `getArchivedProjects()`.
- `/projects/[slug]` → `src/pages/projects/[slug].astro` renders a case study with `getStaticPaths()` over the work collection.
- `/blog` → `src/pages/blog/index.astro` lists articles from `src/content/blog`.
- `/blog/[slug]` → `src/pages/blog/[slug].astro` renders a single article, with `getStaticPaths()` over the blog collection.
- Static output is prerendered at build time (`build.format: 'directory'`, `trailingSlash: 'never'`).

## Routing flow

- `/projects/hemet-towing` → `getStaticPaths()` resolves the slug from the work collection → page renders the entry's MDX body and metadata.
- `/blog/ship-in-code` → same pattern with the blog collection.
- Index pages map over the collection helpers to render cards that link to their `[slug]` routes.

## Adding content

1. Add a new `.mdx` file under `src/content/blog/` or `src/content/work/` with valid frontmatter matching `src/content.config.ts`.
2. Put the cover at `public/images/blog/<slug>.webp` (1080×675) or `public/images/projects/...` and reference it in `heroImage`.
3. Run `npm run check` and `npm run build`.
