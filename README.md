# Zachary Guerrero Portfolio (Astro)

Personal portfolio built with Astro 7, React islands, and Tailwind CSS v4. Deployed on Vercel via `@astrojs/vercel`.

## Prerequisites

- Node.js 22.23.4+
- npm

## Setup

```bash
npm install
```

Copy `.env.example` to `.env.local` and fill in values for local development.

## Commands

- `npm run dev` – start the dev server at http://localhost:4321
- `npm run build` – create a production build
- `npm run preview` – serve the built app locally
- `npm run check` – run `astro check` (types and content)
- `npm test` – run the Node test suite
- `npm run lint` – run Biome checks

## Project Notes

- `src/config.ts` `SITE_URL` is the single source of truth for the domain. Canonical host is `www` (`https://www.zacharyguerrero.com`).
- `reference/` holds the archived Next.js 16 version of this site. Treat it as read-only and make changes in the root Astro app.
- Content lives in `src/content/blog` and `src/content/work` as MDX.
