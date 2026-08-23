# Ceramic Studio, Davanagere

Marketing site for Ceramic Studio, a tiles, ceramics, bathroom fittings and
home surfaces showroom at 163/1 Ekaa Towers, Ellamma Nagar, Davanagere.

Next.js App Router, TypeScript, Tailwind v4, statically exported and deployed
to GitHub Pages.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export into ./out
npm run typecheck
npx eslint .
```

`npm run build` writes a fully static site to `out/`. Local builds serve from
the root; the GitHub Pages build sets `NEXT_PUBLIC_BASE_PATH=/Ceramic` so every
asset resolves under the repository sub-path.

## Deployment

`.github/workflows/deploy.yml` builds on every push to `main` and publishes to
GitHub Pages. Enable it once under **Settings, Pages, Source: GitHub Actions**.

Moving to a custom domain later means two edits: drop the `NEXT_PUBLIC_BASE_PATH`
value in the workflow, and change `site.url` in `src/lib/site.ts`.

## Where the content lives

Almost everything is in **`src/lib/site.ts`**. Address, phone, opening hours,
Google rating and reviews, the six collections, the six material families, the
six room types and the four studio pillars. Change the site by changing that
file.

**`src/lib/images.ts`** holds all 37 photographs as Pexels IDs with alt text and
photographer credit. `scripts/verify-images.html` opens them all in a grid so you
can spot a dead link or a photo that has drifted out of the palette.

### The rule this site is built on

Nothing on the site is invented. No product names, no prices, no sizes, no
brands, no stock claims, no fabricated testimonials, no made-up years in
business. The Google rating, the review quotes and the opening hours were read
off the live Google Business listing on 23 August 2026. If a fact is not in
`site.ts`, it does not appear on the page.

The photography is licensed reference imagery, not the showroom. Three places
say so in plain language: the footer, the inspiration page, and the credits
block on the about page. Keep those if you swap in your own photographs, or
remove them once every image is genuinely yours.

## Notable implementation choices

**No animation library.** Reveals run off one shared `IntersectionObserver` plus
CSS transitions, and the hero parallax is a single rAF-throttled scroll handler.
Lenis is dynamically imported and skipped entirely under
`prefers-reduced-motion`. This costs roughly 40KB less on mobile than
Framer Motion would.

**Images.** GitHub Pages has no image optimiser, so `src/lib/image-loader.ts`
hands sizing to the Pexels CDN. `next/image` still emits a real `srcset` across
eight widths, and `auto=compress` gets WebP where the browser accepts it.

**The map is a facade.** `MapPanel` renders a designed placeholder and only
loads the Google iframe when someone asks for it, which keeps third-party
JavaScript off the critical path.

**Fonts are vendored** in `src/fonts` rather than fetched from Google at build
time, so CI never depends on a network call. Latin subset only.

**The enquiry form has no backend.** It composes a WhatsApp message from the
answers. Nothing is stored, and there is no server to maintain.

## Things worth confirming before launch

- The Instagram and Facebook links in `site.ts` were found in public search
  results titled "Ceramic Studio | Davangere". Confirm both belong to this
  business, or delete them from `site.social`.
- `site.url` currently points at `https://ladwaneeraj.github.io/Ceramic`.
- Replacing the reference photography with real showroom photographs is the
  single biggest upgrade available to this site.
