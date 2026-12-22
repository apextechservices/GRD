# GRD Moving and Storage website

A static Astro site with one interactive form and one server function that emails quote requests to GRD.

Before launch, read [docs/BUSINESS-FACTS.md](docs/BUSINESS-FACTS.md) (what the owner must confirm) and [docs/QA-REPORT.md](docs/QA-REPORT.md) (what was tested).

## Run it

You need Node 22.23.4 or newer.

```powershell
npm install
npm run dev
```

The site opens at http://localhost:4321. The form's server part doesn't run in this mode, so sending always fails there. Use `preview:functions` to test it.

| Command | What it does |
| --- | --- |
| `npm run dev` | Live preview while editing |
| `npm run verify` | Tests, type check and production build |
| `npm run build` | Production build into `dist/` |
| `npm run preview:functions` | Serves `dist/` with the form's server part, on port 8788 |
| `npm test` / `npm run check` | Tests or type check on their own |
| `npm run hero -- "photo.jpg"` | Turns a skyline photo into the home page opening |

## Change things

| To change | Edit |
| --- | --- |
| Phone, email, hours, address, rating, cities | `src/config/business.ts` |
| Services and their pages | `src/data/services.ts` |
| FAQs, process steps, checklist, area notes | `src/data/content.ts` |
| Reviews | `src/data/reviews.ts` |
| Menu, website address | `src/config/site.ts` |
| Colours, type, spacing | `src/styles/global.css` |
| Form questions and rules | `src/lib/quote.ts` (used by both the browser and the server) |
| Photos | `src/assets/photos/` |

Page titles and descriptions are at the top of each file in `src/pages/`.

## Switch on the quote form

Until this is done the form tells visitors that nothing was sent, and offers to copy their answers, call, email or use WhatsApp.

1. Create a [Resend](https://resend.com) account and add `grdmovers.com` as a sending domain.
2. Add the DNS records Resend gives you wherever the domain's DNS is managed. Leave the existing Google mail records alone.
3. Create an API key.
4. In Cloudflare, add these under Settings > Variables and Secrets:

| Name | Required | Example |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes, as a secret | From Resend |
| `QUOTE_TO_EMAIL` | Yes | The inbox GRD checks |
| `QUOTE_FROM_EMAIL` | Yes | An address on the verified domain |
| `TURNSTILE_SECRET_KEY` | No, as a secret | From Cloudflare Turnstile |
| `PUBLIC_TURNSTILE_SITE_KEY` | With the one above | Must be set when the site is built |

5. Recommended: create a KV namespace and bind it as `QUOTE_KV`. It limits repeat requests from one connection.
6. Redeploy, then send one real request and check that it arrives.

To test on your own computer, put the same names and values in a file called `.dev.vars`. Git ignores it. [.env.example](.env.example) lists them all.

## Put it online

The site works on Cloudflare Workers and Cloudflare Pages.

**From a Git repository, as a Worker** (what Cloudflare offers first): leave the build command empty and the deploy command as `npx wrangler deploy`, which also builds the site. `wrangler.jsonc` holds the settings. If you use the `QUOTE_KV` binding, add it to that file, because bindings made only in the dashboard are removed on the next deploy.

**From a Git repository, as a Pages project:** set the build command to `npm run build` and the output folder to `dist`. There is no deploy command.

**From this computer, to Pages:**

```powershell
npm run build
```

```powershell
npx wrangler pages deploy dist --project-name grd-moving-storage
```

Then connect `www.grdmovers.com` under Custom domains, and redirect `grdmovers.com` to it. The domain currently shows a Squarespace page.

After launch, submit `https://www.grdmovers.com/sitemap-index.xml` in Google Search Console and add the website address to the Google and Facebook profiles.

## How it's organised

```
src/
  config/       Business facts and site settings
  data/         Services, reviews, FAQs, checklist
  components/   Page sections; QuoteWizard.tsx is the form
  layouts/      Page shell and SEO tags
  lib/          Form rules, server handler, structured data
  pages/        One file per page
  scripts/      Small site-wide behaviours
  styles/       Design tokens and shared styles
  assets/       Photos and logo files (gold and dark SVG)
scripts/        Checks, and the home page photo tool
functions/      Server part of the form (/api/quote) on Cloudflare Pages
worker/         The same, on Cloudflare Workers
public/         Icons, social image, robots.txt, security headers
tests/          Form and server tests
docs/           Business facts, design system, QA report
```

## Dependencies

| Package | Why |
| --- | --- |
| `astro`, `@astrojs/sitemap` | Builds the pages and sitemap |
| `react`, `react-dom`, `@astrojs/react` | The quote form only |
| `motion` | Step transitions in the form |
| `tailwindcss`, `@tailwindcss/vite` | Styling |
| `zod` | Form rules shared by browser and server |
| `@fontsource-variable/archivo` | Font, served from the site itself |
| `wrangler`, `vitest`, `typescript`, `@astrojs/check`, `sharp`, `@types/*`, `@cloudflare/workers-types` | Build, test and deploy tools |

## Privacy and security

- The server checks every answer again and escapes it before it goes into the email.
- Spam protection: a hidden trap field, a minimum fill time, an origin check, a size limit, and the optional Turnstile and KV limits.
- Names, phone numbers and emails are never saved in the browser. Move details last for the browser session only.
- Keys exist only on the server. Logs record error codes, not customer details.
- `public/_headers` sets a content security policy. Adding analytics or another outside service means allowing it there.
