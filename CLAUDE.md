# CLAUDE.md

Guidance for working in this repository (Astro portfolio).

## Commands

- `npm run dev` – start dev server at http://localhost:4321
- `npm run build` – create production build
- `npm run preview` – serve built app locally
- `npm run check` – Astro type/content check (`astro check`)
- `npm test` – Node test runner (`tests/*.test.ts`, `src/lib/__tests__/*.test.mjs`, `scripts/blog-audio.test.mjs`); includes the voice guard
- `npm run lint` – Biome checks (recommended before PRs)

## Architecture

Personal portfolio site built with Astro 7, React islands, and Tailwind CSS v4, deployed on `@astrojs/vercel` (static output with serverless API routes).

### Directory Structure

- `src/pages/` – Astro routes (`.astro` pages, `blog/[slug]`, `projects/[slug]`, `api/*` routes with `export const prerender = false`)
- `src/layouts/Layout.astro` – root layout: Poppins font, Header/Footer, Rybbit analytics, SEO/schema
- `src/components/` – Astro components; `src/components/islands/` holds React islands (`client:load` / `client:visible`) such as contact form, intent gate, and blog audio player
- `src/content/` – content collections (`blog`, `work`) as MDX; config in `src/content.config.ts`
- `src/lib/` – helpers: content loading, schema, email/contact, blog audio manifest, Rybbit, resume data
- `src/config.ts` – `SITE_URL` single source of truth (canonical `https://www.zacharyguerrero.com`); `astro.config.ts`, canonical tags, OG, schema, and sitemap all derive from it
- `src/styles/` – global CSS and Tailwind v4 theme tokens
- `public/` – static assets (images, audio, robots.txt, analytics script, icons)
- `tests/` – Node tests
- `docs/` – maintained project docs (blog audio, content routing, dynamic resume API, migration notes)
- `openspec/` – OpenSpec change history
- `reference/` – **read-only** archive of the previous Next.js 16 app (for comparison only; do not edit)

### Configuration

- `astro.config.ts` – Astro config (Vercel adapter, MDX, sitemap, React, Tailwind Vite plugin, `site` from `SITE_URL`)
- `.env.example` – env vars: `AUDIO_PROVIDER`, `BLOB_READ_WRITE_TOKEN`, `PUBLIC_RYBBIT_SCRIPT_URL`, `PUBLIC_RYBBIT_SITE_ID`
- Keep secrets in `.env.local`; never commit API keys or tokens.

### Deployment

- Vercel (`vercel.json` + `@astrojs/vercel`). Canonical host is `www` (`https://www.zacharyguerrero.com`); apex → www redirect happens at the host, not in code.
- Analytics: Rybbit is loaded once in `Layout.astro` from `PUBLIC_RYBBIT_SCRIPT_URL` / `PUBLIC_RYBBIT_SITE_ID`, with fallback site id `fafd29329cd3` and `/analytics/script.js`.

### Conventions

- **Voice:** reader-facing copy follows `docs/voice-and-tone.md` — first person, plain-spoken, specific, opinionated. No em dashes, no corporate language, no third-person self-reference. `tests/voice.test.ts` enforces this in CI; run `npm test` after copy changes.

- JavaScript/TypeScript + Astro components; 2-space indentation, consistent semicolons.
- Components and files PascalCase; hooks/helpers camelCase.
- Prefer Tailwind utilities; extend shared tokens in `src/styles/global.css`.
- Content is MDX/JSON-based; add blog/work frontmatter consistently.

<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->
