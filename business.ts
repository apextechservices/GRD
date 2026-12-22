/**
 * Single source of truth for every GRD business fact shown on the site.
 * Change a value here and it updates the pages, footer, structured data and emails.
 *
 * Where each fact came from, and what the owner still has to confirm,
 * is recorded in docs/BUSINESS-FACTS.md.
 */
export const business = {
  name: 'GRD Moving and Storage',
  shortName: 'GRD',

  phone: { display: '437-986-6009', tel: '+14379866009' },

  /** Set `enabled: false` to remove WhatsApp from the whole site. */
  whatsapp: { enabled: true, url: 'https://wa.me/14379866009' },

  /** Set to '' to hide email everywhere. */
  email: 'info@grdmovers.com',

  address: {
    street: '7276 Collett Rd',
    city: 'Mississauga',
    region: 'ON',
    postalCode: 'L4T 2H7',
    country: 'CA',
  },
  geo: { lat: 43.7095264, lng: -79.649432 },

  hours: {
    display: '8 am to 8 pm, seven days a week',
    short: '8 am to 8 pm, daily',
    note: 'Holiday hours can differ, so call ahead.',
    opens: '08:00',
    closes: '20:00',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },

  links: {
    facebook: 'https://www.facebook.com/profile.php?id=61580741603604',
    facebookReviews: 'https://www.facebook.com/profile.php?id=61580741603604&sk=reviews',
    google: 'https://www.google.com/maps?cid=13089453254106289160',
    directions:
      'https://www.google.com/maps/dir/?api=1&destination=7276+Collett+Rd%2C+Mississauga%2C+ON+L4T+2H7',
    mapEmbed:
      'https://www.google.com/maps?q=7276+Collett+Rd,+Mississauga,+ON+L4T+2H7&z=14&output=embed',
  },

  /** Read by hand from the public profiles. Update both number and date together. */
  rating: {
    google: { value: 4.9, count: 112, fiveStar: 108 },
    facebook: { recommend: '100%', count: 9 },
    asOf: '22 December 2026',
  },
} as const;

export const addressLine = `${business.address.street}, ${business.address.city}, ${business.address.region} ${business.address.postalCode}`;

/**
 * Real openings, shown in the home page card. Leave `text` empty to hide the line.
 * Only fill it in from GRD's actual calendar, for example '3 dates left in January'.
 * The line removes itself after `until` (YYYY-MM-DD), so it can't go stale.
 */
export const availability: { text: string; until: string } = { text: '', until: '' };

/**
 * Service area as GRD publishes it on its own Facebook page and posters.
 * x / y are positions on the map drawing in src/components/AreaMap.astro.
 */
export const areas = [
  { name: 'Mississauga', region: 'peel', x: 361, y: 419, anchor: 'end' },
  { name: 'Brampton', region: 'peel', x: 271, y: 270, anchor: 'end' },
  { name: 'Toronto', region: 'toronto', x: 558, y: 352, anchor: 'start' },
  { name: 'Etobicoke', region: 'toronto', x: 420, y: 362, anchor: 'start' },
  { name: 'Scarborough', region: 'toronto', x: 653, y: 227, anchor: 'start' },
  { name: 'Vaughan', region: 'york', x: 471, y: 161, anchor: 'end' },
  { name: 'Richmond Hill', region: 'york', x: 515, y: 112, anchor: 'end' },
  { name: 'Markham', region: 'york', x: 593, y: 140, anchor: 'start' },
  { name: 'Ajax', region: 'york', x: 833, y: 146, anchor: 'middle' },
  { name: 'Oakville', region: 'halton', x: 327, y: 547, anchor: 'end' },
  { name: 'Burlington', region: 'halton', x: 243, y: 695, anchor: 'end' },
  { name: 'Milton', region: 'halton', x: 184, y: 493, anchor: 'end' },
  { name: 'Hamilton', region: 'halton', x: 189, y: 768, anchor: 'end' },
] as const;
