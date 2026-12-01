# Production-readiness remediation report

1 December 2026. Baseline: `59384f4`; work branch: `audit/production-readiness-2026-12-01`. The application has been repaired and covered by regression checks for owner review. **It is not ready to accept real bookings.** Its backend, authentication, delivery and payment records remain intentional browser simulations, as requested. No deployment, real email, payment or production-data operation occurred.

## Subsequent independent verification

The [independent post-cleanup review](independent-review.md) supersedes the original verification limits where indicated. It found and repaired a group/gift interaction that discounted unoffered bike charges; remaining Lisbon date/default and zero-deposit issues; array-shaped invalid records; language races/retry failures; lost calendar/QR focus; guide tablet overflow and reduced-motion gaps; enlarged-text clipping; and preview header/path-policy issues. Original measurements below remain historical observations, not results of the expanded review.

The original private-page HTTP fixture assertions exercised 404s rather than successful private content; new fixtures now verify actual 200 private responses and isolation of header configuration. Worker privacy-exclusion branches now have direct behavioral coverage. A proper redacted Gitleaks scan supersedes the eight-pattern scan: findings remain classified and visible, including synthetic public hashes that must be removed during production migration.

The desktop map's 11 raw axe target-size nodes remain recorded. Independent review verified the WCAG spatial-map exception and keyboard equivalents for every listed/partner destination; clustering is not required solely to silence the scanner. Actual Chromium zoom and native default-font resizing have now been exercised; screen-reader/real-device and deployed-hosting verification are still outstanding. Current commands, counts, evidence and the three separate readiness assessments are in the independent report.

## Scope and preservation

The initial findings are retained in [production-readiness.md](production-readiness.md). Existing changes to the beginner deployment guide, package configuration and image manifest were preserved, together with the existing skills and lockfiles. A starting patch/status snapshot is retained locally in ignored `temp/audit/pre-audit-*`. No reset, push or commit was performed.

Three subsequent user decisions govern the result:

1. Preserve final guest-facing booking/confirmation language and complete prototype interactions. Keep simulation details in [prototype-backends.md](../prototype-backends.md), without public demo banners or localhost-only gates.
2. Retain recognizable `reservas@orefugio.example` and `+351 000 000 000` review contacts in `site-config.js`. Phone and WhatsApp destinations derive from the single phone value. These are intentional owner-requested templates, not verified live contacts.
3. Keep public copy exclusively in i18n. Public source HTML contains empty translation hooks/attributes. `npm run build` derives initial rendered text and metadata into ignored `dist/`, without changing source HTML. The minimal fatal catalogue-loading error in `js/main.js` is the documented necessary exception. Admin retains its established Portuguese controller/catalogue boundary.

## Actual architecture

Native HTML/CSS/JavaScript ES modules, with four public languages and a Portuguese administration application. Node 22/npm provide development, validation, image generation and a small static build. There is no frontend framework, runtime npm dependency, server API, database, Supabase integration, email transport, payment provider, webhook or calendar synchronization.

Public booking now uses the existing admin repository adapter, rather than a second storage implementation. Shared modules own civil dates/Lisbon time, seasonal price precedence, group reductions, blocking statuses, gallery rendering and prototype storage keys. The future server must become authoritative; sharing browser code does not provide trust or concurrency protection.

Cloudflare assets now point to `dist/`. Explicit `.html` routes and the admin PWA paths are preserved; `_redirects` sends `/` to `/index.html`. The local preview mirrors static headers/redirects. Actual Cloudflare deployment behavior remains unverified.

## Implemented changes

### Booking, dates, money and persistence

- Reject rollover dates and timestamp-shaped civil dates; count nights across DST using calendar days. Arrival cutoffs and guest stay selection use Lisbon time independently of the visitor's zone.
- Share seasonal precedence per price field, preserve intentional zero rates and apply active group reductions consistently in public/admin calculations. Preserve established rates, capacity, child ages, gifts, deposit choice and cancellation/payment policies.
- Use `[arrival, departure)` and common blocking statuses; adjacent stays remain valid. Website requests alone do not hold nights. Preserve the established explicit owner conflict override.
- Propagate failed saves, retain the filled form, prevent duplicate submissions and release the submit control after navigation back. Generate collision-resistant public request IDs and safe sequential admin IDs after deletions.
- Preserve corrupt/incompatible snapshots byte for byte; report recovery errors rather than silently deleting/reseeding data. Failed writes leave the original snapshot intact.
- Keep booking receipts in expiring tab-scoped storage; remove personal details/prices from confirmation/contact URLs and scrub legacy query parameters. Confirmation no longer trusts URL totals or recalculates the quote independently.
- Validate prototype sessions against known users/roles and valid lifetimes; check expiry on operations and visibly return to login. Employee capabilities remain narrower. These are prototype behavior checks, not real authorization.
- Escape CSV separators and neutralize formula-like input. Validate administrative civil-date inputs and avoid clearing dirty state before successful persistence.

### Security, privacy and operation

- Add compatible restrictive CSP, framing/MIME/referrer/permissions policies and preview `noindex`. Sensitive guest/receipt pages use `no-store`; admin/service-worker files require revalidation. Inline scripts/eval remain disallowed; inline styles are still needed by current dynamic UI/Leaflet.
- Harden preview path containment, including realpath/symlink escape, encoded traversal, malformed/null paths, dotfiles, configuration files, case variants and Windows alternate data streams. Return genuine 404/400/405 responses and handle stream failures.
- Limit PWA caching to a versioned static allowlist; pass APIs, authorized/private/no-store/redirected/cross-origin requests through. Offline API requests fail instead of returning a cached success.
- Keep forms inert until initialization succeeds and show a useful failure status. Neither form sends personal details through a GET navigation.
- Load the Google embed only after deliberate activation. Preserve OSM attribution and send origin-only tile referrers; add no analytics, tile prefetch or offline tile cache.
- Reject unsafe guide URL schemes/embedded credentials, handle malformed hashes and denied preference storage, and omit unconfigured social/host/Wi-Fi destinations. Add the official electronic complaints-book link without inventing operator registration or legal policies.

### UI, accessibility and performance

- Preserve the original photography, wordmark, typography, earth/forest/gold palette and editorial layouts.
- Use a native modal gallery with Escape, contained focus, focus restoration, mobile navigation, keyboard controls and existing zoom/pan/swipe behavior. Replace JS masonry measurement with CSS columns.
- Repair language disclosure semantics/focus, custom-select label names, locked options, mobile navigation dismissal, skip navigation, focus visibility, reduced motion, contrast and the tablet footer overflow.
- Give the icon-only contact link at the 412-pixel breakpoint an i18n-derived name, and omit unconfigured social anchors from generated markup rather than leaving empty destinations.
- Remove carousel autoplay/cloning/timers and preserve manual scrolling/arrows/keyboard controls.
- Add measured image dimensions, lazy loading and appropriate hero priority. Generate 55 responsive WebP guide derivatives from 29 existing photographs; retain original JPEG fallbacks. Use existing category artwork where a guide listing has no supplied photograph, avoiding nonexistent file requests.
- Render initial catalogue-derived content/metadata in the build to reduce layout shifts without duplicating editable copy in HTML. Reserve guest-summary/emergency space and derive guest navigation columns from actual visible items.
- Make phone admin summary strips focusable and associate generated-message textareas with their visible headings. Browser coverage now scans all 11 authenticated owner views at phone and desktop widths.

## Findings and final dispositions

Each original finding has one of the requested dispositions; partial repairs and remaining dependencies are explicit.

| ID | Status | Evidence and remaining work |
| --- | --- | --- |
| A01 | Deferred with justification | Prototype session expiry/role checks and employee UI denial are tested. Real identity, server authorization and cross-user isolation require the intentionally deferred backend. Critical blocker for real operation. |
| A02 | Deferred with justification | Failed-save and duplicate-submit behavior is fixed and tested. Intended success copy is retained at the user's request; booking/contact delivery still needs a real durable API/mail service. Every simulation is inventoried. |
| A03 | Fixed and verified | Browser tests cover PII-free navigation, refresh, expired receipts and forged/legacy query strings. Confirmation no longer trusts query totals. |
| A04 | Fixed and verified | Domain tests prove shared per-field seasonal precedence, zero prices, minimum paid adults, group reductions and gift caps; browser request/receipt journey passes. Historical quote snapshots remain A07. |
| A05 | Fixed and verified | Strict/leap/DST/calendar tests plus a visitor-in-New-York browser check on either side of 15:00 Lisbon. |
| A06 | Fixed and verified | Corrupt/version-mismatched snapshots survive; quota/save failure preserves original data and blocks false success. |
| A07 | Deferred with justification | Transactional overlap protection, server idempotency, immutable quotes, trustworthy audit and scheduled payment expiry depend on the future backend. Manual-transfer policy remains unchanged. |
| A08 | Fixed but verification blocked | Local HTTP/browser tests verify server containment, headers, CSP compatibility, routing and PWA exclusions. Deployed Cloudflare/TLS/access/cache behavior cannot be verified without separately authorized staging deployment. |
| A09 | Requires owner input | User explicitly requested recognizable email/phone templates. Other unknown destinations are omitted. Real contacts, hosts, Wi-Fi and intended social links must be supplied before launch. |
| A10 | Requires owner input | Official Portugal/EU research and complaints portal link completed. Operator identity, AL record, privacy/retention/processors, terms and existing review/photo provenance require confirmation; no invented legal claims. |
| A11 | Requires owner input | Actual local third-party/storage inventory recorded; Google activation and OSM referrer behavior repaired. Hosting-specific privacy/consent assessment and approved notice still require the operator. |
| A12 | Requires owner input | Catalogue-derived initial metadata, proper local 404s, checks/tests/build and CI added. Final domain, canonical/social/sitemap/indexability require actual hosting/content decisions. Preview-wide noindex is intentional; remote CI is not yet run. |
| A13 | Deferred with justification | Public mobile and authenticated admin scans, widths, keyboard/modal tests and screenshot review cover repaired UI. Desktop guide retains 11 overlapping map-marker target-size findings. The same destinations have list controls/directions and zoom; validate that equivalent navigation or implement clustering before accessibility sign-off. No rule was suppressed. Screen-reader/real-device/browser-zoom acceptance remains outstanding. |
| A14 | Fixed and verified | Shared domain/storage/gallery responsibilities consolidated, unused helpers/exports removed and tool findings reviewed. Large admin-controller decomposition and the remaining authorization-separated 18-line work-form duplicate are deferred to focused backend/staff-workflow work. |

## Verification and measurements

Project/syntax checks, 19 Node behavioral tests, the static build and all 48 Chromium/Firefox/WebKit cases pass (4.4 minutes; zero skipped, unexpected or flaky cases). The checker validates 45 scripts, seven JSON files, 11 pages, 683 referenced translation keys, five message templates and 14 gallery photographs. A before/after SHA-256 comparison also confirms that the build leaves all 11 source HTML files unchanged.

After the final Lighthouse-discovered header-name repair, all nine focused public route/layout/language cases passed again across the three engines (2.1 minutes), including the 412-pixel regression. The original complete suite and this focused follow-up are recorded separately in `temp/audit/e2e-final.json` and `temp/audit/e2e-public-final.json`; this does not represent 57 distinct browser tests.

Applicable tests cover dates/DST/timezones, pricing/discounts, conflicts, persistence errors, session/permission behavior, CSV/URL safety, HTTP containment/headers, public routes, mobile navigation, gallery focus, booking/contact/receipt failure paths, map activation, locale failure and offline shell behavior. Authenticated owner tests use the actual phone menu, check all 11 views at 375/1440 and scan each with axe in every engine. The final independent Edge capture of those 22 admin states also reports zero axe findings, script errors and page overflow. Additional EN/FR/ES home/booking/contact captures at 375/1440 correctly load their languages with zero script errors/overflow.

No configured ESLint or TypeScript pipeline exists. Database migrations/indexes, API authorization/concurrency, real recovery/password reset, provider payments/webhooks, real mail delivery and backup restoration have no implemented target here; those tests are deferred requirements for the backend, not passing frontend tests.

### Rendered before/after evidence

The following are single local Edge samples at 375 CSS pixels, without Lighthouse throttling. They are useful for layout/initial-render comparison, not reliable cross-run speed rankings: process contention, caching and timing differ. No LCP improvement is claimed where the sample is slower. Metrics were recorded before forcing offscreen photographs to load for evidence screenshots; zero failed photo decodes were then verified. Axe counts are affected nodes, not a count of independent WCAG failures.

| Page | Axe nodes before → after | CLS before → after | LCP ms before → after |
| --- | --- | --- | --- |
| Home | 13 → 0 | 0.293 → 0.011 | 608 → 772 |
| Accommodation | 11 → 0 | 0.390 → 0.001 | 280 → 348 |
| Gallery | 9 → 0 | 0.600 → 0.001 | 144 → 124 |
| Booking | 41 → 0 | 0.667 → 0.019 | 252 → 204 |
| Contact | 13 → 0 | 0.465 → 0.001 | 128 → 156 |
| Local guide | 10 → 0 | 0.358 → 0.001 | 124 → 268 |
| Guest stay | 13 → 0 | 1.091 → 0.001 | 164 → 176 |
| Booking confirmation, empty receipt | 9 → 0 | 0.492 → 0.001 | 120 → 140 |
| Contact thank-you | 9 → 0 | 0.136 → 0.001 | 108 → 152 |
| 404 presentation | 9 → 0 | 0.504 → 0.001 | 124 → 136 |
| Admin login | 1 → 0 | 0 → 0 | 148 → 80 |

All 22 public/login route-width captures (375/1440) returned expected content, with no page/console errors, failed network responses, broken loaded photos or visible empty links. At 1440, the guide retains the 11 marker target-size findings described in A13; all other captures have zero axe violations. Additional home/booking/contact/admin checks at 320/768/1024 found zero page overflow. The initial 768-pixel footer overflow was 16 pixels; final is zero. Firefox/WebKit smoke samples also returned expected content with no script errors/overflow. Direct nested unknown URLs return HTTP 404 with working assets/navigation, independently of requesting the `/404.html` presentation directly.

| Evidence | Before | After |
| --- | --- | --- |
| Home, 375 | [Screenshot](screenshots/home-before-375.png) | [Screenshot](screenshots/home-after-375.png) |
| Booking, 375 | [Screenshot](screenshots/booking-before-375.png) | [Screenshot](screenshots/booking-after-375.png) |
| Authenticated admin calendar, 375 | No authenticated baseline retained | [Screenshot](screenshots/admin-calendar-after-375.png) |

The home, booking, gallery and authenticated phone calendar screenshots were visually inspected. Existing brand/photos and final booking copy remain intact. The complete local capture set and machine-readable observations are in `temp/audit/baseline/` and `temp/audit/verified/`; older intermediate captures are not the final record.

The 55 guide image derivatives total 3,067,504 bytes across both generated size sets, versus 30,329,780 bytes for their 29 original JPEGs (about 90% less). Smaller originals produce only one distinct size. This compares the generated asset collection, not actual per-page transferred bytes. Browser responsive selection reduces transfers; originals remain for rendering fallback and photo preservation.

### Mobile Lighthouse comparison

Lighthouse 13.6.0 used the installed Edge browser with the same default mobile settings and categories. The original homepage was reconstructed from HEAD `59384f4` into an isolated directory on loopback port 3003; the final generated homepage ran on port 3004. These are single laboratory runs, without production hosting or real-user data. The final run has no tool warnings.

| Measure | Original homepage | Final generated homepage |
| --- | ---: | ---: |
| Performance | 77 | 94 |
| Accessibility | 81 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 63 |
| LCP | 5.43 s | 2.95 s |
| CLS | 0.079 | 0.028 |
| Total blocking time | 111 ms | 4 ms |
| First contentful paint | 1.36 s | 1.51 s |

The SEO reduction is the deliberately retained preview-wide `noindex`; all other final SEO checks pass. Indexability must change only with the real domain and launch decisions, not to improve a prototype score. Accessibility 100 applies to this homepage audit, not a WCAG certificate or the unresolved desktop map markers.

**Additional finding P01 — Deferred with justification:** the measured LCP remains above the 2.5-second target. Render-blocking CSS/dependency loading and photo delivery remain lab opportunities; validate final HTTPS hosting, compression/caching and field behavior before changing the asset/style pipeline further. A tested uncropped hero WebP at quality 0.84 was 133,614 bytes versus the existing JPEG's 121,506 bytes; that attempted derivative was removed. No quality sacrifice, fabricated photo, framework change or new optimizer dependency was retained to chase the score.

INP was not measured. Total blocking time is a lab diagnostic, not a substitute for field INP. No field Core Web Vitals, real-user monitoring, production uptime or load capacity is claimed. Reports: `temp/audit/lighthouse-before.json` and `temp/audit/lighthouse-final.json`; the intermediate `lighthouse-after.json` preceded the final header repair and is not the final comparison.

### Security and cleanup evidence

- `npm audit`: zero known advisories in the installed npm dependency tree; lockfile consistency checked. This does not audit the CDN Leaflet library, underlying browser/OS, or a future backend.
- Eight credential patterns across the current text working tree/generated output and all-ref history diffs from 50 commits: zero matches. This is not a full verified Gitleaks/entropy/binary scan; no secret values appear in the report.
- Knip 6.49.0: no actionable unused files/dependencies/exports. One unresolved `/js/admin/admin-auth.js` import inside a browser-evaluated test is a reviewed false positive; the tool exits 1 for it, rather than a claimed clean zero exit.
- jscpd 5.4.3, JavaScript at 100-token/8-line thresholds: 2 clones / 27 duplicated lines before, 1 clone / 18 lines after (0.182% to 0.128% of qualifying source lines). Retained work-form payloads have different owner/self permission and record-resolution boundaries.
- `git diff --check` passes. Runtime/development dependencies removed: none. Added permanent dependencies: none.

Removed obsolete public exports/select wrapper and empty `public/js/core/.gitkeep`; replaced carousel timer/clone and JS masonry machinery, duplicated seasonal/request-storage/confirmation-pricing code. No public routes, real photographs, business policies or working admin features were removed. Tracked design experiments and original photographs were retained deliberately.

See [research-and-tools.md](research-and-tools.md) for verified versions, skill usage, official sources, scanner limitations and structural decisions. Raw local evidence is in ignored `temp/audit/`; representative screenshots are retained with this report.

### Modern Web Guidance

The retrieved performance and image-priority guidance informed the catalogue build, image dimensions, responsive derivatives and native loading. I kept normal loading priority for ordinary lazy photos ("Use lazy loading ALONE for standard below-the-fold images") and prioritized the hero, rather than promoting every image. Necessary JPEG rendering fallbacks remain asset fallbacks; public text stays in i18n. Forms, dialog, accessibility and security/privacy guidance also informed the earlier repairs; exact sources and verification limits are in the research log.

## Production-readiness decision

The applicable repository audit/remediation phases are complete; unresolved backend, owner-input and external verification requirements are explicitly dispositioned above. Owner review can proceed with final copy and synthetic data. Production remains blocked by actual server authentication/authorization, durable shared persistence, transactional availability/quotes, delivery/reconciliation, private guest access, owner-approved business/legal inputs and staging/operational acceptance. A browser password, noindex, local role checks or success page cannot satisfy those requirements.

The next implementation work is the adapter migration described in [prototype-backends.md](../prototype-backends.md), using the existing proposed migration sequence in [deployment.md](../deployment.md). The remaining [owner and infrastructure checklist](owner-inputs.md) distinguishes decisions/data from code work. Root [AGENTS.md](../../AGENTS.md) now records the actual architecture, commands, copy ownership, business/security invariants, skills and definition of done.
