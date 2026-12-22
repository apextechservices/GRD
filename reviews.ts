import { business } from '../config/business';

/**
 * Real public reviews only.
 *
 * `summary` is our own paraphrase of a public review, never a quotation.
 * `quote` is for word-for-word text. Add one only when the customer or the
 * owner has approved it: paste it exactly, set `quote`, and the site shows it
 * as a quotation instead of the summary.
 */
export interface Review {
  id: string;
  name: string;
  source: 'Google' | 'Facebook';
  url: string;
  when: string;
  tag: string;
  summary: string;
  quote?: string;
}

const google = { source: 'Google' as const, url: business.links.google };

export const reviews: Review[] = [
  {
    id: 'yashfeen', name: 'Yashfeen Asif', ...google, when: 'December 2026', tag: 'Furniture care',
    summary: 'Says the crew wrapped every piece of furniture, took it apart and put it back together, and worked quickly from start to finish.',
  },
  {
    id: 'suhas', name: 'Suhas Patil', ...google, when: 'November 2026', tag: 'Etobicoke to Mississauga',
    summary: 'Thanks Amrit and the team for a home move that felt much easier than expected, with belongings handled carefully throughout.',
  },
  {
    id: 'ali', name: 'Ali Sajjad', ...google, when: 'November 2026', tag: 'Price and communication',
    summary: 'Describes a punctual crew, fair pricing and clear communication, with everything arriving undamaged.',
  },
  {
    id: 'himanshu', name: 'Himanshu Sachdeva', ...google, when: 'November 2026', tag: 'Organization',
    summary: 'Found the move smooth and well organized, and the team friendly, on time and careful with belongings.',
  },
  {
    id: 'ghardeep', name: 'Ghardeep Ahluwalia', ...google, when: 'October 2026', tag: 'Fragile items',
    summary: 'Points to secure packing, attention to detail and care with fragile pieces, plus efficient loading and unloading.',
  },
];

/** The one word-for-word excerpt on the site. */
export const featured = {
  name: 'Saheb Purba',
  source: 'Facebook',
  when: 'February 2026',
  url: business.links.facebookReviews,
  quote: 'Very professional and friendly movers, they worked very fast',
};

/** Topics Google lists on GRD's profile, with how many reviews mention each. */
export const topics = [
  { label: 'Stress-free move', count: 18 },
  { label: 'Smooth process', count: 11 },
  { label: 'Reliable movers', count: 7 },
  { label: 'Respectful staff', count: 6 },
  { label: 'No damage', count: 5 },
  { label: 'Efficient work', count: 5 },
];

export const reviewsById = (ids: string[]) => ids.map((id) => reviews.find((r) => r.id === id)!);
