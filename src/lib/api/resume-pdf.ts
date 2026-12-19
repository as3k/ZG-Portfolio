import { renderToBuffer } from '@react-pdf/renderer';
import { createElement } from 'react';

import { ResumePDF } from '../../components/ResumePDF.jsx';

export type ResumeData = Parameters<typeof ResumePDF>[0]['data'];

/**
 * Render the resume to a PDF buffer. Uses `createElement` (not JSX) because
 * Astro API endpoints are `.ts` files, which do not compile JSX.
 */
export async function renderResumePdf(
  data?: ResumeData,
): Promise<Buffer> {
  const element =
    data === undefined ? createElement(ResumePDF, {}) : createElement(ResumePDF, { data });
  const buffer = await renderToBuffer(element as Parameters<typeof renderToBuffer>[0]);
  return Buffer.from(buffer);
}
