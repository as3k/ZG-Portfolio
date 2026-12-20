/**
 * Static RSS 2.0 feed for the blog. Written by hand (no `@astrojs/rss`
 * dependency) because the feed only needs title/link/guid/description/pubDate.
 * `@astrojs/rss` is not installed and this slice does not add dependencies.
 */
import type { APIRoute } from 'astro';
import { getAllPosts } from '../../lib/content-astro';
import { absoluteUrl, SITE_TITLE } from '../../config';

const CHANNEL_TITLE = `Blog | ${SITE_TITLE}`;
const CHANNEL_DESCRIPTION =
  'Field notes on design, development, and building better products.';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const posts = await getAllPosts();

  const items = posts
    .map((post) => {
      const link = absoluteUrl(`/blog/${post.slug}`);
      const title = escapeXml(post.meta.title);
      const description = escapeXml(post.meta.excerpt);
      const pubDate = new Date(post.meta.date).toUTCString();
      return [
        '    <item>',
        `      <title>${title}</title>`,
        `      <link>${link}</link>`,
        `      <guid>${link}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${description}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    `    <title>${escapeXml(CHANNEL_TITLE)}</title>`,
    `    <link>${absoluteUrl('/blog')}</link>`,
    `    <description>${escapeXml(CHANNEL_DESCRIPTION)}</description>`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};