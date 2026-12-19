/**
 * Pure validation/formatting for the contact form. Ported 1:1 from the old
 * Next route (`src/app/api/contact/route.js`) so the JSON contract and email
 * body stay byte-identical. Kept free of Astro/Node-only imports so it can be
 * unit-tested with `node --experimental-strip-types`.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TYPES = new Set(['general', 'fte', 'consulting']);

/** Raw contact payload as posted by the form (plus honeypot field). */
export type ContactSubmissionInput = {
  type?: unknown;
  name?: unknown;
  email?: unknown;
  message?: unknown;
  stalling?: unknown;
  company?: unknown;
  role?: unknown;
  companyUrl?: unknown;
  teamSize?: unknown;
  offerInterest?: unknown;
  timeline?: unknown;
  website?: unknown;
};

export type ContactSubmission = {
  type: 'general' | 'fte' | 'consulting';
  name: string;
  email: string;
  message: string;
  company: string;
  role: string;
  companyUrl: string;
  teamSize: string;
  stalling: string;
  offerInterest: string;
  timeline: string;
};

function cleanString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

/**
 * Returns a normalized submission, or null when the payload is invalid
 * (missing/invalid name+email, or a missing field required by the chosen
 * form type).
 */
export function validateSubmission(
  data: ContactSubmissionInput,
): ContactSubmission | null {
  const type = ALLOWED_TYPES.has(data.type as string)
    ? (data.type as ContactSubmission['type'])
    : 'general';
  const name = cleanString(data.name, 120).replace(/[\r\n]+/g, ' ');
  const email = cleanString(data.email, 254);
  const message = cleanString(data.message, 5000);
  const stalling = cleanString(data.stalling, 5000);

  if (!name || !EMAIL_PATTERN.test(email)) return null;
  if (type === 'general' && !message) return null;
  if (type === 'consulting' && !stalling) return null;

  return {
    type,
    name,
    email,
    message,
    company: cleanString(data.company, 200),
    role: cleanString(data.role, 200),
    companyUrl: cleanString(data.companyUrl, 2048),
    teamSize: cleanString(data.teamSize, 50),
    stalling,
    offerInterest: cleanString(data.offerInterest, 100),
    timeline: cleanString(data.timeline, 100),
  };
}

/** Honeypot field: hidden from people, commonly filled by basic form bots. */
export function isHoneypotFilled(data: { website?: unknown }): boolean {
  return cleanString(data.website, 2048) !== '';
}

export function formatEmailBody(data: ContactSubmission): string {
  const {
    type,
    name,
    email,
    message,
    company,
    role,
    companyUrl,
    teamSize,
    stalling,
    offerInterest,
    timeline,
  } = data;

  if (type === 'fte') {
    return `TYPE: Full-Time Hire

Name: ${name}
Email: ${email}
Company: ${company || '—'}
Role: ${role || '—'}

Message:
${message}`.trim();
  }

  if (type === 'consulting') {
    return `TYPE: Consulting

Name: ${name}
Email: ${email}
Company URL: ${companyUrl || '—'}
Team Size: ${teamSize || '—'}
Offer Interest: ${offerInterest || '—'}
Timeline: ${timeline || '—'}

What's stalling:
${stalling || '—'}`.trim();
  }

  return `TYPE: General

Name: ${name}
Email: ${email}

Message:
${message}`.trim();
}
