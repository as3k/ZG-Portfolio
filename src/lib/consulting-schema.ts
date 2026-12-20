// Pure module: no Astro imports, no path aliases. Safe for node --test.

export type ConsultingOfferInput = {
  label: string;
  /** Single numeric price in USD (mutually exclusive with minPrice/maxPrice). */
  price?: number;
  /** Fixed-scope range, e.g. The Rewire. */
  minPrice?: number;
  maxPrice?: number;
  /** Billing unit for recurring prices, e.g. 'MONTH'. */
  unitText?: string;
};

export type ConsultingSchemaOptions = {
  siteUrl: string;
  personId: string;
};

export function createConsultingServiceSchema(
  offers: ConsultingOfferInput[],
  { siteUrl, personId }: ConsultingSchemaOptions,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${siteUrl}/consulting#service`,
    name: 'Consulting | Zachary Guerrero',
    description:
      'Product engineering consulting for B2B SaaS teams with stalled velocity and developer-built UX. The Diagnosis, The Rewire, Embedded Product Engineer.',
    url: `${siteUrl}/consulting`,
    provider: { '@id': personId },
    areaServed: { '@type': 'Country', name: 'United States' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Consulting Services',
      itemListElement: offers.map((offer) => ({
        '@type': 'Offer',
        name: offer.label,
        priceCurrency: 'USD',
        ...(offer.minPrice != null || offer.maxPrice != null
          ? {
              priceSpecification: {
                '@type': 'PriceSpecification',
                minPrice: offer.minPrice,
                maxPrice: offer.maxPrice,
                priceCurrency: 'USD',
              },
            }
          : {
              price: offer.price,
              ...(offer.unitText
                ? {
                    priceSpecification: {
                      '@type': 'PriceSpecification',
                      price: offer.price,
                      priceCurrency: 'USD',
                      unitText: offer.unitText,
                    },
                  }
                : {}),
            }),
      })),
    },
  };
}