import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createConsultingServiceSchema } from '../src/lib/consulting-schema.ts';

const siteUrl = 'https://www.zacharyguerrero.com';
const personId = `${siteUrl}/#person`;

const offers = [
  { label: 'The Diagnosis', price: 2500, anchor: 'diagnosis' },
  { label: 'The Rewire', minPrice: 9500, maxPrice: 14000, anchor: 'rewire' },
  { label: 'Embedded Product Engineer', price: 6500, unitText: 'MONTH', anchor: 'embedded' },
];

const schema = createConsultingServiceSchema(offers, { siteUrl, personId });

test('ProfessionalService schema with person provider and consulting url', () => {
  assert.equal(schema['@type'], 'ProfessionalService');
  assert.ok(String(schema.provider['@id']).endsWith('/#person'));
  assert.equal(schema.url, `${siteUrl}/consulting`);
  assert.ok(schema.areaServed, 'areaServed missing');
});

test('Offer catalog lists all three offers with prices', () => {
  const items = schema.hasOfferCatalog.itemListElement;
  assert.equal(items.length, 3);
  assert.deepEqual(
    items.map((offer: { name: string }) => offer.name),
    ['The Diagnosis', 'The Rewire', 'Embedded Product Engineer'],
  );
  const all = JSON.stringify(schema);
  assert.ok(all.includes('2500'), 'price 2500 missing');
  assert.ok(all.includes('9500'), 'price 9500 missing');
  assert.ok(all.includes('6500'), 'price 6500 missing');
});