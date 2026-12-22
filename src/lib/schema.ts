import { areas, business } from '../config/business';
import { SITE_URL } from '../config/site';

const abs = (path: string) => new URL(path, SITE_URL).href;
const BUSINESS_ID = abs('/#business');

/**
 * No aggregateRating on purpose: Google doesn't allow a business to mark up
 * reviews about itself that were collected on another platform.
 */
export const movingCompany = {
  '@type': 'MovingCompany',
  '@id': BUSINESS_ID,
  name: business.name,
  url: abs('/'),
  telephone: business.phone.tel,
  ...(business.email ? { email: business.email } : {}),
  image: abs('/og.jpg'),
  logo: abs('/icon-512.png'),
  address: {
    '@type': 'PostalAddress',
    streetAddress: business.address.street,
    addressLocality: business.address.city,
    addressRegion: business.address.region,
    postalCode: business.address.postalCode,
    addressCountry: business.address.country,
  },
  geo: { '@type': 'GeoCoordinates', latitude: business.geo.lat, longitude: business.geo.lng },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: business.hours.days,
    opens: business.hours.opens,
    closes: business.hours.closes,
  },
  areaServed: areas.map((a) => ({ '@type': 'City', name: `${a.name}, Ontario` })),
  hasMap: business.links.google,
  sameAs: [business.links.facebook, business.links.google],
};

export const website = {
  '@type': 'WebSite',
  '@id': abs('/#website'),
  url: abs('/'),
  name: business.name,
  inLanguage: 'en-CA',
  publisher: { '@id': BUSINESS_ID },
};

export const serviceSchema = (name: string, description: string, path: string) => ({
  '@type': 'Service',
  name,
  serviceType: name,
  description,
  url: abs(path),
  provider: { '@id': BUSINESS_ID },
  areaServed: areas.map((a) => ({ '@type': 'City', name: `${a.name}, Ontario` })),
});

export const breadcrumbSchema = (items: { label: string; href: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: abs(c.href) })),
});

export const faqSchema = (items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});
