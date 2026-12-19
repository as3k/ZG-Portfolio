import type { APIRoute } from 'astro';
import {
  isHoneypotFilled,
  validateSubmission,
} from '../../lib/api/contact-validation';
import {
  getMailgunConfig,
  sendContactEmail,
} from '../../lib/api/mailgun';

export const prerender = false;

function json(body: unknown, status: number = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    if (!getMailgunConfig()) {
      console.error('Mailgun environment variables are not configured');
      return json(
        { success: false, message: 'Email service not configured.' },
        500,
      );
    }

    const body = await request.json();

    // Hidden from people, but commonly populated by basic form bots. Respond
    // with the normal success shape so the endpoint does not advertise the
    // control.
    if (isHoneypotFilled(body)) {
      return json({ success: true, message: 'Email sent successfully!' });
    }

    const submission = validateSubmission(body);
    if (!submission) {
      return json(
        {
          success: false,
          message: 'Please provide a valid name, email, and message.',
        },
        400,
      );
    }

    await sendContactEmail(submission);

    return json({ success: true, message: 'Email sent successfully!' });
  } catch (error) {
    console.error('Error sending email:', error);
    return json({ success: false, message: 'Failed to send email.' }, 500);
  }
};
