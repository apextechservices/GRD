import type { ImageMetadata } from 'astro';
import basement from '../assets/photos/basement-wrapped.jpg';
import crew from '../assets/photos/crew-wrapping.jpg';
import machine from '../assets/photos/commercial-machine.jpg';
import pallets from '../assets/photos/commercial-pallets.jpg';
import mattresses from '../assets/photos/truck-mattresses.jpg';
import truck from '../assets/photos/truck-wrapped.jpg';

export interface Service {
  slug: string;
  name: string;
  /** One line used in lists. */
  line: string;
  seo: { title: string; description: string };
  headline: string;
  intro: string;
  photo: ImageMetadata;
  alt: string;
  focus: string;
  second: { photo: ImageMetadata; alt: string; caption: string; focus: string };
  covers: { title: string; items: string[] };
  benefits: { title: string; body: string }[];
  prepare: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
  /** Paraphrased customer feedback, by id in data/reviews.ts. */
  reviewIds: string[];
}

export const services: Service[] = [
  {
    slug: 'residential-moving',
    name: 'Residential moving',
    line: 'Houses, apartments and condos, wrapped room by room.',
    seo: {
      title: 'Residential Movers in Mississauga | GRD Moving and Storage',
      description:
        'House, apartment and condo movers based in Mississauga and working across the GTA. Furniture wrapped before it leaves the room. Request a moving quote.',
    },
    headline: 'Your home, moved with the care you’d take yourself.',
    intro:
      'A house, a condo on the twentieth floor or a one-bedroom walk-up all need the same thing: a crew that turns up ready and treats the furniture as if they had to live with it afterwards.',
    photo: basement,
    alt: 'Armchairs wrapped in blue moving blankets and clear stretch wrap in a finished basement, ready to be carried out',
    focus: '45% 60%',
    second: {
      photo: crew,
      alt: 'Two GRD movers holding a headboard wrapped in a blue quilted blanket',
      caption: 'A headboard, padded and taped before it goes near a doorway.',
      focus: '40% 60%',
    },
    covers: {
      title: 'Homes we move',
      items: ['Detached and semi-detached houses', 'Townhouses', 'Condominiums', 'Apartments'],
    },
    benefits: [
      {
        title: 'Wrapped before it’s lifted',
        body: 'Blankets and stretch wrap go on inside your home, so corners are covered before the hallway and the stairs.',
      },
      {
        title: 'Planned around the building',
        body: 'Tell us about stairs, elevators and parking when you ask for a quote and the crew arrives knowing what to expect.',
      },
      {
        title: 'One number to call',
        body: 'Questions before moving day go to the same phone and WhatsApp line you booked through.',
      },
    ],
    prepare: [
      { title: 'Book the elevator', body: 'Most condo buildings want a reservation, and some ask for paperwork from your mover. Check with management early.' },
      { title: 'Clear the route', body: 'Empty the hallway, prop the doors and lift the rugs. It is the fastest hour you can save.' },
      { title: 'Set aside the essentials', body: 'Medication, chargers, documents and tonight’s bedding travel with you, not in the truck.' },
    ],
    faqs: [
      { q: 'Do you move apartments and condos as well as houses?', a: 'Yes. GRD moves houses, townhouses, condos and apartments. When you request a quote, tell us your floor and whether there is an elevator, because access affects how long a move takes.' },
      { q: 'Will the crew take furniture apart?', a: 'Tell us which pieces need it when you ask for your quote. Customers have mentioned in their reviews that the crew took furniture apart and put it back together, but it’s best to confirm it for your own items in advance.' },
      { q: 'What should I have ready when the movers arrive?', a: 'Boxes closed and labelled, the path to the door clear, and anything you are carrying yourself put to one side. Our moving checklist covers the weeks before as well.' },
    ],
    reviewIds: ['yashfeen', 'suhas'],
  },
  {
    slug: 'commercial-moving',
    name: 'Commercial and office moving',
    line: 'Desks, equipment and stock, relocated with a plan.',
    seo: {
      title: 'Office & Commercial Movers in Mississauga | GRD Moving',
      description:
        'Office relocation and commercial moving in Mississauga and the GTA. Equipment, furniture and stock wrapped and moved. Tell us what’s moving and get a quote.',
    },
    headline: 'Move the business without losing the week.',
    intro:
      'An office move has more people waiting on it than a house move does. We work through what has to go, what goes first and how to get in and out of both buildings, then quote on that.',
    photo: machine,
    alt: 'Workshop equipment protected with bubble wrap and stretch wrap on its stand, ready to move',
    focus: '60% 40%',
    second: {
      photo: pallets,
      alt: 'Filing cabinets and shelving stretch-wrapped together on a workshop floor',
      caption: 'Cabinets and shelving wrapped together so nothing opens on the way.',
      focus: '50% 60%',
    },
    covers: {
      title: 'What we move',
      items: ['Office furniture and workstations', 'Filing and shelving', 'Workshop equipment', 'Boxed stock and records'],
    },
    benefits: [
      { title: 'An inventory first', body: 'A clear list of what is moving keeps the quote realistic and the day predictable.' },
      { title: 'Equipment protected', body: 'Machines and cabinets are wrapped as units, so doors stay shut and loose parts stay with the piece they belong to.' },
      { title: 'One line to reach us', body: 'The same number takes calls and WhatsApp messages, so your team can keep working.' },
    ],
    prepare: [
      { title: 'Name one decision-maker', body: 'Moves slow down when three people answer the same question. Pick who the crew asks.' },
      { title: 'Label by destination', body: 'Mark each item with the room or desk it is going to, not the one it came from.' },
      { title: 'Check both loading docks', body: 'Ask each building about dock bookings, height limits and permitted hours.' },
    ],
    faqs: [
      { q: 'Can you move outside business hours?', a: 'GRD is open 8 am to 8 pm, seven days a week. If your building only allows moves at certain times, put that in your quote request and we’ll tell you what is possible.' },
      { q: 'Do you move machinery?', a: 'GRD has wrapped and moved workshop equipment. Weight, power connections and access all matter, so send a description or photos with your request.' },
      { q: 'Can some of it go into storage?', a: 'Storage is part of what GRD does. Tell us roughly how much and for how long, and we’ll go over the options.' },
    ],
    reviewIds: ['himanshu', 'ali'],
  },
  {
    slug: 'packing-and-unpacking',
    name: 'Packing and unpacking',
    line: 'Boxes, blankets and wrap, done properly the first time.',
    seo: {
      title: 'Packing & Unpacking Services in Mississauga | GRD Moving',
      description:
        'Packing and unpacking help in Mississauga and the GTA. Fragile items, furniture and full rooms protected before moving day. Add packing to your moving quote.',
    },
    headline: 'The job everyone puts off, taken off your list.',
    intro:
      'Packing always takes longer than you think. Hand over the whole house, or only the kitchen and the things you’d hate to break.',
    photo: crew,
    alt: 'A mover taping a quilted blue blanket around a headboard while a second mover steadies it',
    focus: '30% 65%',
    second: {
      photo: basement,
      alt: 'A dining chair and armchairs individually stretch-wrapped beside moving boxes',
      caption: 'Each chair wrapped on its own, so legs and seats don’t rub.',
      focus: '45% 70%',
    },
    covers: {
      title: 'What we can pack',
      items: ['Whole homes or single rooms', 'Kitchens and glassware', 'Furniture and mattresses', 'Unpacking at the new place'],
    },
    benefits: [
      { title: 'As much or as little as you like', body: 'Pack most of it yourself and leave us the awkward pieces, or let us handle every room.' },
      { title: 'The right layer for the item', body: 'Quilted blankets for wood, stretch wrap for upholstery, cushioning for anything that chips.' },
      { title: 'Easier at the other end', body: 'Ask for unpacking too, and spend the first evening in a home instead of a stack of boxes.' },
    ],
    prepare: [
      { title: 'Sort before we wrap', body: 'Donate, sell or recycle first. There is no sense paying to pack what you won’t keep.' },
      { title: 'Point out the fragile things', body: 'Show the crew what is delicate, sentimental or already cracked.' },
      { title: 'Keep valuables with you', body: 'Jewellery, passports and hard drives should travel in your own bag.' },
    ],
    faqs: [
      { q: 'Can I pack some things myself?', a: 'Of course. Tell us which rooms or items you’d like us to handle and we’ll quote for those.' },
      { q: 'Are packing materials included?', a: 'Ask when you request your quote, and we’ll tell you exactly what is covered before you book.' },
      { q: 'Do you unpack as well?', a: 'Yes, unpacking is available. Mention it in your request so we can allow the time.' },
    ],
    reviewIds: ['ghardeep', 'yashfeen'],
  },
  {
    slug: 'long-distance-moving',
    name: 'Local and long-distance moving',
    line: 'Across the street, across the GTA or further out.',
    seo: {
      title: 'Local & Long-Distance Movers, Mississauga | GRD Moving',
      description:
        'Local moves across Mississauga and the GTA, and long-distance moves further afield. Tell GRD where you’re starting and where you’re going for a quote.',
    },
    headline: 'Two streets over or a few hours down the highway.',
    intro:
      'Distance changes how a truck gets loaded. Short moves are about quick, tidy trips to the door. Longer ones are about how well everything is packed in for the road.',
    photo: mattresses,
    alt: 'Mattresses, a desk chair and furniture individually wrapped and stood upright inside a moving truck',
    focus: '50% 60%',
    second: {
      photo: truck,
      alt: 'Blanket-wrapped furniture lined up along the wall of a moving truck',
      caption: 'Padded pieces loaded against the wall, heavier ones low.',
      focus: '40% 55%',
    },
    covers: {
      title: 'Where we go',
      items: ['Within Mississauga', 'Across the Greater Toronto Area', 'Halton and Hamilton', 'Long distance, by request'],
    },
    benefits: [
      { title: 'Loaded for the road', body: 'Each piece is wrapped separately and stood where it won’t shift into its neighbour.' },
      { title: 'Straight answers on distance', body: 'Send both addresses and we’ll tell you whether we can do it, and how we’d plan the day.' },
      { title: 'Kept in the loop', body: 'Pick phone, text, email or WhatsApp, and that is how we’ll stay in touch.' },
    ],
    prepare: [
      { title: 'Confirm both ends', body: 'Have keys, elevator times and parking sorted at the new address before the truck leaves the old one.' },
      { title: 'Pack a first-night bag', body: 'If your belongings arrive the next day, you’ll want clothes, toiletries and a kettle.' },
      { title: 'Move your address too', body: 'Set up mail forwarding and update your bank, insurance and licence.' },
    ],
    faqs: [
      { q: 'How far will you go?', a: 'GRD offers both local and long-distance moves. Put your destination in the quote request and we’ll confirm whether we can take it on.' },
      { q: 'How is the price worked out?', a: 'It depends on how much is moving, the distance, access at both ends and any extras such as packing. We’d sooner ask a few questions than guess at a number.' },
      { q: 'When will my things arrive?', a: 'For a longer move we’ll talk through timing with your quote. Traffic and weather play a part, so we won’t promise a minute we can’t control.' },
    ],
    reviewIds: ['suhas', 'ali'],
  },
  {
    slug: 'storage',
    name: 'Storage',
    line: 'For the gap between one set of keys and the next.',
    seo: {
      title: 'Moving and Storage in Mississauga & GTA | GRD Moving',
      description:
        'Moving and storage in Mississauga and the GTA. When closing dates don’t line up, talk to GRD about storing your furniture and moving it when you’re ready.',
    },
    headline: 'When the dates don’t line up, your things can wait.',
    intro:
      'You close on Friday and get the keys in three weeks. Or you’re renovating, or downsizing and undecided. Talk to us about storage alongside the move, so you only explain it once.',
    photo: truck,
    alt: 'Furniture wrapped in blue quilted blankets, with a covered wardrobe, along the wall of a moving truck',
    focus: '35% 55%',
    second: {
      photo: mattresses,
      alt: 'Wrapped mattresses and a covered cabinet standing upright side by side',
      caption: 'Wrapped once, for the journey in and the journey out.',
      focus: '50% 60%',
    },
    covers: {
      title: 'When it helps',
      items: ['Closing dates that don’t match', 'Renovations', 'Downsizing', 'Offices between leases'],
    },
    benefits: [
      { title: 'One conversation', body: 'The people moving your furniture are the people to ask about storing it.' },
      { title: 'Wrapped before it’s stored', body: 'Pieces are padded and covered for the move, which is how you want them to sit as well.' },
      { title: 'Details before you decide', body: 'Space, access and rates depend on what you have. Ask, and get the specifics before you commit.' },
    ],
    prepare: [
      { title: 'List what is staying', body: 'A rough count of furniture and boxes is enough to start.' },
      { title: 'Know your dates', body: 'Even a best guess at how long you’ll need helps us tell you what is available.' },
      { title: 'Leave out the obvious', body: 'Food, plants, fuel and anything you’ll want next week shouldn’t go into storage.' },
    ],
    faqs: [
      { q: 'How much space do I need?', a: 'Tell us how many rooms you are storing and any large pieces, and we’ll help you work it out.' },
      { q: 'Can I get to my things while they’re stored?', a: 'Access arrangements are something to confirm with us before you book. Mention it in your request if it matters to you.' },
      { q: 'What does storage cost?', a: 'It depends on how much and how long. Ask for storage in your quote request and we’ll include it.' },
    ],
    reviewIds: ['ghardeep', 'himanshu'],
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug)!;
