import { absoluteUrl, SITE_NAME, SITE_TITLE, SITE_URL } from '@/config';

export { createBlogPostingSchema, type BlogPostingSchema } from './blog-schema';

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PROFILE_ID = `${SITE_URL}/#professional-profile`;

export const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Zachary Guerrero',
  givenName: 'Zachary',
  familyName: 'Guerrero',
  jobTitle: 'Design Engineer',
  description: 'Design Engineer and UX Engineer working across product design, frontend engineering, and systems thinking.',
  url: SITE_URL,
  email: 'zack@zkg.io',
  image: `${SITE_URL}/images/zg-coffee-ride-profile-photo.webp`,
  sameAs: ['https://linkedin.com/in/zacharyafguerrero', 'https://github.com/as3k'],
  knowsAbout: [
    'UX Design',
    'UX Engineering',
    'Design Engineering',
    'Product Design',
    'User Interface Design',
    'Design Systems',
    'React',
    'Next.js',
    'Front-End Development',
    'B2B SaaS',
  ],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Riverside',
    addressRegion: 'CA',
    addressCountry: 'US',
  },
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_TITLE,
  url: SITE_URL,
  description:
    'Portfolio of Zachary Guerrero, a Design Engineer and UX Engineer working across product design, frontend engineering, and systems thinking.',
  publisher: { '@id': PERSON_ID },
  inLanguage: 'en-US',
};

export const professionalProfileSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': PROFILE_ID,
  name: SITE_TITLE,
  url: SITE_URL,
  description:
    'Portfolio of Zachary Guerrero, a Design Engineer and UX Engineer working across product design, frontend engineering, and systems thinking.',
  mainEntity: { '@id': PERSON_ID },
};

export type BreadcrumbItem = { name: string; url: string };

export function createBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

type WorkMeta = {
  title: string;
  excerpt: string;
  heroImage: string;
  tags?: string[];
  category?: string;
  client?: string;
};

export function createCaseStudySchema(work: { slug: string; meta: WorkMeta }) {
  const url = absoluteUrl(`/projects/${work.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': url,
    name: work.meta.title,
    description: work.meta.excerpt,
    url,
    image: `${SITE_URL}${work.meta.heroImage}`,
    author: { '@id': PERSON_ID },
    creator: { '@id': PERSON_ID },
    keywords: work.meta.tags?.join(', ') || work.meta.category,
    about: { '@type': 'Thing', name: work.meta.category },
    provider: work.meta.client ? { '@type': 'Organization', name: work.meta.client } : undefined,
  };
}

export function createCollectionPageSchema(projects: { slug: string; meta: { title: string } }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': absoluteUrl('/projects'),
    name: 'Design Engineering Case Studies | Zachary Guerrero',
    description:
      'Design engineering case studies by Zachary Guerrero, spanning B2B SaaS, enterprise UX, infrastructure, and independent product work.',
    url: absoluteUrl('/projects'),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: absoluteUrl(`/projects/${project.slug}`),
        name: project.meta.title,
      })),
    },
    author: { '@id': PERSON_ID },
  };
}

export const aboutPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  '@id': absoluteUrl('/about'),
  name: 'About Zachary Guerrero',
  description:
    'Learn about Zachary Guerrero, a Design Engineer and UX Engineer with experience in product design, design systems, and frontend development.',
  url: absoluteUrl('/about'),
  mainEntity: { '@id': PERSON_ID },
};

export const contactPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  '@id': absoluteUrl('/lets-talk'),
  name: 'Contact Zachary Guerrero',
  description:
    'Contact Zachary Guerrero about Design Engineer, UX Engineer, product design, or product engineering opportunities.',
  url: absoluteUrl('/lets-talk'),
  mainEntity: { '@id': PERSON_ID },
};

export function createFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

export function createHowToSchema(steps: { title: string; body: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': absoluteUrl('/process'),
    name: 'From Concept to Production',
    description: 'How Zachary Guerrero connects research, interaction design, implementation, and iteration.',
    url: absoluteUrl('/process'),
    step: steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.title,
      text: step.body,
    })),
    author: { '@id': PERSON_ID },
  };
}

export const personId = PERSON_ID;
export const siteName = SITE_NAME;
