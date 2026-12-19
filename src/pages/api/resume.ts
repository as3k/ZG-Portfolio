import type { APIRoute } from 'astro';

import { renderResumePdf } from '../../lib/api/resume-pdf';

export const prerender = false;

const DEFAULT_FILENAME = 'Zachary-Guerrero-Resume.pdf';

function pdfResponse(buffer: Uint8Array, filename: string, inline: boolean): Response {
  // Uint8Array<ArrayBufferLike> is not assignable to BodyInit under TS 5.7+
  // lib types; the bytes themselves are valid response bodies.
  return new Response(buffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${filename}"`,
    },
  });
}

export const GET: APIRoute = async ({ request }) => {
  const inline =
    new URL(request.url).searchParams.get('inline') === 'true';
  const buffer = await renderResumePdf();
  return pdfResponse(buffer, DEFAULT_FILENAME, inline);
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const customData = await request.json();
    const buffer = await renderResumePdf(customData);
    return pdfResponse(buffer, 'Custom-Resume.pdf', false);
  } catch (_error) {
    return new Response(JSON.stringify({ error: 'Invalid resume data' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
