import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import {
  type ContactSubmissionInput,
  formatEmailBody,
  isHoneypotFilled,
  validateSubmission,
} from '../src/lib/api/contact-validation.ts';

const base: ContactSubmissionInput = {
  type: 'general',
  name: 'Jane Doe',
  email: 'jane@example.com',
  message: 'Hello there',
};

test('validateSubmission accepts a valid general submission', () => {
  const result = validateSubmission(base);
  assert.ok(result);
  assert.equal(result.type, 'general');
  assert.equal(result.name, 'Jane Doe');
  assert.equal(result.email, 'jane@example.com');
});

test('validateSubmission rejects missing name, bad email, or empty general message', () => {
  assert.equal(validateSubmission({ ...base, name: '' }), null);
  assert.equal(validateSubmission({ ...base, email: 'not-an-email' }), null);
  assert.equal(validateSubmission({ ...base, message: '' }), null);
});

test('validateSubmission falls back to general for unknown type', () => {
  const result = validateSubmission({ ...base, type: 'spam' });
  assert.ok(result);
  assert.equal(result.type, 'general');
});

test('validateSubmission requires stalling for consulting type', () => {
  const consulting = { ...base, type: 'consulting', stalling: 'traffic' };
  const result = validateSubmission(consulting);
  assert.ok(result);
  assert.equal(result.stalling, 'traffic');
  assert.equal(validateSubmission({ ...consulting, stalling: '' }), null);
});

test('validateSubmission strips newlines from name and truncates fields', () => {
  const result = validateSubmission({
    ...base,
    name: 'Jane\r\nDoe',
    company: 'x'.repeat(500),
  });
  assert.ok(result);
  assert.equal(result.name, 'Jane Doe');
  assert.equal(result.company.length, 200);
});

test('honeypot detection', () => {
  assert.equal(isHoneypotFilled({ website: '' }), false);
  assert.equal(isHoneypotFilled({ website: 'http://spam.example' }), true);
  assert.equal(isHoneypotFilled({}), false);
});

test('formatEmailBody renders general/fte/consulting bodies', () => {
  const general = validateSubmission(base);
  assert.ok(general);
  assert.match(formatEmailBody(general), /TYPE: General\n\nName: Jane Doe/);

  const fte = validateSubmission({
    ...base,
    type: 'fte',
    company: 'Acme',
    role: 'Eng',
  });
  assert.ok(fte);
  assert.match(formatEmailBody(fte), /TYPE: Full-Time Hire\n\nName: Jane Doe/);

  const consulting = validateSubmission({
    ...base,
    type: 'consulting',
    stalling: 'no time',
    teamSize: '10',
  });
  assert.ok(consulting);
  const body = formatEmailBody(consulting);
  assert.match(body, /TYPE: Consulting/);
  assert.match(body, /Team Size: 10/);
  assert.match(body, /What's stalling:\nno time/);
});
