---
name: Voice: Edit
description: Read a page or section of copy and rewrite anything boring, hedged, or off-voice until it sounds like Zachary talking.
category: Voice
tags: [voice, copy, editing]
---

# Voice Edit Pass

Review reader-facing copy against `docs/voice-and-tone.md` and rewrite the boring parts.

**Use when**
- A page, section, or blog post was written or changed and needs a read.
- Copy feels generic, hedged, or like a brochure.
- Before shipping any reader-facing change (home, about, projects, process, consulting, now, blog, case study copy).

**Steps**

1. Read `docs/voice-and-tone.md` first. The register is: warm, conversational, specific, opinionated, direct. First person. No em dashes, no corporate words, no hedging.
2. Read the target copy (file or section) and answer three questions per block:
   - **Would I say this out loud to a person across the table?** If no, rewrite it.
   - **Would I yawn saying it?** If yes, it is boring. Rewrite it.
   - **Is there a specific detail (name, number, decision) in the opening sentence?** If no, lead with one.
3. For each flagged block, rewrite it. Keep the facts identical. Do not invent claims, numbers, or stories. Do not soften or remove a real, defensible point.
4. Apply the red-flag list: no *leverage/synergy/best-in-class/robust solutions/stakeholder alignment*, no em dashes, no exclamation marks, no "I strive to" hedging, no explaining the obvious.
5. Run `npm test` (the voice guard catches mechanical slips) and `npm run check` if Astro pages changed.
6. Show the diff and say what changed and why, in one line per item.

**Do not**
- Rewrite metadata titles, alt text, or labels (`| Zachary Guerrero`, `name:`) — those are not voice.
- Change factual claims or project outcomes.
- Add em dashes back. Use a period or a comma.
