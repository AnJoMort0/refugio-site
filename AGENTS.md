# O Refúgio repository guidance

## Purpose and boundaries
- A holiday-home website for Pedorido, Portugal, with public PT/EN/FR/ES pages and a Portuguese admin application.
- Native HTML/CSS/JavaScript ES modules; Node 22.12+ and npm. No frontend framework, runtime package dependency, database, server API, real email transport or payment provider exists.
- This is an owner-review prototype with final product copy. Preserve the intended finished experience. Do not replace copy with demo banners, simulated-submit labels or localhost-only gates.
- All simulated systems and removal/replacement contracts are in [docs/prototype-backends.md](docs/prototype-backends.md). Use synthetic data only; never launch it for actual bookings without the documented backend/security work.
- Do not add new simulated backends or placeholder features without an explicit requirement; document every authorized simulation and its replacement boundary.

## Files and single sources of truth
- `public/*.html`: structural public entry pages and admin loading shell.
- `public/locales/pt.json`: public copy/schema authority; EN/FR/ES must match its exact schema/order. Change commas and wording here, not in HTML.
- **Never put Portuguese fallback text in public source HTML**, including translated titles, alt text, labels and placeholders. Keep `data-i18n` contents and translated attributes empty.
- `public/locales/messages.json`: multilingual operational/marketing message templates.
- `public/js/config/site-config.js`: property/configuration data. The user explicitly wants recognizable review templates `reservas@orefugio.example` and `+351 000 000 000` until real contacts arrive. Phone/WhatsApp destinations derive from that number. Do not invent other contacts.
- `public/js/pages/`: page orchestration; `ui/`: shared browser interactions; `services/`: pricing, data adapters, locale loading, gallery data; `utils/`: small reusable primitives.
- `public/js/admin/`: prototype auth, permission catalogue, repository, seed, business logic and UI. Admin remains Portuguese in its dedicated controller; preserve that established boundary.
- `public/assets/images/manifest.json`: gallery metadata. `config/guide-images.js` and guide WebPs are generated photo metadata/derivatives; original JPEGs remain fallbacks.
- `scripts/build-site.mjs`: generates initial HTML from the catalogue into ignored `dist/`; source HTML is never rewritten. Do not edit/commit `dist/`.
- `docs/`: architecture, workflows, design, backend migration and audit evidence. `temp/`: disposable, ignored QA artifacts.

## Commands
```powershell
npm ci
npm run dev
npm run check
npm test
npm run build
npm run test:e2e
npm run preview
npm run locales:sync
npm run gallery:manifest
npm run images:optimize
npm run qa:audit
```
- `dev` serves source on `127.0.0.1:3000`; translations load at runtime. `build` produces the stable initial rendering for `preview` and Cloudflare assets (`dist/`). Rebuild after editing source.
- Preserve `.html` routes and PWA paths. Cloudflare HTML handling is disabled; `_redirects` maps `/` to `/index.html`. The preview implements this repository's literal redirects and exact/global header rules; actual Cloudflare behavior still needs staging verification.
- Browser tests start the built site on port 3002 and use Chromium, Firefox and WebKit. Existing browsers may be reused; otherwise install with `npx playwright install` after reviewing environment requirements.
- `images:optimize` needs a running local server (default port 3000; optional URL argument). It uses installed Playwright/native codecs, not a new imaging dependency.
- `qa:audit` needs a running built preview; `AUDIT_URL` overrides port 3000 and the optional first argument changes the output directory. Uses Edge on Windows, Chromium elsewhere.
- The checker performs real JS syntax checks and fails if subprocesses cannot run. There is no configured ESLint or TypeScript pipeline; do not claim they ran.
- Do not regenerate the image manifest as an unrelated check over user-edited metadata.

## Change discipline
- Before implementing a feature, search for existing implementations, shared utilities, configuration and relevant tests.
- Extend the existing authoritative implementation rather than creating parallel logic.
- When replacing functionality, remove the obsolete implementation after verifying its references.
- Do not introduce new configuration values, dependencies, storage keys or abstractions without a concrete requirement.
- Keep changes scoped to the requested task. Report unrelated findings separately rather than silently expanding the scope.
- Preserve established user decisions unless explicitly superseded.

## Multilingual changes
- Every public-facing content change must account for PT, EN, FR and ES.
- Verify catalogue key parity, interpolation variables and translated attributes.
- Translations must preserve meaning while sounding natural in each language.
- Do not translate property names, URLs, identifiers or configuration values unless explicitly required.
- Test language switching, persistence and initial rendering after relevant changes, including delayed/failed catalogue requests. A stale response must not overwrite a later selection.

## Booking and pricing invariants
- Capacity six, at least one adult, minimum charge for two adults, public minimum two nights; child ages 0–12.
- Property civil dates/time use `utils/date.js` and Lisbon time, including admin defaults, reminders, promotions and monthly/rate filtering; arrival 15:00–19:00, departure 08:00–10:00. Earliest arrival is tomorrow before 15:00 Lisbon, otherwise two days ahead.
- Stay intervals are `[arrival, departure)`. `services/booking-rules.js` owns blocking statuses: awaiting payment, confirmed, checked in. Requests alone do not reserve dates.
- `services/pricing-promotions.js` owns per-field seasonal precedence and active group reductions; `discount-gifts.js` owns gift caps. Cap gifts against each remaining eligible category after group reductions; accommodation gifts cannot consume bike/deposit charges. Do not duplicate these rules in page controllers or confirmations.
- `admin/admin-logic.js` calculates administrative totals/conflicts/reports. Owner conflict overrides are an explicit established rule; employees cannot obtain that capability.
- Current demo base rates are €70/adult-night, €65/child-night, €5/bike-day, optional €200 security-deposit prepayment. Use configured/seed rules; do not invent charges or policies.
- Preserve approved cancellation/payment wording. There is a manual-transfer workflow, not online payment processing. A frontend success page is never proof of payment.
- Future backend writes need transactional overlap protection, idempotency, authoritative totals/status transitions and immutable quote snapshots. Current browser calculations cannot provide live booking integrity.

## Backend migration discipline
- Treat [docs/prototype-backends.md](docs/prototype-backends.md) as the authoritative inventory of temporary systems.
- When replacing a simulated system, implement and test its production replacement before removing the corresponding prototype adapter.
- Do not maintain two competing sources of truth for the same business data.
- Update the replacement inventory as each migration is completed.
- Remove obsolete seed data, public credentials and simulated success paths from production artifacts.
- Never describe the application as production-ready while critical backend, security or owner-input blockers remain.

## Security and privacy
- Browser auth, localStorage roles and seed data are demonstrations, not a security boundary. Future APIs must deny anonymous, unauthorized and cross-user access independently of the UI.
- Never store real identity, guest, employment, financial data or credentials in this prototype/public bundle/Git. Never modify production records, send real emails, initiate payments or deploy without explicit authorization.
- Do not invent operator identities, legal terms, retention periods, amenities, reviews or business claims. Record missing verified inputs in the owner checklist and preserve approved policies.
- Keep sensitive confirmation details out of URLs. The temporary receipt is tab-scoped and expires; replace it with an authorized server receipt when implementing the backend.
- Preserve corrupt/incompatible browser snapshots and report errors. Never silently delete/reseed them, swallow a failed write, or show successful persistence after failure.
- Keep duplicate submission guards, strict dates, CSV formula protection and safe URL handling. Use text nodes/escaping for untrusted content.
- Keep CSP/security headers in `public/_headers` and verify them with the built local preview. Worker/API responses need their own headers when implemented.
- The PWA caches only its static allowlist, never APIs, authorization-bearing requests or private/no-store responses. Bump cache version when changing the shell contract and test offline loading.
- Google embedding is deliberate activation only. OSM tiles send origin-only referrers to satisfy the provider policy; no personal query data. Do not add analytics, trackers or a generic consent banner without an actual requirement.
- Public copy comes from i18n. The only copy fallback is the minimal fatal locale-loading error in `js/main.js` when the catalogue itself is unavailable; do not expand fallback usage.

## Design, dependencies and verification

- Preserve the property photography, wordmark, earth/forest/gold tokens and existing serif/sans typography. Incremental repairs only; no new framework, font, animation library or rebrand without authorization.
- Follow [docs/design-system.md](docs/design-system.md). Prefer semantic/native controls, visible focus, accessible names matching visible text, keyboard dismissal and reduced motion. Preserve logical focus when replacing controls. Use native dialog behavior rather than rebuilding focus traps.
- Test meaningful changes in a real browser at 320, 375, 768, 1024 and 1440 pixels, plus 200% text sizing and browser zoom when relevant. Controls/content must remain available as layouts wrap. Inspect screenshots as well as axe, console/network and keyboard behavior; automated scans are not WCAG certification.

### Skill selection and usage

- `modern-web-guidance`: consult before HTML/CSS/browser-JS changes. Prefer modern, interoperable native browser capabilities over unnecessary libraries, polyfills and legacy workarounds.
- `web-design-engineer`: use for designing and implementing new interfaces, improving existing components and evaluating responsive layouts.
- `web-design-guidelines`: use for rendered design, usability and accessibility QA, including interaction states, forms, navigation and visual consistency.
- `hallmark`: use when designing genuinely new pages or substantial new interfaces to prevent generic AI-generated design patterns. Use audit or polish workflows for existing pages unless a redesign is explicitly authorized. Do not apply its predefined themes over the established O Refúgio design system.
- `unslop`: use for specifically requested visual reviews and incremental polishing of existing interfaces. Begin with a read-only assessment and identify concrete problems before editing. If the interface already meets the established design requirements, leave it unchanged.
- `untangle-codebase`: use for justified structural improvements, duplicated logic, unnecessary coupling and maintainability problems. Preserve established architectural boundaries and authoritative implementations.
- `prune-tests`: use only when reviewing redundant or obsolete tests without behavioral value. Preserve regression coverage, security assertions, accessibility checks and business-rule verification.

### Skill boundaries

- Select only the skills relevant to the requested task. Do not invoke every installed skill for every change or run overlapping reviews without a concrete reason.
- The repository's AGENTS.md, documented architecture, design system, approved business rules and explicit user decisions take precedence over generic skill recommendations. User authorization overrides redundant skill checkpoints.
- Hallmark and Unslop must preserve the existing visual identity, real property photography, approved content, native HTML/CSS/JS architecture and multilingual structure.
- Do not introduce new themes, generated imagery, decorative animations, generic components, external design services or paid tools without authorization.
- Do not change approved copy, booking behavior, pricing, authentication, permissions or accessibility behavior for aesthetic reasons.
- Treat previously accepted cleanup and audit results as the baseline. Do not reopen completed work unless a regression, new requirement or independently verified defect justifies it.
- Keep shared skills project-local under `.agents/skills/` and version-controlled where appropriate. Review third-party instructions, executable scripts, dependencies and licensing before installation or updates.
- Do not automatically reinstall or update working skills. Reuse existing browser and audit tooling where possible.
- Skills are guidance, not evidence of correctness. Verify their recommendations against the actual repository, rendered interface and applicable tests.

### Dependencies and implementation

- Avoid speculative compatibility layers and tests that mirror implementation details.
- No unnecessary runtime dependencies or uncontrolled major upgrades. Keep npm lockfile consistent. Use temporary/cached audit tools when practical.
- Do not introduce React, Tailwind, shadcn or another frontend framework/component system solely to satisfy a skill recommendation.
- Prefer extending existing components, design tokens and shared utilities over importing or generating competing implementations.

### Verification and completion

- Definition of done: applicable check, unit/integration tests, build and browser tests pass; relevant UI evidence reviewed; known blockers documented accurately. Preserve user changes, update audit notes, and never claim unperformed verification.
- Match verification scope to the actual changes. Run targeted checks first and broader regression tests when shared behavior is affected. Do not repeat unrelated comprehensive audits.
- Preserve established performance and accessibility baselines. Do not sacrifice functionality, photography quality, usability or maintainability to improve automated scores.
- Open launch blockers, owner inputs, measurements and audit dispositions live in [docs/audit/remediation-report.md](docs/audit/remediation-report.md) and [docs/audit/owner-inputs.md](docs/audit/owner-inputs.md).

## Audit evidence
- Distinguish verified results from assumptions and recommendations.
- Record relevant commands, test outcomes and verification limitations. Private-page HTTP tests must verify successful private responses and their cache policy, rather than passing on missing-page responses.
- Do not suppress legitimate audit findings merely to improve scores.
- Do not optimise for Lighthouse scores at the expense of functionality, accessibility, photography quality or maintainability.
