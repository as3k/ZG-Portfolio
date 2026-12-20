/**
 * Pure BlogPosting JSON-LD builder. Lives separately from `schema.ts` so
 * plain-Node tests (which cannot resolve the `@/config` alias) can import it
 * directly; `schema.ts` re-exports it for Astro pages.
 */
type BlogPostingInput = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  heroImage?: string;
  tags?: string[];
};

type BlogPostingOpts = {
  siteUrl: string;
  personId: string;
  wordCount: number;
};

export function createBlogPostingSchema(
  post: BlogPostingInput,
  { siteUrl, personId, wordCount }: BlogPostingOpts,
) {
  const url = `${siteUrl}/blog/${post.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': url,
    headline: post.title,
    description: post.excerpt,
    mainEntityOfPage: url,
    url,
    image: post.heroImage ? `${siteUrl}${post.heroImage}` : undefined,
    author: { '@id': personId },
    publisher: { '@id': personId },
    datePublished: post.date,
    dateModified: post.date,
    keywords: post.tags?.join(', ') || undefined,
    wordCount,
  };
}

export type BlogPostingSchema = ReturnType<typeof createBlogPostingSchema>;