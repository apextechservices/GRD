# QA report

22 December 2026. Tested on the production build, served by Cloudflare's local runtime, in Chrome.

**Result:** the site is ready for owner review. It isn't ready to go live until the items under "Before launch" are done.

## Before launch

| Item | Who | Why |
| --- | --- | --- |
| Switch on the quote form | Owner and developer | Needs a Resend account and three settings. Until then no request reaches GRD, and the form says so. Steps are in the README |
| Send one real request on the live site | Developer | Delivery has only been tested with a stand-in email service |
| Confirm the business facts | Owner | See BUSINESS-FACTS.md |
| License the skyline photo | Owner | The home page uses a 612 px iStock preview. It needs a licence, and the full-size file will also look sharper. Steps are in BUSINESS-FACTS.md |
| Confirm photo permissions | Owner | Two crew members and customers' belongings are shown |
| Have the privacy page reviewed | Owner, lawyer | It's a draft that describes what the site does |
| Choose hosting and connect the domain | Owner | `grdmovers.com` currently shows a Squarespace page |

## What was tested

| Area | Result |
| --- | --- |
| Unit tests | 18 of 18 pass |
| Type check | 44 files, no errors or warnings |
| Production build | 15 pages, plus sitemap (14 addresses; the "not found" page is left out) |
| Layout | All 15 pages at 320, 375, 430, 768, 1024, 1440 and 1920 px. No sideways scrolling or cut-off text |
| Browser errors | None on any page |
| Links | Every internal link works. Outside links were collected and checked by eye, not opened by the test |
| Images | All load |
| Accessibility scan (axe, WCAG 2.2 A and AA) | No problems on any page, at phone and desktop sizes |
| Keyboard | Every control on five main pages can be reached, shows a focus ring and isn't hidden by the header or contact bar |
| Mobile menu | Opens, keeps focus inside, closes with Escape, returns focus |
| FAQ, checklist, map, photo pins, contact bar | Work by touch, mouse or keyboard as intended |
| Checklist | Ticks survive a refresh. Prints on two pages |
| Reduced motion, and JavaScript turned off | All content is visible |
| Search tags | Unique titles and descriptions, canonical addresses, valid structured data, social image |
| Home page opening | Text and menu contrast measured against the photo at 9 screen sizes; all pass. The main button is in the first view at every size. The words stay still while the photo zooms, and nothing is cut off on phones, tablets or short laptops |
| Menu tab | Every link opens the right page and is marked as current. Fits between the logo and number at five widths from 1024 to 1920 px |
| Claims | No insurance, licence, price, guarantee or history claims on any page |

### Lighthouse, simulated phone

| Page | Performance | Accessibility | Best practices | SEO | Main content shown |
| --- | --- | --- | --- | --- | --- |
| Home | 100 | 100 | 100 | 100 | 1.2 s |
| Quote | 100 | 100 | 100 | 100 | 1.1 s |
| Residential moving | 100 | 100 | 100 | 100 | 1.7 s |

Layout shift was 0 on all three. These ran on this computer; the live site will vary.

### Quote form: 29 of 29 checks pass

- Empty and wrong answers are refused with a linked list of what to fix. Past dates, short phone numbers and bad emails are caught.
- Move details survive a refresh. Name, phone and email are never saved in the browser.
- Editing from the review step returns to the review step.
- When the email service fails or isn't set up, the form says the request was not sent and keeps the answers.
- Three fast clicks on Send produced one email.
- The email goes to the owner, replies go to the customer, and code typed into the notes is made harmless.
- The server refuses other websites, robots, oversized or broken requests, and incomplete answers.
- The first step can be completed with the keyboard alone.

## Fixed during testing

- Header and footer ran off 320 px screens, and the home page heading was cut off at 375 px.
- Desktop showed the phone version's buttons as well as its own.
- The menu wrapped onto two lines at 1280 px.
- The build dropped the blur behind the menu tab in Chrome and Edge.
- The date error only appeared on the second try.
- Screen readers heard different wording from what review links showed.
- The printed checklist left a page empty and covered the last items.
- One line promised a dedicated contact person, which GRD never stated. It was reworded.

## Not tested

- Safari, Firefox and real phones or tablets.
- A person using a screen reader. The automatic scan can't replace that.
- Real email delivery, and the optional Turnstile spam check, since both need accounts.

## Known and accepted

- `npm audit` lists 5 moderate warnings, all from one tool (`css-what`) that Astro uses while building. It isn't sent to visitors, and the automatic fix makes breaking changes to Astro. Update Astro when a fixed version is out.
- GRD has six usable photos, so some appear on more than one page. More photos of the crew, the truck and any storage space would help most.
- The rating and review count are typed in by hand and will go out of date.
