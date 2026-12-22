import { areas, business } from '../config/business';

export const faqs = [
  {
    q: 'How do I get a quote?',
    a: `Fill in the quote form, which takes a couple of minutes, or call ${business.phone.display}. We’ll go over the details with you and come back with a price for your move.`,
  },
  {
    q: 'What will my move cost?',
    a: 'It depends on how much you have, how far it’s going, the access at both ends and whether you’d like packing or storage. We don’t show an instant price online because it would be a guess.',
  },
  {
    q: 'Which areas do you cover?',
    a: `GRD is based in Mississauga and serves ${areas.map((a) => a.name).slice(0, -1).join(', ')} and ${areas.at(-1)!.name}. For long-distance moves, send us the destination and we’ll confirm.`,
  },
  {
    q: 'How far ahead should I book?',
    a: 'As soon as you know your date. Month-ends and summer weekends fill up first with any mover. If your move is only days away, call us instead of using the form.',
  },
  {
    q: 'Can you pack for me?',
    a: 'Yes. We can pack a whole home, a single room or only the fragile things, and we can unpack at the other end.',
  },
  {
    q: 'Do you offer storage?',
    a: 'Yes. Tell us roughly what you need to store and for how long, and we’ll go over space, access and cost with you.',
  },
  {
    q: 'Is my move insured?',
    a: 'Ask us about coverage when you request your quote, and get the answer in writing before you book. That is good advice with any mover. Check your home or tenant policy too, since some cover belongings in transit.',
  },
];

export const process = [
  { title: 'Tell us what’s moving', body: 'Use the form or call. Where from, where to, roughly how much, and when.' },
  { title: 'Talk it through', body: 'We’ll ask about stairs, elevators, parking and anything heavy or fragile.' },
  { title: 'Get your quote', body: 'You’ll see what it covers before you say yes. Then we set the date.' },
  { title: 'Moving day', body: 'The crew wraps the furniture, loads the truck and drives it over.' },
  { title: 'In your new place', body: 'Tell us which room each piece belongs in, and walk through it with the crew.' },
];

export const strengths = [
  { title: 'Careful hands', body: 'Furniture is wrapped before it’s lifted. Damage-free moves come up again and again in customer reviews.' },
  { title: 'Clear communication', body: 'Phone, text, email or WhatsApp. You choose, and we answer there.' },
  { title: 'Efficient crews', body: 'Reviewers describe teams that arrive on time and keep moving until the job is done.' },
  { title: 'Straightforward quotes', body: 'We ask questions first and explain what the price covers. No made-up instant number.' },
];

export const regions = [
  {
    id: 'peel',
    title: 'Mississauga and Brampton',
    body: 'Home ground. GRD’s address is on Collett Road in Malton, close to the Brampton line and Pearson airport.',
    tip: 'Moving into a high-rise near Square One? Reserve the service elevator before you pick a moving time, not after.',
  },
  {
    id: 'toronto',
    title: 'Toronto, Etobicoke and Scarborough',
    body: 'Condos downtown, bungalows in Etobicoke, family homes in Scarborough. Access differs a lot from one street to the next.',
    tip: 'On a street with permit parking, check with the city about space for a truck. Tell us what you find out.',
  },
  {
    id: 'york',
    title: 'Vaughan, Richmond Hill, Markham and Ajax',
    body: 'Larger homes usually mean more furniture and longer loading times, which is worth allowing for when you plan the day.',
    tip: 'Count the basement and garage when you tell us how much is moving. They’re the rooms people forget.',
  },
  {
    id: 'halton',
    title: 'Oakville, Burlington, Milton and Hamilton',
    body: 'West along the QEW and the 403. A move between here and Toronto spends real time on the highway.',
    tip: 'Avoid a rush-hour start if you can. Mid-morning is often kinder on the QEW.',
  },
] as const;

export const checklist = [
  {
    id: 'before', title: 'Before moving day', hint: 'Four to eight weeks out',
    items: [
      'Request quotes and compare what each one covers',
      'Confirm your moving date in writing',
      'Book the elevator or loading dock at both buildings',
      'Give notice to your landlord if you rent',
      'Arrange mail forwarding with Canada Post',
      'Transfer or cancel hydro, gas, water and internet',
      'Tell your bank, employer, insurer and doctor your new address',
      'Donate, sell or recycle what you won’t take',
    ],
  },
  {
    id: 'packing', title: 'Packing', hint: 'Two to three weeks out',
    items: [
      'Start with rooms and seasons you aren’t using',
      'Put heavy things in small boxes and light things in big ones',
      'Label two sides of every box with its room and contents',
      'Photograph cables before you unplug them',
      'Tape screws in a labelled bag to the furniture they came from',
      'Empty and defrost the freezer the day before',
      'Set aside paint, propane and chemicals, which movers usually can’t carry',
    ],
  },
  {
    id: 'essentials', title: 'Documents and essentials', hint: 'Keep these with you',
    items: [
      'Passports, birth certificates and health cards',
      'Lease or closing papers and your moving quote',
      'Medication and glasses',
      'Phones, laptops and chargers',
      'Jewellery and small valuables',
      'Two days of clothes and toiletries',
      'Bedding, towels and a kettle for the first night',
    ],
  },
  {
    id: 'day', title: 'Moving day', hint: 'Keep your phone charged',
    items: [
      'Clear hallways, stairs and the driveway',
      'Set up a safe spot for children and pets',
      'Walk the crew through and point out anything fragile',
      'Take photos of empty rooms and meter readings',
      'Check cupboards, closets, the attic and behind doors',
      'Hand over keys, fobs and garage remotes',
    ],
  },
  {
    id: 'after', title: 'After arriving', hint: 'The first two weeks',
    items: [
      'Direct each piece of furniture to its room',
      'Look over your belongings and note any concerns straight away',
      'Make the beds before you unpack anything else',
      'Test smoke and carbon monoxide alarms',
      'Find the water shut-off and the electrical panel',
      'Update your driver’s licence and health card address',
      'Flatten boxes for recycling or pass them on',
    ],
  },
];
