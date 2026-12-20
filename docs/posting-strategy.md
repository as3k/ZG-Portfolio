# Posting Strategy — Zachary Guerrero

Date: 2026-12-19. Goal: be found for design engineering + consulting + the
writing itself, on autopilot.

## The bet

Seven posts in 2026 and then silence. That is the whole problem. Search
rewards a consistent body of work and prospects trust one. The fix is not more
effort per post. It is a small repeatable cadence that survives months when
Zach is busy.

## Cadence: 2 posts a month, 1st and 15th

- **Two per month, published on the 1st and the 15th.** One deeper post
  (800–1,500 words) + one shorter note (400–700 words). The short one is the
  "working note" — a decision, a bug, a number from a real week. The long one
  is the argument.
- Never publish on a weekend. Schedule for 9am Pacific on the 1st/15th.
- When a real thing happens mid-month (a launch, a bad call, a surprising
  number), it replaces the short slot. Never skip the long slot.

## Topic clusters (the map)

Posts are not one-offs. Every post belongs to a cluster; clusters are what
rank, not posts.

| Cluster | Tag | Needs | Posts now |
|---|---|---|---|
| Design engineering as a discipline | `design-engineering` | 5 | 1 (how-i-run-feature-design) |
| AI agents in production | `ai-systems` | 5 | 1 (smart-ai-router-problem) |
| Performance as a UX metric | `performance` / `ux` | 3 | 2 (0.6s bet, ship-in-code) |
| Product design in B2B SaaS | `product-design` | 4 | 2 (one-week-redesign, feature-design) |
| Case studies as stories | `case-study` | 6 | 4 |

Rule: **never publish two cluster-less posts in a row.** The queue is ordered
so the thinnest cluster gets the next long slot. Right now the queue leads with
`design-engineering` and `ai-systems` — each one post away from flipping its
tag hub from noindex to indexed.

## The queue (next 8 slots)

1. **design-engineering** — "What a design engineer actually owns" (long).
   The argument for the role; links the process page + feature-design post.
2. **ai-systems** — "What four days of agent logs taught me about model
   routing" (short). Companion to the router post; same repo, new finding.
3. **ai-systems** — "The agent that asks before it acts" (long). Human-in-the-
   loop, from the same production system.
4. **design-engineering** — "The handoff is where good ideas die" (short).
   Ties back to the consulting pitch without pitching.
5. **performance** — "Measuring the 0.6 second bet" (long). Follow-up with
   real data.
6. **case-study** — repackage the MemberSplash story as a post (long).
7. **product-design** — "Scope is a design decision" (short). From the
   one-week redesign.
8. **design-engineering** — "Shipping code is the easy part" (long). The
   narrative essay for the role.

Every post: one idea, opened with a specific detail, ends quiet, links 2–3
other posts + 1 case study. See `docs/voice-and-tone.md`.

## Automating the cadence

### What can be automated (and what cannot)

- **Can:** date reminders, draft scaffolding, the publish gate (tests +
  build), social repost copy, queue tracking, "next slot" notification.
- **Cannot:** the writing itself. A bot writing in Zach's voice would break the
  one rule the whole site is built on. The autopilot is for *schedule and
  scaffolding*, not prose.

### The pipeline

A small local script (run by cron, no external service) lives at
`scripts/posting-autopilot.mjs`:

1. **Schedule check** (Mon/Wed/Fri): looks at `docs/posting-queue.json`, finds
   the next slot within 10 days, and if no draft file exists, writes a draft
   stub to `src/content/blog/<slug>.mdx` with a `draft: true` front-matter
   flag, the title, cluster tag, and a 3-question outline. Prints a reminder.
   Nothing publishes until Zach edits it and removes `draft: true`.
2. **Publish gate:** the existing `npm test` includes the voice guard and the
   new `tests/tags.test.ts`; a draft that keeps `draft: true` is invisible in
   the build (blog list filters drafts). The gate is already there — the
   autopilot just runs it before telling Zach "ready to publish".
3. **Social copy:** on publish, emit 2 short LinkedIn/X drafts into
   `docs/posting-queue.json` (the hook line + the link + one question). Zach
   pastes them manually. No bot accounts, no API keys.
4. **Queue health:** flags a cluster with <2 posts or a tag hub still noindexed.

### Autopilot definition of done

Zach never has to remember that it's the 1st. He gets a draft stub, an outline,
and a checklist. He writes the post; the pipeline handles the rest.

## Distribution (each post, same loop)

1. Publish on the site (RSS feeds it everywhere).
2. Post the hook to LinkedIn, link in first comment.
3. One community repost where it fits (HN, Indie Hackers, LeadDev, r/webdev,
   r/design). Only where genuinely on-topic.
4. Reply to the 3 questions the post answers — the "what would a reader ask"
   pass — and fold one answer into the post as an FAQ section if it earns it.

## Metrics

- posts shipped vs. planned (cadence compliance)
- `design-engineering` and `ai-systems` hubs indexed (the two noindex gaps)
- consulting page `areaServed` / offer views (tracked events already fire)
- inbound links (GitHub, LinkedIn, communities)

Track monthly, not weekly. The compounding is on a 6–12 month horizon.

## First action

Write post 1 ("What a design engineer actually owns") and post 2 (agent logs)
to close the two single-post hubs. Then the autopilot script has a live queue
to run against instead of a placeholder.
