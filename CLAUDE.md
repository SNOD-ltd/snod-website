# Snod website (snod.scot)

Static site for Snod Ltd, a garden room company in Scotland. Plain HTML/CSS/JS, no build step.
Hosted on Netlify from this repo: every push to `main` goes live in about a minute.

## Files
- Site files live in `site/` (Netlify publishes that folder only). Pages: index, garden-rooms, design (3D designer), how-it-works, about, contact, thank-you, privacy, 404 (`*.html` in the root). Edit the HTML directly; the header/footer are repeated on every page, so change all pages together.
- `assets/css/style.css`: all styles. `assets/js/site.js`: menu, reveal, contact-form prefill. `assets/js/design.js`: three.js garden room designer (three.js r160 vendored in `assets/js/vendor/`).
- `assets/media/`: photos as `-800` / `-1600` pairs in both `.jpg` and `.webp`, used in `<picture>` (WebP source + JPEG fallback; srcset `w` values are the real pixel widths). Videos: hero.mp4, interior.mp4, why-snod.mp4 with posters. Real Snod photos only. When adding a photo, make both sizes in both formats.
- Links and paths: internal links use clean URLs (`/about`, `/contact?room=classic`), matching the canonical tags and sitemap.xml. Asset paths start with `/assets/` so the 404 page works at any depth.
- Videos further down a page use `data-lazy` with `<source data-src>`; site.js loads them near the viewport and pauses them off screen. No autoplay with prefers-reduced-motion (the hero shows its poster instead).
- thank-you and 404 are `noindex` and left out of the sitemap.
- Contact form is a Netlify Form named `enquiry` (honeypot `company-website`; hidden fields cladding, frame, extras filled from URL params by site.js), notifications go to admin@snod.scot. On phones the form comes before the "What happens next" text.

## Brand
- Colours: olive #8A8259, charcoal #1E1E1C, cream #F2EDE3, gold #E6C27A, brass #B08D57, paper #F5F2EC, bone #EBE6DB, sage #E6E3D3, olive-ink #6B6443.
- Fonts: Outfit (logo, body), Instrument Serif italic (accent words only).
- Slogan: CRAFTED FOR LIVING (spaced Outfit capitals). "Snod" in sentences, SNOD as display, "Snod Ltd" for legal.
- Premium, calm, honest. No hype, no green tick emojis.

## Facts that must stay accurate
- Prices: Compact 3x3m £16,995; Classic 5x3m £22,995; Grand 6x4m £28,995 ("Best value per m²"). Bespoke = price on application. Extras priced at survey. Price line: "The price you see is the price you pay. Nothing added on top."
- Flooring: laminate or LVT, the customer's choice. Door frames: black or anthracite shown; other colours including white on request.
- Payments: no deposit for price or survey; deposit to book, staged payments during the build, balance on handover.
- Guarantees: 5-year structural (transferable), 20-year EPDM roof (manufacturer-backed), doors/windows 2 years, fixtures 1 year.
- Cladding: composite only (slatted vertical; wood grain vertical or horizontal) in walnut, black, charcoal, light grey, beige. No timber cladding. No white in the 3D model.
- Only publish claims the owners have confirmed in writing (e.g. insurance, accreditations). Planning: "in most cases" not needed, checked at free survey.
- This repository is public: never commit passwords, API keys, customer details or private business notes.
