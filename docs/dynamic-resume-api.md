# Dynamic Resume Generation API

This API renders resume PDFs on demand from resume data — the default resume (`GET`) or a tailored resume payload (`POST`).

## Setup

No extra service is required: PDFs are rendered in-process with `@react-pdf/renderer` and returned directly in the response.

`scripts/generate-resume-pdf.tsx` can also generate a static PDF file from the project root.

## Workflow

1. **Tailor the resume data** — start from `src/lib/resume-data.js` (`resumeData`) and adjust summary, skills, and experience order for the role.
2. **POST the tailored data** to `/api/resume` and save the returned PDF.
3. Optionally include the cover letter and fit analysis in your own notes; the API only renders the resume itself.

## API Endpoints

### `GET /api/resume`

Renders the default resume from `src/lib/resume-data.js`.

- `?inline=true` serves the PDF inline instead of as an attachment (`Content-Disposition: inline`).
- Returns `Content-Type: application/pdf`, filename `Zachary-Guerrero-Resume.pdf`.

### `POST /api/resume`

Renders a PDF from a custom resume payload (same shape as `resumeData`).

**Request Body** (JSON — the `resumeData` object itself):

```json
{
  "name": "Zachary Guerrero",
  "title": "Senior Product Designer",
  "location": "Riverside, California",
  "phone": "(702) 469-5962",
  "phoneHref": "tel:+17024695962",
  "email": "zack@zkg.io",
  "website": "zacharyguerrero.com",
  "websiteHref": "https://zacharyguerrero.com",
  "summary": "Tailored summary emphasizing relevant experience...",
  "skills": ["Skill 1", "Skill 2", "Skill 3"],
  "experience": [
    {
      "company": "Company Name",
      "location": "City, State",
      "date": "MM/YYYY - Present",
      "title": "Job Title",
      "bullets": ["Achievement or responsibility 1", "Achievement or responsibility 2"]
    }
  ],
  "education": {
    "degree": "Degree Name",
    "school": "School Name",
    "location": "City, State"
  }
}
```

**Required Fields in `resumeData`:**
- `name`, `title`, `location`, `phone`, `phoneHref`, `email`, `website`, `websiteHref`
- `summary` (string)
- `skills` (array of strings, must not be empty)
- `experience` (array of objects, must not be empty)
  - Each experience: `company`, `date`, `title`, `bullets` (array)
- `education` (object with `degree`, `school`, `location`)

**Success (200):** `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="Custom-Resume.pdf"` — the PDF bytes are the response body.

**Error (400):**

```json
{ "error": "Invalid resume data" }
```

## Usage Example

```bash
curl -X POST https://www.zacharyguerrero.com/api/resume \
  -H 'Content-Type: application/json' \
  -d @tailored-resume.json \
  -o tailored-resume.pdf
```

## Notes

- Routes are Vercel serverless functions (`export const prerender = false`) and are not cached.
- Validation lives in `src/lib/api/resume-pdf.ts` (rendering) and the route handler; invalid payloads return 400.
- Keep tailored payloads in your own files or notes — nothing is stored server-side.
