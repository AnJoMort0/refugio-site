# Initial production readiness audit

Audit started 1 December 2026 (Europe/London). This records the pre-remediation state; final dispositions and verification belong in [remediation-report.md](remediation-report.md). No production systems are in scope.

## Baseline and preservation

- Starting branch `main`, HEAD `59384f4`. Existing changes: `docs/deployment-beginner-guide.md`, `package.json`, `public/assets/images/manifest.json`; untracked `.agents/`, `package-lock.json`, `skills-lock.json`. Preserve these. Local status and binary patch saved in ignored `temp/audit/pre-audit-*`; untracked files remain in place.
- Stack: buildless HTML/CSS/native JavaScript ES modules; Node 22.23.2 / npm 10.9.8 tooling; Cloudflare Workers static-assets configuration; no backend, database, Supabase, production authentication, payment provider, or email transport.
- `npm run check` initially passes (36 scripts, 7 JSON, 11 pages, 680 locale keys, 5 message templates, 14 gallery images), **but skips JS syntax checks after sandbox EPERM**. No existing behavioral tests, lint/type-check/build command, or CI workflow. Package dependencies are development-only Playwright and axe.
- Local server `http://127.0.0.1:3000`, started without regenerating the user-modified manifest. Browser baseline and additional tool evidence are collected separately.
- Five requested skills are present, readable, and mapped to the requested upstream repositories in `skills-lock.json`. User-authorized cleanup overrides redundant skill confirmation checkpoints and broad redesign/feature suggestions. No framework/database skill applies. Sites publishing is not applicable: existing local Cloudflare project, no deployment authorized.

## Application map

| Route | Responsibility and data |
| --- | --- |
| `/`, `/index.html` | Property discovery, photos, demo promotion |
| `/alojamento.html` | Accommodation and amenities |
| `/galeria.html` | Manifest-based photography and lightbox |
| `/guia-local.html` | Local guide, third-party map tiles/scripts |
| `/reservas.html` | Date/guest/service selection, browser-calculated estimate, local demo request |
| `/reserva-enviada.html` | Reads booking/contact/pricing details from query string |
| `/contacto.html` | Validates form, redirects with personal details; no message delivery |
| `/obrigado.html` | Static success claim; no actual receipt |
| `/qr.html` | Guest guide; projects browser-local reservation via guessable demo identifiers |
| `/admin.html` | Portuguese browser-only owner/dev/employee prototype, all data and permissions client-side |
| `/404.html` | Custom missing-page presentation |
| `/admin-sw.js`, `/admin.webmanifest` | Installable static admin shell; no secure offline data layer |

There are no API routes, server actions, database operations, webhooks, live payment operations, or external calendar synchronization. Target APIs/schema in deployment docs are plans, not implemented integrations. Public translations use PT schema with EN/FR/ES equivalents. Admin messages use `locales/messages.json`.

## Findings before remediation

| ID | Severity | Evidence / affected files | Proposed remediation and verification |
| --- | --- | --- | --- |
| A01 | Critical for live operation | `js/admin/admin-auth.js`, `admin-store.js`, `admin-permissions.js`: public hashes, editable sessions/roles/localStorage, no server authorization. README already calls this a prototype. | Keep explicit synthetic-demo boundary; prevent ordinary hosted use from masquerading as secure operation. True authentication/API/D1 migration requires separate architecture implementation and authorization. Test direct entry and local-demo boundary. |
| A02 | High | `pages/booking.js`, `pages/contact.js`, `obrigado.html`: simulated submissions with apparent successful delivery; storage errors swallowed. | Clearly identify demo and unavailable delivery, propagate persistence errors, prevent duplicate submission, test failed storage and no false success. |
| A03 | High | Booking/contact query strings contain names, email, phone, comments, ages and totals. Confirmation trusts query data. | Keep synthetic confirmation payload in tab-scoped storage; strip legacy personal query strings; remove duplicate confirmation pricing implementation; browser tests for no PII in URL and spoofed confirmation. |
| A04 | High | `admin-logic.js` and `services/pricing-promotions.js` duplicate seasonal precedence; partial dated overrides disagree. Public booking omits active group reductions. | One shared pricing responsibility, domain regression tests for precedence, zero values, reductions, gifts. No business-rate changes. |
| A05 | Medium | `utils/date.js` permits rollover invalid dates; property/visitor timezone boundaries differ. | Strict civil-date parsing and property-time helpers; leap year, DST, turnover tests. |
| A06 | High | `admin-store.js` silently reseeds malformed or incompatible snapshots. | Preserve original bytes and report failure; regression test recovery rather than overwrite. |
| A07 | High for live operation | Historical admin bills can change when global prices change; concurrent writes, idempotency, scheduled holds and booking uniqueness absent. | Document backend transactional and versioned quote requirements; do not invent live backend or payment behavior. |
| A08 | Medium | No static security response headers; dev server containment/error handling incomplete. | Cloudflare `_headers`, restrictive compatible CSP, private-page no-store/noindex, safe local server paths/methods/errors. HTTP and browser verification. |
| A09 | Medium | Placeholder `.example` email, zero phone, example.com social accounts, generic host contacts in `config/site-config.js`. | Suppress invalid links; retain missing values as owner inputs, never invent contacts. Browser broken-link checks. |
| A10 | High before accepting guests | Property address supports Portugal/EU; legal operator, approved policies, retention/processors and complaint requirements unverified. | Official Portugal/EU research, owner-input checklist; no invented legal text or compliance claim. |
| A11 | Medium | External Google embed, map tiles/CDN resources need actual network/storage review. | Prevent automatic unnecessary third-party contact where practical, inventory processor requests and document remaining consent determination. |
| A12 | Medium | Dynamic-only page titles/descriptions, absent canonical/sitemap/domain, no CI or behavioral coverage. | Meaningful static metadata; keep domain-dependent SEO owner-blocked, introduce proportionate regression checks/CI using existing tooling. |
| A13 | Medium | Public/admin accessibility, focus/keyboard, responsive layout and image behavior require rendered inspection. | Baseline and final axe, all five widths, keyboard checks and representative screenshots; no automated-only WCAG claim. |
| A14 | Low | Oversized admin controller, dead helper/exports and duplicated business logic candidates. | Dependency and duplicate analysis, review actual references before removal; preserve working scope. |

## Authoritative business rules observed

Capacity six; public minimum two nights; at least two paid adults; child ages 0–12; arrival 15:00–19:00, departure 08:00–10:00; earliest arrival tomorrow before 15:00 Lisbon, otherwise the day after. Nights occupy `[arrival, departure)`; `awaiting_payment`, `confirmed`, `checked_in` block dates. Website requests do not hold dates. An owner may explicitly override admin conflicts. Base demo rates €70/adult-night, €65/child-night, €5/bike-day; optional €200 security-deposit prepayment. Active group reductions and seasonal overrides come from seed/admin state; archived rules do not apply. Payment is manual prototype bookkeeping; 48-hour holds expire only during admin use, not on a server schedule.

## Sources and verification limits

- [OWASP HTML5 storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html): browser storage is not an authorization boundary.
- [Cloudflare static headers](https://developers.cloudflare.com/workers/static-assets/headers/): deployment configuration for asset response headers.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): accessibility target, including focus visibility and target sizing.
- GoogleChrome modern-web-guidance CLI executed successfully through reviewed temporary network access; forms guide retrieved and read. Installed skill is older than CLI corpus; local instructions preserved.

Additional verified tools, sources, measurements, and limitations will be recorded in the final report. No live hosting, DNS, owner identity, production backups, delivery, or real-user Core Web Vitals have been verified.
