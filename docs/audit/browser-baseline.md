# Browser baseline and design decisions

Captured 1 December 2026 from the unmodified application at `http://127.0.0.1:3000`, using the existing Node static server, Playwright 1.65.1 and axe-core 4.14.1. Installed Edge Chromium 158.0.4370.45, Firefox 159.0 and WebKit 27.2 all launched successfully. Browser execution requires the environment's process permission outside the restricted sandbox; no browser packages were installed.

## Baseline evidence

Full-page PNG screenshots and detailed axe node evidence: `temp/audit/baseline/`. Raw measurements: `temp/audit/baseline/results.json`; reproducible capture harness: `temp/audit/browser-baseline.mjs`. These disposable artifacts are intentionally ignored by Git.

All eleven HTML routes loaded successfully without JavaScript exceptions, failed requests or broken images. Visiting `/404.html` itself returns 200; unknown-path status is a separate server test. Each route was scanned at 375 and 1440 CSS pixels. Additional home, booking, contact and admin checks covered 320, 768 and 1024 pixels. The shared footer overflows by 16 pixels at 768; other measured widths had no document overflow. Firefox and WebKit additionally loaded those four routes at 375 without exceptions or overflow.

Coverage clarification from final inspection: these initial load samples did not force offscreen lazy photographs to decode. The expanded final capture later exposed nonexistent guide-photo paths; these were repaired and offscreen-image verification was added to the regression suite. The initial absence of observed failures was not an exhaustive image-health result.

| Page | Axe failing nodes at 375 | Observed LCP, ms | Observed CLS |
| --- | ---: | ---: | ---: |
| Home | 13 | 608 | 0.293 |
| Accommodation | 11 | 280 | 0.390 |
| Gallery | 9 | 144 | 0.600 |
| Booking | 41 | 252 | 0.667 |
| Contact | 13 | 128 | 0.465 |
| Local guide | 10 | 124 | 0.358 |
| Guest stay | 13 | 164 | 1.091 |
| Booking sent | 9 | 120 | 0.492 |
| Contact thanks | 9 | 108 | 0.136 |
| 404 template | 9 | 124 | 0.504 |
| Admin login | 1 | 148 | 0.000 |

These are single-run, unthrottled local observations with reduced motion, not Lighthouse scores, field Core Web Vitals or proof of WCAG conformance. CLS includes asynchronous initial translation, dynamic layout, and images. INP cannot be inferred from these page-load samples. Some pages reused a browser context/cache. Preserve these measurement limitations in comparisons.

## Findings before remediation

- **High:** booking/contact appear to submit but only redirect; all personal fields enter query strings. Guest-stay and admin data are demonstrations, not secure server records. Root audit covers remediation and remaining backend requirements.
- **Medium:** `public/js/ui/site-shell.js` and `public/js/services/i18n.js`: language disclosure has invalid listbox semantics, hidden options remain keyboard reachable, Escape does not dismiss, and accessible names omit visible language text.
- **Medium:** `public/js/ui/custom-selects.js`: custom-select trigger names omit selected visible option; locked options can be activated despite `aria-disabled`.
- **Medium:** `public/js/ui/carousels.js`: horizontal content lacks keyboard focus, automatic movement has no stop control and ignores reduced motion; loop clones duplicate content and handlers.
- **Medium:** `public/js/pages/gallery.js`, `public/galeria.html`: lightbox claims modal semantics but never moves/contains/restores focus. Mobile CSS hides previous/next buttons, leaving swipe or keyboard as navigation methods.
- **Medium:** `public/css/components.css`: footer grid minimum columns exceed tablet container; low-contrast footer metadata. Home/guest CTA eyebrow contrast is 3.94:1 against forest background.
- **Medium:** `public/js/pages/booking.js`: date/price visible strings are not preserved in date button names (33 nodes mobile / 64 desktop, including language trigger).
- **Medium:** local-guide desktop map reports 11 overlapping marker targets. Its full list provides equivalent destinations; genuine map clustering requires a considered interaction change.
- **Low:** public pages have no skip link. Several images have no intrinsic dimensions and all initial translated HTML is empty. First image and below-fold image priority are not explicit.

No cookies were present in initial public snapshots. The default language preference is stored in localStorage. Accommodation embeds Google Maps; the local guide loads Leaflet from unpkg and map tiles from OpenStreetMap. No analytics were observed. This describes observed page loads only, not an exhaustive tracking-law conclusion.

## Incremental visual direction

Mode: **Redesign · Preserve**. Retain public URLs, property photography, O Refúgio wordmark, earth/forest/gold palette, Georgia/Cormorant heading stack, Inter/system body stack, existing radii and spacing. No new font, library, imagery, brand, marketing content or policy.

Design read: holiday-home information and booking-request prototype for guests and owner; warm rural editorial presentation. Dials: visual variance 3/10, motion 1/10, density 5/10, asset dependence 8/10, brand fidelity 10/10. Phone and laptop viewing distances require legible controls; the hero introduces the property, practical sections support navigation and booking. Existing photography carries identity; controls should remain recognisable and stop obscuring content or focus.

Repairs focus on keyboard access, real modal behaviour, contrast and tablet layout. Remove carousel autoplay and clone complexity while keeping manual navigation. Changes retain the existing page structure and content contracts. The root task explicitly authorizes these reversible, incremental changes and supersedes redundant skill approval checkpoints.

Modern-web-guidance was searched for `accessible modal dialog`; `dialog` and `accessibility` were retrieved and read in full. Applied rules include “DON'T set display on dialog unconditionally” and “Do include a control's visible text in its accessible name”. The native modal uses `showModal()` and standard close handling rather than a custom focus trap. `web-design-engineer` existing-UI and browser-acceptance references and the bundled Vercel interface guidelines were reviewed.
