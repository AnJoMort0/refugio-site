# Owner and infrastructure decisions before real bookings

This is an internal launch checklist, not public placeholder copy or a replacement for approved terms. The frontend intentionally presents the intended final product; every simulated backend is listed in [prototype-backends.md](../prototype-backends.md).

## Business information and content

- Replace the explicitly requested review templates `reservas@orefugio.example` and `+351 000 000 000` in `site-config.js`. Confirm whether WhatsApp uses the same number. Rebuild; do not edit generated HTML.
- Supply any intended public social links, host names/languages/contact numbers and guest Wi-Fi configuration. Empty optional sections are omitted. Production Wi-Fi credentials must come from authorized guest data rather than public JavaScript.
- Verify the operator's legal name, business/tax address and required consumer identification; the repository identifies the property in Pedorido, Portugal, but does not establish the operator's legal domicile.
- Verify the advertised `132647/AL` registration against the current RNAL record and the property's actual capacity, amenities, insurance and photo rights. Confirm review provenance and permission before using the existing testimonials as public social proof. No reviews, ratings, amenities or identities were invented during the audit.
- Reconfirm existing rates, seasonal/group/code/gift reductions, deposit treatment and all mandatory charges. Preserve the currently approved free-cancellation wording (48 hours before arrival) unless owners approve a correction. Decide any maximum stay/advance-booking rules rather than inferring them from generic booking sites.
- Verify emergency/local directory details, approximate travel times, event dates, partner relationships and public opening information periodically. This audit does not certify third-party information as permanently accurate.

## Privacy and legal approval

The Portugal/EU context is supported by the advertised address and AL registration. The following are requirements to resolve with the operator and an appropriate adviser; this is not a claim of legal compliance.

- Publish an approved privacy notice before collecting real data. Establish the controller, contact, purposes/lawful bases, recipients/processors, international transfers, actual retention periods, rights/contact procedure and CNPD complaint route. Do not invent a retention period to fill a template.
- Approve booking terms, payment/cancellation/refund rules, house rules and pre-contract identification/disclosures. The EU's general online shopping withdrawal period does not automatically apply to accommodation for specified dates; preserve the actual approved cancellation policy. [European Commission guidance](https://europa.eu/youreurope/citizens/consumers/shopping/returns/index_en.htm).
- Register/verify the operator's electronic complaints-book arrangements. The footer now links to the official portal; a link alone does not prove registration or full compliance. [Turismo de Portugal obligations](https://business.turismodeportugal.pt/pt/Agenda/Obrigacoes/Paginas/default.aspx?areanegocio=Alojamento+local), [AL advertising requirement](https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2014-56917875-116146071).
- Assess actual processors and cookie/device-storage behavior on the intended HTTPS hosting and with real browser profiles. No analytics were observed, so no generic cookie banner was added. Google Maps now requires deliberate activation; any non-essential storage still needs appropriate assessment/consent and withdrawal. [CNPD cookie guidance](https://www.cnpd.pt/media/x2zdus50/nota-informativa-cnpd_cookies_20210625.pdf).
- Keep optional marketing separate from booking acceptance; implement purpose/version/time evidence, unsubscribe and suppression before sending marketing. Existing browser flags are not adequate consent evidence.
- Confirm the need and lawful handling of identity-document fields, staff pay/work records and security-camera claims already in the property rules. Real sensitive records must never enter the static prototype or Git.

## Operational launch gates

- Implement actual server authentication, authorization, private persistence, validation/rate limiting, transactional availability and idempotent submissions before accepting guests. Server price snapshots must prevent historical bills changing with current rules.
- Configure and test sandbox transactional delivery and the approved manual bank-transfer reconciliation process. No payment provider exists, and no online-payment feature should be added without a requirement.
- Choose the final domain, DNS/TLS, hosting access controls and canonical URL. Only then add canonical/social/sitemap metadata and remove preview-wide `noindex`. `robots.txt`/noindex never protect private data.
- Configure secrets, logs, retention, encrypted backups and a tested restore/rollback procedure in isolated staging. No live hosting, mail, payment, backups or real-data permissions were verified or changed.
- Review private guest-link lifetime/revocation, employee access, stale-session handling, concurrent booking acceptance and payment-deadline scheduling. These must be enforced by the server.
- The [independent review](independent-review.md) verified the spatial-map target-size exception and same-page keyboard alternatives; raw scanner findings remain recorded. Complete screen-reader and real-device usability testing before accessibility sign-off; passing axe is not WCAG certification.
