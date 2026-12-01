# Independent post-cleanup review

1 December 2026. Review of the uncommitted cleanup against baseline `59384f4`, including the existing user edits. This is a targeted independent verification of the earlier report, not a new backend implementation or a repeat of the entire original audit. The required check/test/build/browser verification is complete; the final performance capture is recorded below.

The previous report remains useful, but several conclusions had narrower evidence than their wording suggested. Reproductions identified one new pricing interaction regression, an incomplete skip-link integration, local-preview regressions and previously overlooked date, language, layout and keyboard problems. Those findings were corrected without changing approved policies, product copy, contact templates, photography or the prototype boundary.

## Findings and changes

| ID | Classification | Independently reproduced problem and implemented correction |
| --- | --- | --- |
| IR01 | Cleanup-introduced pricing regression | Four adults × €70 × two nights = €560; group reduction €10 leaves €550 accommodation. A full accommodation gift previously consumed €560, erasing €10 of unoffered bike rental. The existing shared gift calculator now clips accommodation/bikes independently against their remaining eligible values. Browser coverage checks the visible total, persisted estimate and gift amount. |
| IR02 | Overlooked language-switch failures | Selecting French then English with a delayed French fetch ended in French. A failed switch raised an unhandled rejection without visible recovery. Only the latest successful request now applies; a current failure preserves the working language/form and shows the existing localized error, with a working retry. Initial catalogue loading precedes enabling the language control. |
| IR03 | Overlooked multilingual verification gap | Schema/order validation existed, but renamed interpolation variables could pass. The authoritative checker now compares variable sets for PT/EN/FR/ES public strings and operational message translations. An isolated CLI integration test proves valid ordering/repetition is accepted and renamed variables fail; no live catalogue fixture is edited. |
| IR04 | Pre-existing date/money gaps only partly repaired | Admin calendar/default dates, reminders, promotions, current hourly rates and monthly earnings still used visitor civil dates in places. They now use the existing Lisbon helper while calendar objects and instant timestamps retain their proper roles. Invalid date-picker text no longer rolls February into March. A configured zero deposit stays zero in messages. |
| IR05 | Pre-existing malformed-state gap | Arrays could masquerade as property/pricing or collection records. Existing repository validation now rejects these shapes on load and save while preserving original stored bytes. This is not a claim of a complete future backend schema. |
| IR06 | Preview regressions and misleading HTTP evidence | Header rules came from the module-default directory rather than each served fixture. Windows case aliases could lose `no-store`; old private-page tests passed against missing files returning 404. Each preview now loads its own rules, case aliases retain policy, and tests assert actual 200 private content plus headers. |
| IR07 | Incomplete path hardening | A permitted-name junction could expose a blocked hidden directory inside the public root. Requested and resolved destinations now use the same deny rule, including index resolution. A real filesystem fixture verifies the disclosure is blocked. |
| IR08 | Keyboard/skip integration gaps | Calendar redraws replaced focused day/month controls and left focus on the document body. Logical focus now follows the replacement or a usable date/navigation fallback. The guest summary renderer discarded the new skip target's `tabindex`; both rendering branches now preserve it through language changes. |
| IR09 | Overlooked tablet/motion/focus defects | The guide overflowed 230 pixels at 768 because a stale grid rule survived newer nested controls; previous tablet coverage omitted that page. Existing grid tracks/minimums are repaired and all-five-width coverage includes the guide. Guide scrolling honors reduced motion and focuses the revealed map heading; dark hero/guest/booking contexts use a contrasting ivory focus outline. |
| IR10 | Overstated cache verification | Offline browser behavior was tested, but private/no-store/Authorization branches were not. New event-driven tests execute the actual worker source: a working public offline fallback is removed after private/no-store responses, and API/authorized/mutating/cross-origin/private-page requests bypass interception. No worker runtime or cache-version change was needed. |
| IR11 | Overlooked native text-size defects | Actually changing Chromium's default font from 16 to 32 pixels exposed offscreen header controls, non-wrapping contact text, intrinsic grid minimums and long headings. The existing header now wraps with its menu positioned below its full height; contact/headings wrap and narrow grids/guest actions adapt to available width. Native preference checks show zero document overflow on booking/guest/guide at 375/768/1440. Normal typography/copy remain intact. |

No failing behavioral tests were deleted, no audit rule was disabled and no permanent dependency was added. The one intermediate gift browser failure was an incorrect test formatting expectation (`10,00 €` versus the established `10€`); the test now accepts equivalent whole-euro formatting and still asserts exact persisted amounts. This was not an application pricing failure after the repair.

## Outstanding findings independently investigated

### Desktop map targets

The raw desktop axe result remains 11 `target-size` nodes. The [WCAG 2.2 understanding of SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) explicitly discusses spatially dense digital-map pins under the Essential exception and also defines equivalent controls. All 33 listed destinations and four partner alternatives were exercised with Enter and opened their matching popup; list buttons measured at least about 145 × 44 pixels, partners about 595 × 45 pixels. Property directions and map zoom controls remain available. Clustering solely to silence this scanner result would change a working spatial interaction without a demonstrated requirement. Retain the raw result and this manual disposition; this is not a whole-site WCAG certification.

### Secrets and external dependencies

A proper Gitleaks 8.30.1 release was downloaded only into ignored temporary tooling and checked against the official archive SHA-256 before use. Default detector/entropy rules scanned the working tree, generated assets and all reachable Git refs/history, with full redaction and inline suppressions ignored. Findings remain visible with exit code 1: two documented synthetic hashes in history, the same two in generated assets, and 20 classified working-tree occurrences across current/copied synthetic hashes and documentation examples. No genuine live secret was identified after classification. This supersedes the earlier eight-pattern scan limitation; it does not guarantee absence across unsupported binary formats, default scanner exclusions or unavailable history. Exact commands, archive checksum and scope accounting are retained in `temp/audit/independent-security/review-notes.md`; redacted classifications are in `classification.json`.

The [official 8.30.1 release archive](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1) matched SHA-256 `d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e`. Commands used the temporary executable, not a global installation:

```powershell
$reviewScanner = 'temp/audit/independent-security/gitleaks-8.30.1/gitleaks.exe'
& $reviewScanner git . --log-opts='--all --full-history -m' --redact=100 --ignore-gitleaks-allow --no-banner --no-color --report-format=json --report-path=temp/audit/independent-security/gitleaks-history.json --max-archive-depth=1
& $reviewScanner dir . --redact=100 --ignore-gitleaks-allow --no-banner --no-color --report-format=json --report-path=temp/audit/independent-security/gitleaks-working-tree.json --max-archive-depth=1
& $reviewScanner dir dist --redact=100 --ignore-gitleaks-allow --no-banner --no-color --report-format=json --report-path=temp/audit/independent-security/gitleaks-generated-final.json --max-archive-depth=1
```

History included all 50 reachable commits, merge-parent diffs and deleted content at its introduction; 51 parent-diff entries include two deletion-only entries, yielding 49 scanner patch entries. Final generated scan again retained the same two synthetic findings, fully redacted, with exit 1.

[Leaflet's official distribution](https://leafletjs.com/download.html) lists 1.9.4 as stable; the 2.0 release is beta. Independently fetched pinned JS/CSS bytes match the repository/official SRI values. Exact CDN paths, anonymous CORS and existing CSP are compatible. The [unreviewed popup-HTML advisory](https://github.com/advisories/GHSA-h5cx-hfj5-x8v3) is [disputed by the maintainer](https://github.com/Leaflet/Leaflet/discussions/10138); application popup text is escaped and directions URLs are validated/encoded. Neither ignoring the advisory nor forcing a beta upgrade is justified. Keep this application boundary and recheck during backend integration; npm audit does not cover CDN dependencies.

### Controller size, duplication and migration boundaries

The admin controller remains large, but rendering, form state and command handlers currently change together within it; pure business calculations already have shared modules. No further extraction was justified merely by line count. The work-form duplicate retains different `employees:manage` versus `work:own` checks and record-resolution boundaries. Consolidating those handlers now would add risk without making a typical change clearer. Existing owner conflict overrides still require the explicit capability and confirmation before mutation; employee capabilities remain narrower. None of these UI checks is server authorization.

Two legacy migration caveats remain: manual staff times are offset-free local strings while timers use UTC ISO instants, so migration must define Lisbon/DST interpretation before real payroll; the homepage promotion reader still accesses raw browser pricing without repository-version validation. Booking rejects invalid repository snapshots, but promotional defaults should not become a future authoritative quote. Replace these adapters explicitly in the backend phase.

The backend inventory incorrectly claimed snapshot import was implemented; it now states export/reset only. A stale deployment paragraph still named `public/` as the asset output; it now agrees with actual `dist/` configuration. No functionality was removed to make these descriptions true.

### Hosting and performance

Cloudflare asset output, `.html` routes, root redirect, security policies, deliberate preview noindex and PWA paths are coherent on source review and local tests. The preview implements this repository's literal redirects and exact/global header rules, not Cloudflare's complete matcher/default cache/header semantics. Actual deployed TLS, Access, cache, redirects and Worker responses remain unverified. Static `_headers` will not cover future API responses.

Independent mobile Lighthouse samples on the same built local preview:

| Sample | Performance | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: |
| Pre-review reproduction | 93 | 3.17 s | 22 ms | 0.028 |
| Final | 83 | 3.91 s | 265 ms | 0.028 |
| Final serial repeat | 90 | 3.55 s | 6 ms | 0.028 |

All three report accessibility 100, best practices 100 and SEO 63 (intentional noindex). Both final LCP samples are slower than the pre-review reproduction; no performance improvement or regression-free conclusion is claimed. The repeat reduces blocking time without an application change. Lighthouse's CPU benchmark varied (2542.5 / 2637 / 2250.5); total measured style/layout work fell from 989 ms to 725/647 ms, and script evaluation from 177 ms to 173/172 ms. These traces show run-to-run timing variation but do not isolate the cause of the LCP difference. Retain all samples rather than selecting the best score. P01 remains open and requires controlled staging measurements.

The remaining critical path includes seven uncompressed local stylesheets (about 38 KB). The hero is discoverable in initial HTML, eager and high-priority; photography still uses the smaller original JPEG. No photo-quality reduction, new optimizer dependency or hand-written CSS bundler was justified by this evidence. Verify real HTTPS hosting/compression/cache before considering a measured stylesheet change; field INP remains outside this local review. Raw results are `temp/audit/independent/lighthouse-{before,final,final-repeat}.json`.

The measurement command used cached Lighthouse 13.6 with `CHROME_PATH` pointing to installed Edge: `node <cached-lighthouse>/cli/index.js http://127.0.0.1:3005/index.html --quiet --output=json --output-path=<sample>.json --chrome-flags='--headless=new --disable-gpu' --only-categories=performance,accessibility,best-practices,seo`. No network/deployed measurements or production performance claim is implied.

## Verification record

### Targeted CI timing correction — 1 December 2026

Run `46679531032` failed Chromium's enlarged-text menu geometry assertion (77/78
passed). Its trace identifies `qr.html` at 768 px. A controlled local reproduction
with rendered 200% text matched its exact geometry: header bottom 207.125 px,
menu top 198.125 px at `menu-reveal` time zero, then 206.125 px when finished.
The reduced-motion animation still lasts 1 ms; visibility does not imply its
final transform has rendered. This confirms premature test measurement, not
incorrect final header positioning.

Only `tests/text-scale.spec.mjs` changes: await the menu's native animation
completion promises before the existing unchanged geometry assertion. No sleeps,
extra tolerance, retries, skipped cases or application/CSS changes were added.
Local verification passes: Chromium once, five Chromium repetitions, all three
engines, six existing layout/navigation cases, checker, 27 behavioural tests and
build. The installed motion guidance was checked; no application motion change
was needed. The dedicated `fix(test): wait for navigation reveal before measuring`
commit is `c1b00c08a6c60d0278b46428a9ddb5a2025259c2`.
[Linux CI run 46683377591](https://github.com/AnJoMort0/refugio-site/actions/runs/46683377591)
completed successfully: all **78 browser tests passed**, including Chromium's
previously failing case, alongside the checker, build and behavioural tests.
This subsequent documentation-only closure does not alter the verified test or
application tree; its commit skips a redundant CI run.

### Final acceptance closure — 1 December 2026

The final accepted working tree passes `npm run check`, all **27** behavioural
tests, `npm run build` and one complete `npm run test:e2e`: **78 passed in 8.3
minutes** across Chromium, Firefox and WebKit. No application or test correction
was required during acceptance. Staged review subsequently removed one surplus
blank line at EOF in `prototype-storage.js`; this whitespace-only correction
does not change runtime behavior. SHA-256 comparisons confirm all 11 source HTML
files were unchanged by the build. `git diff --check` passes; vendored upstream
skill Markdown retains its original formatting under a narrowly scoped Git
attribute. The raw acceptance browser log is local/ignored at
`temp/final-acceptance-browser.log`; historical overlapping runs below remain
historical evidence rather than a combined test count.

Git handover preserves the original `59384f4` baseline and cleanup branch
`audit/production-readiness-2026-12-01`; `main` remains unchanged. Identifiable
original guide edits are staged from the saved pre-audit patch. Package and image
metadata contain mixed user/cleanup edits whose authorship cannot safely be
separated; their complete accepted contents stay with the implementation.
Coupled frontend, build, hosting and regression changes remain together rather
than manufacturing broken intermediate states. Project-local skills retain their
verified revisions and upstream licences; `.agents/README.md` documents the
pinned installation definition for the one skill without a verified redistribution
licence. Temporary tooling, raw audit outputs, caches and `dist/` remain ignored.

General frontend cleanup is closed. Owner review with synthetic data and backend
development are ready; real production bookings remain blocked by the existing
backend, security, legal/owner-input and operational requirements. Existing LCP,
screen-reader/device and deployed staging limitations remain open as documented;
none was retested or reclassified during this handover. No backend implementation
or deployment was performed. AGENTS.md remains accurate and unchanged in this
acceptance task. The prototype inventory explicitly retains Lisbon/DST staff
timestamp interpretation as well as authoritative pricing, transactional
availability and removal of simulated systems.

- `npm run check`: passes, including actual JS syntax, catalogue schema/order/variables, attributes and existing integrity checks.
- `npm test`: 27 behavioral tests pass, including new catalogue rejection, date/money/category caps, actual HTTP responses and worker cache behavior.
- `npm run build`: passes; SHA-256 comparison confirms all 11 source HTML files remain unchanged.
- `npm run test:e2e -- --reporter=list,json`: all 75 full Chromium/Firefox/WebKit cases pass in 8.2 minutes, with zero skipped/unexpected/flaky cases. After the late native-text fixes, `npx playwright test tests/ui.spec.mjs tests/text-scale.spec.mjs --grep 'public routes|key layouts|language and mobile|enlarged text' --reporter=list,json` passes all 12 focused cases in 3.0 minutes. Strengthening text-size overflow tolerance to zero exposed an immediate WebKit computed-style read before the new size had applied; the test now waits for the rendered 32 px paragraph before measuring. The strict `npx playwright test tests/text-scale.spec.mjs --reporter=list,json` rerun passes all three engines in 59 seconds. These are overlapping runs, not 90 distinct tests; the current complete suite contains 78 cases, not a claim of one final full 78-case run.
- `npm audit --json`: zero known installed npm advisories; no claim about CDN/browser/OS/backend coverage.
- Knip 6.49.0: one reviewed browser-absolute `/js/admin/admin-auth.js` import in a test; exit 1 retained. No actionable unused dependency/export finding.
- jscpd 5.4.3 (`public/js`, 100-token/8-line thresholds): one 18-line / 119-token permission-separated work-form duplicate, 0.128% of qualifying lines; retained with justification.
- Gitleaks: fully redacted classified findings retained, not a zero-exit or secret-free claim. Final generated-output scan is repeated after the final build.
- Chrome DevTools MCP is not exposed. Existing Playwright/Chromium, Firefox, WebKit and axe provide browser verification. Lighthouse/Knip/jscpd are existing cached tools. OSV-Scanner is not available; Docker's daemon is unavailable, and no OSV success is claimed. All five requested skills were present/read; their relevant instructions guided scoped changes. User preservation/scope requirements override broad-refactor/design checkpoints.

### Manual and visual evidence

Actual Chromium tab zoom was verified through a temporary extension in an isolated browser: 100/200/400% changed inner width 1280 → 640 → 320 and DPR 1 → 2 → 4 on home, booking, contact, guest and guide pages, without document overflow. Headless Ctrl+Equal did not change zoom and was not counted. A separate native `chrome.fontSettings` check changed browser-default text from 16 to 32 pixels while viewport/DPR stayed fixed; root/body/paragraph computed sizes prove actual scaling. After IR11, booking/guest/guide at 375/768/1440 all show zero document overflow. The cross-engine automated text stress uses an explicit root-size override and is described separately from that native preference test.

Public booking/guide/guest and authenticated calendar/reservation screenshots cover 375/768/1440, with additional requested widths in the automated suite. Existing brand, photography and editorial design remain recognizable; no rebrand or decorative redesign was justified. The guide tablet screenshot and synthetic admin views were visually inspected. Windows Narrator exists, but no usable speech/control verification interface is exposed; screen-reader verification and real-device acceptance remain outstanding. Raw evidence is in `temp/audit/independent-accessibility/` and `temp/audit/independent-domain/`; initial records deliberately retain the reproduced failures rather than being rewritten as successes.

Representative retained evidence: [repaired guide at tablet width](screenshots/independent/guide-tablet.png), [booking with native 200% default text](screenshots/independent/booking-text200.png), [authenticated synthetic admin tablet view](screenshots/independent/admin-tablet.png). Normal and enlarged screenshots were inspected after the repairs.

## Readiness assessments

1. **Owner review:** ready, using synthetic data and the explicitly requested contact templates. Finished public copy remains in i18n; no demo banner, localhost gate or source-HTML fallback was introduced.
2. **Backend implementation:** ready to begin the existing phased migration, with known adapters, shared domain rules and regression coverage. Define authoritative server contracts, quote snapshots, staff timestamp interpretation, role boundaries and transactional write behavior before replacing adapters. Keep [prototype-backends.md](../prototype-backends.md) current as each tested replacement lands.
3. **Real production bookings:** not ready. Real authentication/authorization, private durable persistence, overlap/idempotency enforcement, delivery/reconciliation, secure guest access, approved operator/legal/privacy information and staging/backup/operational acceptance are still absent or unverified. Public synthetic credentials must disappear from production artifacts with their adapter; prototype tests cannot satisfy those gates.

Outstanding owner decisions remain in [owner-inputs.md](owner-inputs.md); none was invented or silently changed. The recommended next phase is the already documented backend foundation/public submission migration, not another visual rewrite or another repetition of the original audit.
