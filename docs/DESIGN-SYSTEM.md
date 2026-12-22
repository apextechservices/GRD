# Design system

## The idea

Nearly every photo GRD posts has the same thing in it: a cobalt quilted moving blanket, held on with tape. The site is built around it. Photos are unwrapped as they appear, progress is shown as stitching, and the closing section of each page is a blanket.

The gold and near-black come from GRD's logo.

## Home page opening

Downtown Mississauga fills the screen, with GRD's own logo lettering behind the towers. `Hero.astro` stacks three layers: the sky, the lettering and the city. To use another skyline photo, run `npm run hero -- "path/to/photo.jpg"`. It cuts the sky away and makes both picture layers. The photo should be at least 1920 px wide, with the horizon about a third of the way down.

On scroll the opening holds still for 70% of a screen while the city, lettering and sky grow at different speeds. The words don't move. Then the page carries on. Very small or short screens skip the hold so nothing is cut off.

Rules that keep it strong:

- One gold button per screen. The header button is white for that reason.
- One glass surface on the whole site: the menu tab between the logo and the phone number. The facts card is solid.
- The header is clear over the photo and turns solid as soon as the photo starts to leave.
- Only real numbers in the card. The `availability` setting in `src/config/business.ts` adds a line for real openings, and hides it after its end date. It's empty until GRD supplies them.
- Shading goes behind the words only, so the photo stays bright.

## Colour

Tokens live at the top of `src/styles/global.css`. Change them there and the whole site follows.

| Token | Value | Used for |
| --- | --- | --- |
| `ink` | #10131B | Header, footer, dark sections |
| `paper` | #FDFBF7 | Main background |
| `ivory` | #F4EFE5 | Alternate sections |
| `gold` | #F0B63F | Main buttons, highlights on dark |
| `blanket` | #1D3F9F | Selected states, links on light, blanket pattern |
| `bronze` | #80560A | Small gold-family text on light backgrounds |
| `soft` / `mist` | #535A69 / #B9C0CD | Secondary text on light / dark |

Gold is only used for text on dark backgrounds. On light ones it's too faint to read, which is why `bronze` exists.

## Type

One family, Archivo, in one 90 KB file. Headings use its wider, heavier cut; body text uses the normal width. Sizes scale with the screen (`h-xl`, `h-page`, `h-lg`, `h-md`, `lead`, `small`).

## Layout

- Content width is 92rem, with side margins from 20 to 72 px.
- Corners are 6 px. Section spacing runs from 72 to 136 px.
- Sections differ in structure on purpose: an index list, an annotated photo, a timeline, an offset gallery, a map.
- Main breakpoints: 640, 768, 1024 and 1280 px. The menu tab starts at 1024; smaller screens get the menu button.

## Motion

| Moment | Behaviour |
| --- | --- |
| Home page opens | The heading shows at once, the rest rises in turn, and the lettering comes up from behind the skyline |
| Home page scrolls | The opening holds while the city, lettering and sky zoom at different speeds |
| Photo scrolls into view | The blanket slides off once |
| Quote form | Steps slide in the direction of travel; the stitched line fills |
| Page to page | Short fade |
| Buttons | Arrow moves on hover; the button gives slightly when pressed |

Nothing loops, scrolling always moves at the visitor's own speed, and visitors who ask their device for reduced motion see everything straight away.

## Components

| Component | Purpose |
| --- | --- |
| `Hero`, `PageHero`, `ClosingCta` | Page openings and closings |
| `QuoteWizard`, `QuoteStarter` | The form, and the two-field version that leads into it |
| `ServiceIndex`, `Inspect`, `Process`, `Topics`, `ReviewNotes`, `AreaMap`, `Faq` | Home page sections, reused elsewhere |
| `Photo` | Responsive image with optional blanket reveal |
| `ContactDock` | Call, WhatsApp and quote buttons that stay in reach |

## Writing

Plain, specific and calm. Say what happens, not how great it is. No statistics, guarantees or credentials unless they're proven in `BUSINESS-FACTS.md`.
