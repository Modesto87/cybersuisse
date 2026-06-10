# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Layout

The actual application lives in the `cybersuisse/` subdirectory — the repo root only holds git/CI config. **Run all npm commands from `cybersuisse/`.**

This is the marketing website for cybersuisse.ch: a French-only (fr-CH) site for a Swiss freelance cybersecurity consultant targeting Swiss SMEs. All user-facing copy is in French.

## Commands

```bash
cd cybersuisse
npm run dev        # Vite dev server (kill a stuck one with: npm run kill — frees port 5000)
npm run build      # tsc -b --noCheck + vite build, then postbuild auto-runs scripts/prerender.mjs
npm run lint       # eslint src
npm run preview    # serve dist/ with production security headers
node scripts/validate-jsonld.cjs   # validate the JSON-LD blocks in index.html parse correctly
```

There is no test suite. `npm run build` is the main verification step; note that `--noCheck` skips type errors during build, so run `npx tsc -b` if you want actual type checking.

The postbuild step (`scripts/prerender.mjs`) launches headless Chromium via puppeteer, visits every route in its `ROUTES` array, and writes fully rendered HTML to `dist/<route>/index.html` so JS-less crawlers get complete pages. It exits non-zero if any route fails — a failing build after a routing change usually means `ROUTES` is out of sync with `App.tsx`.

## Architecture

React 19 + TypeScript SPA built with Vite 6 (SWC plugin), Tailwind CSS 4, Radix UI primitives with shadcn/ui components in `src/components/ui/`, Framer Motion for page transitions, React Router DOM 7. Path alias `@` → `src/`. Originated from the GitHub Spark template (which the root README still describes — ignore it).

### Routing / navigation pattern

`src/App.tsx` is the single source of truth for routes:
- A `PageType` union type lists every page; `routeMap` / `reverseRouteMap` translate between PageTypes and URL paths.
- Every page component is lazy-loaded and receives an `onNavigate: (page: PageType) => void` prop instead of using links/`useNavigate` directly.
- Pages live in `src/components/*Page.tsx`; blog-style articles live in `src/components/ressources/`.

**Adding a route requires touching four places**, or SEO/prerendering silently breaks:
1. `src/App.tsx` — lazy import, `PageType` member, `routeMap` + `reverseRouteMap` entries, `<Route>`.
2. `scripts/prerender.mjs` — add the path to `ROUTES`.
3. `public/sitemap.xml` — add the `<url>` entry.
4. The new page itself must call `applyPageSeo(...)` (see below).

### SEO system

This is the most load-bearing part of the codebase — most past commits revolve around it:
- `src/components/SEOHelpers.tsx` exports `applyPageSeo({ title, description, path })`, which upserts `document.title`, meta description, canonical URL, og:url, and fr-CH/x-default hreflang links. Every page component calls it.
- `src/components/SEOContent.tsx` renders `sr-only` H1/description/address blocks per page (i18n-driven) for crawlers and screen readers.
- `index.html` contains the JSON-LD structured data (LocalBusiness etc.). After editing it, run `node scripts/validate-jsonld.cjs`.
- The prerender step makes all of the above visible to crawlers without JS; the 400 ms settle delay in `prerender.mjs` exists so these `useEffect`-driven DOM writes land before HTML capture.

### i18n

i18next is configured French-only (`src/i18n.ts`, `supportedLngs: ['fr']`). All copy lives in `src/locales/fr.json` and is accessed via `useTranslation()`. Don't hardcode user-facing strings in components; add keys to `fr.json`.

### Security headers

The CSP lives in **three places** that must be kept in sync when adding an external script, font, or API origin:
1. `vite.config.ts` — header for dev and preview servers (dev additionally allows `ws:`/`wss:` for HMR and `'unsafe-inline'`/`'unsafe-eval'` for the React refresh preamble; preview/production gets the strict policy).
2. `public/.htaccess` — the authoritative production header (Apache hosting).
3. `index.html` meta tag — permissive fallback; when both header and meta CSP are present, browsers enforce the intersection, so the header stays authoritative.

Production `script-src` has **no `'unsafe-inline'`** — never add inline `<script>` blocks to `index.html` (JSON-LD `application/ld+json` is fine, it's inert). The consent-gated analytics loader lives in `public/js/consent-loader.js` for this reason. Keep `frame-ancestors 'none'` and the other hardening headers intact.

## Design system

- Brand palette is **navy + amber** ("brand-amber" era — see `CyberSuisse-Brand-Guidelines.md` for exact hex values and usage rules: blue = base/trust, gold = CTAs, red = sparing alerts only). Tailwind tokens: `brand-navy`, `brand-royal`, `brand-amber` (+ `brand-amber-hover`), `bg`, `fg-*`, plus full Radix color scales. The `accent-red-*` tokens are explicitly opt-in for offensive-security content only.
- Typography: Montserrat for headings (Black 900 for hero headlines), Inter for body text.
- 3D button styles (`.btn-primary-3d`, `.btn-secondary-3d`) are defined in `src/styles/buttons.css` and applied alongside shadcn `Button`.
- Icons come from `@phosphor-icons/react`; import individual icons only (the icons get their own manual chunk in `vite.config.ts`).
- Page transitions use the shared `pageVariants` in `App.tsx` and respect `useReducedMotion`.

## Caveats

- `cybersuisse/.github/copilot-instructions.md` is **outdated**: it describes a red/black "Red Team" theme and pages (PentestPage, OSINTPage, data-recovery) that were removed in the 5-page refonte. Trust `App.tsx` and this file over it.
- `PRD.md` and `src/prd.md` likewise predate the current 5-page architecture; treat them as historical intent, not current spec.
- The root `README.md` and `SECURITY.md` are leftover GitHub Spark/template boilerplate.
