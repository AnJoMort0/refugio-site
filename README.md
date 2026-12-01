# O Refúgio Website and Admin Prototype

Responsive, multilingual public website and browser-based administration prototype for the O Refúgio holiday home in Pedorido, Portugal.

## Current state

This repository contains a feature-rich static prototype rather than an empty scaffold:

- Public pages for the property, gallery, booking requests, contact, local guide, guest stay, confirmations, and errors.
- Portuguese, English, French, and Spanish public content.
- Availability, seasonal/date pricing, discounts, guest pricing, services, and booking-request simulation.
- A Portuguese admin application for reservations, requests, calendar, prices, services, expenses, staff, work time, messages, marketing consent, statistics, exports, and audit history.
- Responsive desktop and phone layouts, including touch calendars, compact admin navigation, and an installable admin PWA with a conservative offline shell.

The admin data and login are demonstrations stored in the current browser's `localStorage`. Do not use the prototype for real guest, identity, employment, payment, or financial data.

## Run locally

Use Node.js 22.12 or later and the checked-in npm lockfile:

```powershell
npm ci
npm run dev
```

`dev` serves structural source HTML from `public/`; translations load from the locale files. To review the generated website with its initial content and metadata already rendered:

```powershell
npm run build
npm run preview
```

Open `http://127.0.0.1:3000/`. The administration prototype is at `/admin.html`.

The build copies assets and derives initial HTML from the existing catalogue into ignored `dist/`. It never writes translated text into source HTML. Edit copy only in `public/locales/*.json`; rebuild the preview after changing source. Cloudflare's static asset directory is `dist/`. No deployment is performed by these commands.

## Quality commands

```powershell
npm run check
npm test
npm run build
npm run test:e2e
npm run locales:sync
npm run gallery:manifest
npm run images:optimize
npm run qa:audit
npm run qa:capture -- --url=http://127.0.0.1:3000/index.html --output=temp/home.png --width=390 --height=844 --locale=pt
```

- `check` validates JavaScript, JSON, page assets, locale parity, supported languages, translation references, message templates, gallery data, and admin PWA integrity.
- `test` exercises dates, pricing, gifts, conflicts, storage recovery, session validation, CSV safety and HTTP security. `test:e2e` starts the built preview on port 3002 and checks Chromium, Firefox and WebKit; install their binaries with `npx playwright install` if not already present.
- `images:optimize` uses the existing Playwright browser codec and a running local server (default port 3000) to regenerate the guide's WebP derivatives and metadata. Original JPEGs remain fallbacks.
- `qa:audit` captures page screenshots, axe findings and local load measurements from a running built preview; set `AUDIT_URL` if its port is not 3000. Evidence is written under ignored `temp/audit/after/`.
- `locales:sync` makes EN/FR/ES follow the structure and ordering of PT. It removes translations whose Portuguese key was deleted and stops if a new key still needs translation.
- `gallery:manifest` rebuilds the image manifest.
- `qa:capture` creates a repeatable Edge/CDP screenshot and reports viewport overflow metrics. Add `--admin --view=calendar` for an authenticated admin view.

## Content sources

- `public/locales/pt.json` is the structural source of truth for public UI copy.
- `public/locales/en.json`, `fr.json`, and `es.json` must have exactly the same schema.
- `public/locales/messages.json` is the single multilingual catalogue for admin guest-message and marketing templates.
- `public/js/config/site-config.js` centralises address, maps, public contact details, social links, creator credit, hosts, Wi-Fi, and guest-stay map links.
- `public/assets/images/manifest.json` drives the gallery.

Deleting a key from `pt.json` means deleting that content from the public product. Source page HTML must contain empty translation hooks and attributes. Public scripts must not contain Portuguese fallback copy that could bring deleted content back. The one exception is a minimal fatal locale-loading error in `js/main.js`, needed when the translation service itself cannot load. Never edit or commit generated `dist/` pages.

## Repository map

```text
public/
  *.html                  Public and admin entry pages
  assets/images/          Property, guide, and partner media
  css/                    Shared foundations and page-specific styles
  js/admin/               Admin auth, permissions, state, logic, and UI
  js/config/              Replaceable site-wide values
  js/pages/               Page controllers
  js/services/            i18n, pricing, and guest-stay data boundaries
  js/ui/                  Shared shell and interaction components
  js/utils/               Small domain-independent helpers
  locales/                Public UI and message catalogues
  admin.webmanifest       Install metadata for O Refúgio Gestão
  admin-sw.js             Admin-only static shell and offline fallback
scripts/                  Validation, locale sync, manifests, and visual QA
docs/                     Roadmap, architecture, workflow, design, deployment
```

Tracked design experiments live under `docs/design-explorations/`; `temp/` is reserved for disposable local QA output.

## Documentation

- [Living roadmap](docs/roadmap.md)
- [Archived long-form roadmap](docs/roadmap-archive.md)
- [Production migration and deployment](docs/deployment.md)
- [Beginner step-by-step deployment guide](docs/deployment-beginner-guide.md)
- [Owner and employee workflows](docs/owner-workflow.md)
- [Admin architecture](docs/admin-architecture.md)
- [All simulated backends and replacement contracts](docs/prototype-backends.md)
- [Production readiness audit](docs/audit/production-readiness.md)
- [Remediation and verification results](docs/audit/remediation-report.md)
- [Design system](docs/design-system.md)

## Production boundary

The static UI can be deployed for review, but real operation requires server-side authentication, D1 persistence, protected APIs, transactional email, private file storage, scheduled payment expiry, secure guest links, and compliant consent/unsubscribe handling. The recommended low-cost migration sequence is documented in `docs/deployment.md`.
