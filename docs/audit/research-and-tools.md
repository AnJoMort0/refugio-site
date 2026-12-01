# Verified environment, skills, tools and sources

1 December 2026. Versions below were observed by installed manifests, successful execution or browser launch, not inferred from the request.

Independent-review addendum: [independent-review.md](independent-review.md) contains newer verification and corrections. Gitleaks 8.30.1 was subsequently obtained as temporary verified tooling and run with standard detectors/entropy, full redaction and all reachable history; the initial unavailable/eight-pattern entries below describe the earlier audit only. OSV-Scanner remains unavailable. The expanded review also verified actual Chromium zoom/default-font preferences, strengthened private-response/worker tests and investigated the Leaflet advisory separately from npm audit. No permanent dependency or deployment was added.

## Skills

All five requested `SKILL.md` files were read and are valid local instruction files under `.agents/skills/`; their upstream sources and installed commits are recorded in the existing `skills-lock.json`.

| Skill | Source | Use |
| --- | --- | --- |
| modern-web-guidance | GoogleChrome/modern-web-guidance | Forms, security/privacy, accessibility, native dialog and performance research; cached CLI executed, relevant guides retrieved/read. Installed skill revision differs from newer CLI corpus; no skill files were upgraded. |
| untangle-codebase | caldoai/skills | Dependency/semantic duplication review, code ownership and focused consolidation; independent initial domain/UI/security reviews informed remediation. |
| prune-tests | caldoai/skills | Reviewed new tests for meaningful behavior; no original behavioral suite existed, so no failing tests were deleted. Retained date, pricing, persistence/security and browser contracts. |
| web-design-engineer | ConardLi/garden-skills | Existing-UI preservation and browser acceptance references; retained brand/photos and repaired interactions/layout. |
| web-design-guidelines | vercel-labs/agent-skills | Read bundled pinned guidelines; repaired names, focus, native dialog, reduced motion, images, contrast and responsive overflow. |

The owner's explicit authorization and later corrections override redundant skill confirmation gates, broad refactoring/redesign suggestions and any requirement to expose demo notices in the product. The reviewed Sites skill is not a deployment path for this local repository, and no Sites registration/publishing occurred. Supabase/framework/payment skills are not applicable to this native static project. No global or permanent project dependency was added; cached audit tools were used without extending runtime dependencies.

## Tools and connectors

| Capability | Verified result |
| --- | --- |
| Node/npm/Git/rg | Node 22.23.2, npm 10.9.8; repository status/history and source searches work. Local audit branch created without resetting changes. |
| Playwright | Existing @playwright/test / playwright 1.65.1; Edge Chromium 158.0.4370.45, Firefox 159.0, WebKit 27.2 launched. Chromium's bundled engine also ran regression tests. |
| axe | Existing @axe-core/playwright / axe-core 4.14.1; real browser scans executed. |
| Browser MCP | Chrome DevTools/Playwright MCP tools were not exposed. Installed Playwright and Edge/CDP supply the equivalent browser automation. |
| Modern web CLI | Cached modern-web-guidance 1.0.3 executed. Initial retrieval used reviewed temporary external access; no project dependency added. |
| Knip | Cached 6.49.0 executed with explicit source/test/tooling entries. Final raw findings retained in `temp/audit/knip-final.json`; browser-absolute dynamic import in the test fixture is a reviewed false positive. |
| jscpd | Cached 5.4.3 executable ran; 100-token / 8-line JavaScript scan, baseline and final reports retained. Semantic domain duplicates were also reviewed manually. |
| Lighthouse | Cached 13.6.0 launched Edge; local mobile lab reports, not field measurements. Original app reconstructed from HEAD `59384f4` in an isolated directory for the Lighthouse baseline; original initial screenshots/axe/load samples remain separate. |
| Dependency audit | `npm ls --all` matches the user-provided lockfile; `npm audit` reports zero known advisories for the installed dependency tree. No forced upgrades. |
| Syntax/project checking | `npm run check` executes real Node syntax checks plus existing locale/assets/model/PWA checks. EPERM now fails instead of returning a misleading successful check. |
| ESLint / TypeScript | No configured usable pipeline or TypeScript source. Not installed or claimed as executed; syntax/integrity and behavior tests are the applicable local checks. |
| Secrets | Working tree and all-ref history diffs across 50 available commits scanned for eight credential patterns; no matches. Redacted evidence only. This is not a verified full Gitleaks/entropy/binary scan. |
| Gitleaks / OSV-Scanner / ZAP | No usable installation verified on PATH; not installed. npm advisories, source/history review, local HTTP tests and browser checks were used within the static prototype scope. Full scanner coverage is not claimed. |
| Supabase / framework docs | Supabase documentation connector was exposed, but no Supabase project, schema, credentials or client exists here. No irrelevant project queries performed. Official web documentation was available for the actual stack. |
| CI | GitHub workflow added for checks, build, unit/integration and all three browser engines. Verified locally; no remote workflow run or branch push performed. |

Windows sandbox process restrictions required approved execution for browser/Node child processes and some cached audit tools. No approval was bypassed. No production email, payment, data operation, infrastructure registration or deployment took place.

## Sources consulted

- [Cloudflare static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/): `_headers` applies to static assets, not future Worker-generated API responses. [HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/), [redirects](https://developers.cloudflare.com/workers/static-assets/redirects/) and [SSG/custom 404 routing](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/) informed the explicit asset/routing configuration. Live hosting remains unverified.
- [OWASP HTML5 security](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html): browser storage cannot supply an authentication boundary. [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) and [OWASP cheat sheets](https://cheatsheetseries.owasp.org/) provide the server-side verification baseline; absent APIs cannot be certified by frontend tests.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum), [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum): guide keyboard/focus/target checks. Axe does not substitute for manual screen-reader or real-device usability testing.
- GoogleChrome modern-web-guidance retrieved `forms`, `dialog`, `accessibility`, `performance`, and security/privacy subresource guidance. Native modal behavior, no sensitive GET navigation, image priority/dimensions and restrained loading changes were applied. No speculative browser APIs/polyfills were added.
- [Leaflet 1.9.4 reference](https://leafletjs.com/reference-1.9.4.html#tilelayer-referrerpolicy) and [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/): tile images use origin-only referrers despite the site's otherwise restrictive referrer policy; attribution remains visible, no tile prefetch/offline caching was added.
- [Playwright CI guidance](https://playwright.dev/docs/ci-intro): existing test stack used for isolated local/browser verification and a proportionate CI workflow.
- Portugal/EU accommodation/privacy/consumer sources and unverified operator decisions are documented in [owner-inputs.md](owner-inputs.md). No UK jurisdiction was inferred from the user's timezone, and no new cancellation/refund policy was invented.

## Structural review decisions

Shared seasonal rules, active group discounts, availability-blocking statuses, civil dates and the browser database key now have explicit common modules. Public booking uses the existing repository rather than a second loader/writer/version constant; failed writes propagate. Confirmation no longer reimplements pricing. Gallery data/rendering is shared between the build and controller, while localized labels remain in i18n. Browser-only admin state is no longer imported just to obtain a guest-storage key.

Unused public exports, an unused select wrapper and empty `js/core/.gitkeep` were removed after reference review. Carousel clone/autoplay/timer/recentering machinery and JS gallery masonry measurements were replaced with manual native scrolling and CSS columns; zoom/pan/swipe and modal keyboard behavior remain covered.

The remaining scanner duplicate is an 18-line work-session form payload shared by owner correction and employee self-entry. Their authorization, employee resolution and update access differ; preserving those explicit boundaries is preferable to a broad staff-workflow refactor without dedicated pay/history coverage. The large admin controller and immutable historical quotes remain documented architecture work for the backend phase. No dead or security tests were removed to obtain passing results.

Final rendered inspection also caught guide requests for photographs absent from the repository and two authenticated admin accessibility problems. Guide cards now request only catalogued photos (or their explicit partner image), preserving existing category artwork elsewhere. Summary strips accept keyboard focus and generated messages reuse visible headings as accessible labels. Public tests decode offscreen photos, and owner-view tests scan all 11 views at both 375 and 1440 pixels, using the actual mobile menu.

The final Lighthouse follow-up identified and verified the icon-only header contact name at 412 pixels. Its label comes from `nav.contact`, including generated initial markup. Unconfigured social anchors are omitted from the shared shell/build. The focused nine-case public rerun passes, and final homepage Lighthouse scores are 94 performance / 100 accessibility / 100 best practices / 63 SEO (intentional preview noindex). Full measurements and residual LCP/desktop-map/manual-acceptance limitations are in the final report.
