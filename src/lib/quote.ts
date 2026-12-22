/**
 * The quote request, defined once. The browser form and the server both
 * validate with these rules, so they can't drift apart.
 */
import * as z from 'zod/mini';

export const options = {
  moveType: { home: 'A home', office: 'An office or business', storage: 'Into or out of storage', items: 'A few items' },
  property: { house: 'House or townhouse', condo: 'Condominium', apartment: 'Apartment', commercial: 'Office or commercial', other: 'Something else' },
  size: { studio: 'Studio', one: '1 bedroom', two: '2 bedrooms', three: '3 bedrooms', four: '4 or more bedrooms', items: 'A few items', office: 'Office or workplace' },
  elevator: { yes: 'Yes', no: 'No', na: 'Not needed', unsure: 'Not sure' },
  access: { stairs: 'Stairs', walk: 'Long walk to the truck', parking: 'Limited parking', booking: 'Elevator must be booked' },
  extras: { packing: 'Packing', unpacking: 'Unpacking', storage: 'Storage' },
  discuss: { assembly: 'Taking furniture apart and reassembling it', fragile: 'Fragile or valuable items', heavy: 'Very large or heavy items' },
  contactMethod: { phone: 'Phone call', text: 'Text message', whatsapp: 'WhatsApp', email: 'Email' },
} as const;

type Opt = typeof options;
const oneOf = <K extends keyof Opt>(key: K, message: string) =>
  z.enum(Object.keys(options[key]) as [string, ...string[]], { error: message });
const manyOf = <K extends keyof Opt>(key: K) =>
  z.array(z.enum(Object.keys(options[key]) as [string, ...string[]])).check(z.maxLength(8));

const text = (max: number) => z.string().check(z.trim(), z.maxLength(max, `Please keep this under ${max} characters.`));
const place = (message: string) =>
  z.string().check(z.trim(), z.minLength(2, message), z.maxLength(160, 'Please shorten this address.'));

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
/** Yesterday in UTC, so nobody in an Ontario evening is told that today is in the past. */
const earliest = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);
export const digits = (v: string) => v.replace(/\D/g, '');

export const moveStep = z.object({
  moveType: oneOf('moveType', 'Choose what you’re moving.'),
  from: place('Enter the city, postal code or address you’re moving from.'),
  to: place('Enter where you’re moving to. A city is enough.'),
  date: z.string().check(z.maxLength(10)),
  flexible: z.boolean(),
});

export const propertyStep = z.object({
  property: oneOf('property', 'Choose the type of property.'),
  size: oneOf('size', 'Choose the closest size.'),
  floor: text(40),
  elevator: z.union([z.literal(''), oneOf('elevator', 'Choose an option.')]),
  access: manyOf('access'),
  accessNote: text(400),
});

export const extrasStep = z.object({
  extras: manyOf('extras'),
  discuss: manyOf('discuss'),
  notes: text(1500),
});

export const contactStep = z.object({
  name: z.string().check(z.trim(), z.minLength(2, 'Enter your full name.'), z.maxLength(100, 'Please shorten your name.')),
  phone: z.string().check(z.trim(), z.maxLength(30), z.refine((v) => {
    const n = digits(v).length;
    return n >= 10 && n <= 15;
  }, 'Enter a phone number with area code, like 437 555 0123.')),
  email: z.string().check(z.trim(), z.maxLength(160), z.refine(
    (v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
    'Check the email address. It should look like name@example.com.',
  )),
  contactMethod: oneOf('contactMethod', 'Choose how you’d like to hear from us.'),
  bestTime: text(120),
  consent: z.boolean().check(z.refine((v) => v, 'Tick the box so we’re allowed to contact you about your quote.')),
});

export const steps = [moveStep, propertyStep, extrasStep, contactStep] as const;

export type Quote = {
  moveType: string; from: string; to: string; date: string; flexible: boolean;
  property: string; size: string; floor: string; elevator: string; access: string[]; accessNote: string;
  extras: string[]; discuss: string[]; notes: string;
  name: string; phone: string; email: string; contactMethod: string; bestTime: string; consent: boolean;
};

export const emptyQuote: Quote = {
  moveType: '', from: '', to: '', date: '', flexible: false,
  property: '', size: '', floor: '', elevator: '', access: [], accessNote: '',
  extras: [], discuss: [], notes: '',
  name: '', phone: '', email: '', contactMethod: 'phone', bestTime: '', consent: false,
};

/** Fields that may be kept in sessionStorage. Contact details never are. */
export const draftKeys = [
  'moveType', 'from', 'to', 'date', 'flexible', 'property', 'size', 'floor',
  'elevator', 'access', 'accessNote', 'extras', 'discuss', 'notes',
] as const satisfies readonly (keyof Quote)[];
export const DRAFT_KEY = 'grd-quote-draft';

export type Errors = Partial<Record<keyof Quote, string>>;

/**
 * Rules that look at two fields together. Kept apart from the schemas so they
 * still run when another field in the step is wrong.
 */
const crossChecks: Partial<Record<number, (q: Quote) => Errors>> = {
  0: ({ date, flexible }) => {
    if (!date) return flexible ? {} : { date: 'Choose a date, or tick “My date is flexible”.' };
    if (!isDate(date)) return { date: 'Enter a full date.' };
    return date < earliest() ? { date: 'That date has passed. Choose a later one.' } : {};
  },
  3: ({ contactMethod, email }) =>
    contactMethod === 'email' && !String(email ?? '').trim()
      ? { email: 'Enter your email, since you’d like us to reply there.' }
      : {},
};

/** Validate one step. Returns cleaned values, or one message per field. */
export function validateStep(index: number, data: unknown): { values?: Partial<Quote>; errors: Errors } {
  const result = steps[index].safeParse(data);
  const errors: Errors = {};
  for (const issue of result.error?.issues ?? []) {
    const key = issue.path[0] as keyof Quote;
    errors[key] ??= issue.message;
  }
  if (data && typeof data === 'object') {
    for (const [key, message] of Object.entries(crossChecks[index]?.(data as Quote) ?? {}))
      errors[key as keyof Quote] ??= message;
  }
  return result.success && !Object.keys(errors).length ? { values: result.data as Partial<Quote>, errors } : { errors };
}

export function validateQuote(data: unknown): { values?: Quote; errors: Errors } {
  let values = {};
  let errors: Errors = {};
  steps.forEach((_, i) => {
    const r = validateStep(i, data);
    values = { ...values, ...r.values };
    errors = { ...errors, ...r.errors };
  });
  return Object.keys(errors).length ? { errors } : { values: values as Quote, errors };
}

const pick = (map: Record<string, string>, key: string) => map[key] ?? '';
const list = (map: Record<string, string>, keys: string[]) => keys.map((k) => map[k]).filter(Boolean).join(', ');

export function formatDate(iso: string) {
  if (!isDate(iso)) return '';
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-CA', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

/** Readable rows, shared by the review step and the email GRD receives. */
export function summarize(q: Quote): { step: number; title: string; rows: [string, string][] }[] {
  const date = [formatDate(q.date), q.flexible ? 'Flexible' : ''].filter(Boolean).join(' · ');
  const sections: { step: number; title: string; rows: [string, string][] }[] = [
    { step: 0, title: 'Your move', rows: [['Moving', pick(options.moveType, q.moveType)], ['From', q.from], ['To', q.to], ['Date', date]] },
    { step: 1, title: 'The property', rows: [
      ['Type', pick(options.property, q.property)], ['Size', pick(options.size, q.size)], ['Floor', q.floor],
      ['Elevator', pick(options.elevator, q.elevator)], ['Access', list(options.access, q.access)], ['Access notes', q.accessNote],
    ] },
    { step: 2, title: 'Extra help', rows: [
      ['Add to quote', list(options.extras, q.extras)], ['To discuss', list(options.discuss, q.discuss)], ['Notes', q.notes],
    ] },
    { step: 3, title: 'Contact', rows: [
      ['Name', q.name], ['Phone', q.phone], ['Email', q.email],
      ['Reply by', pick(options.contactMethod, q.contactMethod)], ['Best time', q.bestTime],
    ] },
  ];
  return sections.map((s) => ({ ...s, rows: s.rows.filter(([, v]) => v) }));
}
