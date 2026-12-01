# Audit execution checklist

Started 1 December 2026; baseline HEAD `59384f4`. See [initial audit](production-readiness.md).

- [x] Read request, five named skills, repository/docs/config and inspect Git/user changes.
- [x] Discover actual stack and public/admin/domain boundaries with parallel specialist reviews.
- [x] Run initial project checks and preserve local user-change evidence.
- [x] Write initial findings before application remediation.
- [x] Complete browser/security/tool baselines and source research.
- [x] Remediate prototype submission/PII boundaries, storage/date/pricing issues, headers/server and measured UI failures.
- [x] Establish behavioral tests and proportionate CI; inspect unused/duplicate code and prune only redundant tests.
- [x] Run final checks, browser/accessibility/security/performance comparison.
- [x] Write final remediation report, owner requirements, repository-specific AGENTS.md.

Initial specialist reviews covered domain, browser and security/tooling concerns; their changes were preserved and integrated. Root continued implementation and final verification after those reviews ended. No deployment or real-data operations authorized.

## Resumed work and owner direction

- Baseline browser evidence completed in `browser-baseline.md`; Chromium/Firefox/WebKit work through permitted process execution. The early nine-test domain pass is superseded by 19 final Node tests and 48 full browser cases.
- Partial domain, server, CSP and keyboard fixes survived interruption and were inspected. A truncated confirmation script was repaired; project check correctly detected it first.
- **User clarification:** preserve final guest-facing product copy and full prototype interactions, including on review hosting. Do not replace approved booking/confirmation wording with demo messages. Global demo banners and localhost-only gates were removed. Simulation details and all replacement contracts are documented in `docs/prototype-backends.md`. Live operation is still prohibited until backend/security work is complete.
- Owner copy restored across all four locales. Personal details remain out of confirmation URLs; save errors remain visible. Unconfigured social/host/Wi-Fi values are omitted rather than fabricated.
- Implemented shared pricing/status/date rules, safe persistence/session handling, gallery/keyboard/contrast/layout repairs, guide image derivatives, privacy/security headers, safer preview server and conservative PWA caching. Added meaningful domain/storage/HTTP/browser tests and CI using existing dependencies.
- Further user clarification: keep recognizable template email/phone for Ctrl+H replacement. Restored `reservas@orefugio.example` and `+351 000 000 000` in site config; telephone/WhatsApp are derived from the single number. This is an explicit exception to removing unknown public contact details. Other unconfigured contacts/social/Wi-Fi remain omitted.
- **Single copy source:** the user's later clarification prohibits Portuguese fallback copy in public source HTML. Source translation hooks/attributes remain empty; the build renders catalogue-derived initial content only into ignored `dist/`. No source HTML is rewritten. The minimal fatal locale-loading error is the documented necessary exception.
- Final verification: 19 Node tests, the 48-case Chromium/Firefox/WebKit suite, project checks and build pass. Source HTML hashes are unchanged by the build. Final screenshot capture caught guide photo URLs that never existed; cards now use their existing category artwork when no actual photograph was supplied, without failed requests or new copy. Admin summary keyboard access and generated-message labels were also repaired; all 11 views pass axe at 375/1440 in all three engines.
- Lighthouse exposed an additional contact-icon name gap at 412 pixels; the accessible label now comes from i18n. All nine focused public route/layout/language cases passed after that final shared-shell fix. Final Lighthouse: performance 94, accessibility 100, best practices 100, SEO 63 (intentional noindex), LCP 2.95 s, CLS 0.028, TBT 4 ms. Baseline performance/accessibility were 77/81 and LCP 5.43 s. The LCP target remains an explicit deferred finding, without a field-performance claim. Hero WebP re-encoding increased size (133,614 versus 121,506 bytes), so the attempted derivative was removed and the smaller original retained.

## Original phase coverage

| Phases | Completed work / remaining disposition |
| --- | --- |
| 1–4: environment, project, research, baseline | Complete; see initial audit, browser baseline and verified tools/research. |
| 5–6: security, booking/payment integrity | Applicable frontend fixes verified. Server trust, concurrent acceptance, immutable quotes and real reconciliation are deferred by the explicit backend scope (A01/A02/A07). |
| 7–8: cleanup, web standards | Shared rules/storage/gallery, focused dead-code removal, native dialog/scrolling, dates, headers and failure handling complete. Remaining staff duplicate retained with justification. |
| 9–10: completeness, legal/privacy | Finished public prototype copy preserved; fake adapters documented. Real contacts/operator/legal and infrastructure decisions require owner input. |
| 11–12: design, accessibility/responsive | Incremental brand-preserving fixes, five requested widths, keyboard/axe/screenshots complete. Desktop map-marker overlap and manual screen-reader/device/zoom acceptance remain explicitly recorded. |
| 13: performance | Complete: measured image/load/layout optimizations, before/after Lighthouse and observed load metrics. Residual lab LCP above 2.5 s is P01 in the final report. |
| 14–15: SEO, dependencies/operations | Initial metadata/build/CI/security configuration complete locally. Preview noindex is intentional; domain, staging, backups, mail and real infrastructure acceptance await the backend/owner phase. |
| 16–17: regression coverage, AGENTS.md | Complete; meaningful domain/storage/HTTP/browser tests and final repository-specific root guidance are in place. No tests were removed to conceal failures. |
| 18: final verification/deliverables | Complete: reports, backend inventory, owner checklist, representative before/after screenshots, full/focused test records, tool comparisons and final AGENTS.md. |

## Final handoff

All applicable repository phases are finished. Read [remediation-report.md](remediation-report.md) for the status of every finding, measurements and evidence; [owner-inputs.md](owner-inputs.md) for decisions/launch gates; and [prototype-backends.md](../prototype-backends.md) for every simulated adapter and its removal contract. Root [AGENTS.md](../../AGENTS.md) preserves the user's copy/configuration decisions and the verified project invariants.

No backend, domain, mail, payment, database, secrets, real-data or deployment action was performed. The site is ready for owner prototype review using synthetic data; actual operation still requires the deferred backend and owner/infrastructure acceptance. The branch remains uncommitted and preserves the initial user edits. Do not restart completed baseline work on the next session; resume the specifically requested backend/owner/remaining-verification item instead.

## Independent post-cleanup review — complete

Final acceptance closure: a single current full browser run passed all **78**
cases in 8.3 minutes; project check, 27 behavioural tests, build and whitespace
checks pass. Source HTML hashes are unchanged. See the final acceptance section
of [independent-review.md](independent-review.md). No additional cleanup pass or
application correction was needed.

Requested and completed 1 December 2026. Existing conclusions were verified against code and targeted reproductions. Starting tracked changes were saved in `temp/audit/independent/pre-review.patch`; all existing changes are preserved. The [independent report](independent-review.md) records findings IR01–IR11, corrections, audit dispositions, commands, visual evidence and separate readiness assessments.

- Fixed a gift/group interaction that consumed bike charges, remaining visitor-zone admin dates, zero-deposit handling, malformed repository shapes, language request races/recovery and interpolation verification.
- Repaired local preview header isolation, private-response fixtures and resolved-directory disclosure. Added actual worker event/cache branch coverage.
- Corrected booking redraw focus, guest skip-target preservation, guide tablet overflow/reduced motion, dark-context focus and native enlarged-text layouts. Preserved public copy, four catalogues, photography and template contacts.
- Verification: project check, 27 Node tests and build pass; all 75 full browser cases pass. After late text-size repairs, 12 focused cross-engine cases pass, followed by a strict zero-overflow text-size rerun (three passes). Runs overlap; the current suite contains 78 distinct cases. Source HTML hashes remain unchanged by the build.
- Independently verified real Chromium 100/200/400% tab zoom and native default-font enlargement. Spatial map target findings remain visible with a documented WCAG exception/equivalent-control disposition. Screen-reader and real-device acceptance remain outstanding.
- Temporary verified Gitleaks scanned reachable history, working tree and built assets. Classified synthetic/example findings and nonzero exits are retained; no live secret was identified. npm audit reports zero installed advisories. Retained permission-separated duplication and the reviewed Knip browser-import finding; OSV was unavailable.
- Performance samples, variation and remaining LCP opportunity are recorded in the independent report. No score-driven photo degradation, extra dependency or speculative build refactor was introduced. Deployed hosting and field performance remain unverified.
- Reviewed and finalized root AGENTS.md, including the requested change, multilingual, backend migration and audit-evidence disciplines. The prototype inventory remains authoritative.

Ready for owner prototype review and to begin the documented backend migration; not ready for real production bookings. No backend, real-data, deployment or business-policy action was performed. Continue with the specifically requested backend/owner/remaining acceptance item, rather than repeating these completed reviews.
