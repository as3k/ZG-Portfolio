#!/usr/bin/env node
/**
 * Posting autopilot — schedule and scaffolding, never prose.
 *
 * Reads `docs/posting-queue.json` and, for the next slot inside the reminder
 * window, writes a draft stub in `src/content/blog/<slug>.mdx` with
 * `draft: true` so it never ships until Zach edits it and flips the flag.
 * Prints the cluster health (posts per tag) so thin hubs stay visible.
 *
 * Usage: node scripts/posting-autopilot.mjs [--days=10] [--dry-run]
 * Run from cron: `0 9 * * 1,3,5 cd <repo> && node scripts/posting-autopilot.mjs`
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const repo = path.resolve(import.meta.dirname, '..');
const queuePath = path.join(repo, 'docs/posting-queue.json');
const blogDir = path.join(repo, 'src/content/blog');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const daysArg = args.find((a) => a.startsWith('--days='));
const windowDays = daysArg ? parseInt(daysArg.split('=')[1], 10) : 10;

const today = new Date();
const queue = JSON.parse(fs.readFileSync(queuePath, 'utf8'));

const within = (iso) => {
  const d = new Date(`${iso}T09:00:00-08:00`);
  const diff = (d - today) / 86_400_000;
  return diff >= -1 && diff <= windowDays;
};

const next = queue.queue.find((slot) => slot.status === 'planned' && within(slot.date));
if (!next) {
  console.log(`No slot due within ${windowDays} days.`);
} else {
  const file = path.join(blogDir, `${next.slug}.mdx`);
  if (fs.existsSync(file)) {
    console.log(`Slot ${next.slot} (${next.date}) draft already exists: ${path.relative(repo, file)}`);
  } else {
    const stub = `---
title: "${next.title}"
slug: "${next.slug}"
date: "${next.date}"
excerpt: ""
heroImage: "/images/blog/${next.slug}.webp"
tags: ["${next.tag}"]
readingTime: "5 min"
draft: true
---

<!-- Outline: 1) the specific detail that opens the piece  2) the call that was
made and why  3) the outcome. Keep the facts, drop the filler.
Voice: docs/voice-and-tone.md. Put the cover at /images/blog/${next.slug}.webp
(1080x675 WebP). Remove draft: true when ready. -->
`;
    if (!dryRun) fs.writeFileSync(file, stub);
    console.log(`${dryRun ? '[dry-run] ' : ''}Wrote draft stub for slot ${next.slot}: ${next.date} — ${next.title}`);
    next.status = dryRun ? next.status : 'drafted';
    if (!dryRun) fs.writeFileSync(queuePath, `${JSON.stringify(queue, null, 2)}\n`);
  }
}

// Cluster health: posts per tag, flag anything still under the 2-post hub floor.
const counts = {};
for (const name of fs.readdirSync(blogDir)) {
  if (!name.endsWith('.mdx')) continue;
  const { data } = matter(fs.readFileSync(path.join(blogDir, name), 'utf8'));
  if (data.draft) continue;
  for (const tag of data.tags ?? []) counts[tag] = (counts[tag] ?? 0) + 1;
}
const thin = Object.entries(counts).filter(([, n]) => n < 2);
console.log(
  thin.length
    ? `Thin tags (noindexed hubs): ${thin.map(([t, n]) => `${t}(${n})`).join(', ')}`
    : 'All tags have 2+ posts.',
);
