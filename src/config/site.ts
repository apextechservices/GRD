/** Public address of the site. Canonicals, sitemap and share cards use it. */
export const SITE_URL = 'https://www.grdmovers.com';

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services/' },
  { label: 'About', href: '/about/' },
  { label: 'Service areas', href: '/service-areas/' },
  { label: 'Reviews', href: '/reviews/' },
  { label: 'Contact', href: '/contact/' },
] as const;

export const footerNav = [
  ...nav,
  { label: 'Moving checklist', href: '/moving-checklist/' },
  { label: 'Get a quote', href: '/quote/' },
] as const;
