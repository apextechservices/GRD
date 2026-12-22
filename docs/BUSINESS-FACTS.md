# Business facts and owner approvals

Internal document. It isn't published with the site.

Everything on the site comes from GRD's public pages, read on 22 December 2026. Public doesn't mean confirmed, so the owner should go through this list before launch.

## Published on the site

| Fact | Value | Source | Owner OK |
| --- | --- | --- | --- |
| Name | GRD Moving and Storage | Facebook, Google | ☐ |
| Phone | 437-986-6009 | Facebook, Google | ☐ |
| WhatsApp | 437-986-6009 | Facebook contact details | ☐ |
| Email | info@grdmovers.com | GRD posters on Facebook | ☐ |
| Address | 7276 Collett Rd, Mississauga, ON L4T 2H7 | Facebook, Google, MapQuest | ☐ |
| Hours | 8 am to 8 pm, every day | Google | ☐ |
| Google rating | 4.9 from 112 reviews (108 five-star) | Google | ☐ |
| Review topics | Stress-free 18, smooth process 11, reliable 7, respectful staff 6, no damage 5, efficient 5 | Google's own grouping | ☐ |
| Facebook | 100% recommend, 9 reviews | Facebook | ☐ |
| Service area | Mississauga, Brampton, Toronto, Etobicoke, Scarborough, Vaughan, Richmond Hill, Markham, Ajax, Hamilton | Facebook | ☐ |
| Service area | Oakville, Burlington, Milton | GRD posters | ☐ |
| Services | Residential, commercial and office, packing and unpacking, local and long distance | GRD posters | ☐ |
| Storage | Offered; no details published | Business name and Google category | ☐ |

Change any of these in `src/config/business.ts` or `src/data/services.ts`.

## Found, but left off the site

| Claim | Where it appears | What's needed to publish it |
| --- | --- | --- |
| "Fully licensed and insured" | GRD posters | Certificate of insurance and any licence numbers |
| $320 for 3 hours plus $100 truck fee, $100 per extra hour | A winter-offer poster | Whether it still applies, and the terms |
| Same-day and last-minute moves | GRD posters | How far this can be promised |
| Taking furniture apart and reassembling it | One customer review | Yes or no. Until then the form lists it as "I'd like to talk about" |
| Instagram and TikTok (@grdmovers) | Icons on posters | The real profile links |
| Truck images on posters | Facebook | They look computer-made, so they weren't used |

## Questions for the owner

1. **Insurance and licensing.** What coverage do you carry? The FAQ currently tells customers to ask and get the answer in writing.
2. **Storage.** Where is it, how is it charged, and can customers get to their things?
3. **Packing.** Are boxes and materials included or extra?
4. **Address.** It looks like a residential street. Should customers visit it, or should the site show only the city? The site says to call before visiting.
5. **Photos.** Do the customers and crew shown agree to it? Is the wrapped-truck photo (`truck-wrapped.jpg`, the Facebook cover) a real, unedited photo of your truck? The home page says it's yours.
6. **Company story.** When did GRD start, and who runs it? The About page has no history because none was published.
7. **Openings.** Do you want to show real openings, such as dates left this month? The home page has a line ready for it, switched off until you supply them.
8. **Analytics.** Do you want visitor statistics, and with which service? None is installed.

## Wording to approve

- **Home page headline.** "Mississauga movers who wrap it before they lift it." It's based on your job photos. Confirm the crew always does this.
- **Home page photo: needs a licence.** The file supplied is a small preview (612 x 459 px) of an iStock picture by Sean Pavone. Buy a licence and download the full-size file before launch: https://www.istockphoto.com/photo/license-gm2192258431- . Then run `npm run hero -- "path/to/photo.jpg"`. The GRD lettering behind the towers was added by design.
- **How you work.** The five process steps, the "why choose us" points and the service page benefits were written from your photos, posters and reviews. Check that they match what the crew really does, especially wrapping furniture inside the home and walking through the new place with the customer.
- **Reviews.** One short quote (Saheb Purba, Facebook) is word for word. The other five are our summaries, labelled that way, with links to the source. To show exact words, get permission and paste the text into the `quote` field in `src/data/reviews.ts`.
- **Privacy page.** It describes what the website does. It hasn't been reviewed by a lawyer and the site makes no compliance claim. Get it reviewed before launch.

## Keeping it current

The rating is typed in by hand. When you update it, change the numbers and the `asOf` date together in `src/config/business.ts`, and the topic counts in `src/data/reviews.ts`.

The structured data deliberately leaves the rating out. Google doesn't show star ratings that a business publishes about itself, and asks sites not to mark them up.

## Domain

`grdmovers.com` is registered, shows a Squarespace "coming soon" page and handles its email through Google. The site is set up for `https://www.grdmovers.com`. If the address will be different, change `SITE_URL` in `src/config/site.ts` and the sitemap line in `public/robots.txt`.

One poster shows `grdmoving.com`, which doesn't work.
