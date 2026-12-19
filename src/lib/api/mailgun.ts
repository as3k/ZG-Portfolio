import FormData from 'form-data';
import Mailgun from 'mailgun.js';

import { type ContactSubmission, formatEmailBody } from './contact-validation';

export const CONTACT_FROM = 'Portfolio Contact Form <noreply@zkg.io>';
export const CONTACT_TO = 'zack@zkg.io';

/**
 * Mailgun env config. Server-only keys are read from `import.meta.env`
 * (populated from `.env` at build/dev time) with a `process.env` fallback so
 * Vercel runtime env vars work in serverless functions. Returns null when
 * unconfigured.
 */
export function getMailgunConfig(): { apiKey: string; domain: string } | null {
  const apiKey =
    import.meta.env.MAILGUN_API_KEY || process.env.MAILGUN_API_KEY || '';
  const domain =
    import.meta.env.MAILGUN_DOMAIN || process.env.MAILGUN_DOMAIN || '';

  if (!apiKey || !domain) return null;
  return { apiKey, domain };
}

/** Send the contact email; resolves when Mailgun accepts the message. */
export async function sendContactEmail(
  submission: ContactSubmission,
): Promise<void> {
  const config = getMailgunConfig();
  if (!config) {
    throw new Error('Mailgun environment variables are not configured');
  }

  const mailgun = new Mailgun(FormData);
  const mg = mailgun.client({ username: 'api', key: config.apiKey });

  await mg.messages.create(config.domain, {
    from: CONTACT_FROM,
    to: CONTACT_TO,
    subject: `[${submission.type.toUpperCase()}] Contact from ${submission.name}`,
    text: formatEmailBody(submission),
  });
}
