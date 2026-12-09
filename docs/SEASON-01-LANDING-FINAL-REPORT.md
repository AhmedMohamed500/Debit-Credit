# Season 01 landing page delivery report

## Release and scope

- Starting SHA: `c11311f5baa071d9a13ea89a0cae98762f35e8d2`.
- Initial Season 01 implementation: [`4c76fe1bb2b86ab5a12d5486319322f3b7cfa61e`](https://github.com/AhmedMohamed500/Debit-Credit/commit/4c76fe1bb2b86ab5a12d5486319322f3b7cfa61e).
- Development branch: `codex/final-landing-v2`. [Draft PR #54](https://github.com/AhmedMohamed500/Debit-Credit/pull/54).
- Verified release stack: [#49](https://github.com/AhmedMohamed500/Debit-Credit/pull/49) → [#50](https://github.com/AhmedMohamed500/Debit-Credit/pull/50) → [#51](https://github.com/AhmedMohamed500/Debit-Credit/pull/51) → [#52](https://github.com/AhmedMohamed500/Debit-Credit/pull/52) → [#53](https://github.com/AhmedMohamed500/Debit-Credit/pull/53) → [#54](https://github.com/AhmedMohamed500/Debit-Credit/pull/54).
- The release implements the season presentation on the bilingual landing page. The existing training, accounting, CV, competition and employer services supply data and routes. Seasons 02–07 are proposals in the [seasonal development roadmap](SEASONAL-DEVELOPMENT-ROADMAP.md).

## Section-by-section visual comparison

| Area | Implementation |
| --- | --- |
| Navigation, hero and overview | Reused the approved night-office hero with both learners and the accounting city. Aligned the hero CTAs and six-item overview strip with the reference and added the company anchor to the existing localized navigation. Illustrative progress remains labeled. |
| Gaming and journey | The work banner shows a laptop and source documents opposite a glass office with five HTML workflow steps in the middle. On desktop the eight links sit above the corresponding buildings. On narrow screens all eight links appear in two rows above the same illustration. |
| Training grid | First Shift, investigation and statements are grouped as simulated accounting responsibilities. Foundational Excel, Account City and Academy have a separate row of tools and references. The photographic cards place their artwork above a light reading surface, and secondary actions are text links. The statements card uses a navy background and figures from the existing Mizan Trading case. |
| Competition and evidence | Competition remains optional, with a photographic office preview and a real route. The four-step evidence diagram explains the eligibility gate before professional work appears in the CV. |
| CV and companies | Each section has a dedicated full-width row, with its existing photo, mapped laptop sample, and actions. The employer feature descriptions are visible in a two-by-two grid. |
| Audience, roadmap and season | Audience portraits have their own row. The current-season card sits alongside the future roadmap on desktop, and precedes it when stacked. The FAQ occupies a separate full-width row. |
| FAQ and closing | Eight native FAQ disclosures, Cairo sunset artwork, a localized journey CTA, and working footer links. The privacy link uses the existing competition privacy settings. |

The reference compresses all sections into a poster. The revised layout uses larger gutters, clearer section headings, images separated from card text, and quieter borders. The FAQ uses simple dividers. The career and employer sections use separate rows, and the mobile journey exposes every level immediately. The photo scenes follow the reference composition and differ in exact camera framing.

## Changed files and artwork

- [Landing shell and reused professional sections](../components/platform/final-landing.tsx), [new seasonal sections](../components/platform/season-landing.tsx), [landing entry](../components/platform/marketing-landing.tsx) and [navigation](../components/platform/platform-nav.tsx).
- [Existing landing stylesheet](../app/landing-final-v2.css) and [season stylesheet](../app/season-landing.css).
- [Season artwork](../public/landing/season-01/) was produced with the built-in ImageGen tool using the approved reference. The prompts isolated a Cairo accountant desk and glass office, eight evenly spaced miniature buildings linked by a gold path, a magnifying glass and source documents, office reference books, a trainee at sunset over Cairo, an accountant in First Shift, a miniature bank and two accountants at a meeting table. All assets were optimized as WebP. Existing hero, career and employer art was reused.
- [Platform tests](../tests/platform-ui.test.tsx), [isolated browser runner](../scripts/unified-journey-v11-browser-qa.mjs), this report, [screenshots](season-01-landing-screenshots/) and the [season roadmap](SEASONAL-DEVELOPMENT-ROADMAP.md).

## Test count investigation

The V2 Phase 1 report at `aeae271` recorded 739 tests. The subsequent landing rewrite changed `tests/platform-ui.test.tsx`: five tests of the old landing were replaced by three tests of the approved bilingual landing and its navigation/export behavior. That accounts for the net drop to 737. Season 01 retains those current checks, adapts the card selector to the approved six-card grid, and adds tests for the Mizan figures and module routes, and for future-season labeling and the FAQ. The original V2 implementation tests remain in the suite.

## Full-page screenshots

| Locale | Desktop, 1440 px | Mobile, 390 px |
| --- | --- | --- |
| Arabic | [Full page](season-01-landing-screenshots/season-01-ar-1440.webp) | [Full page](season-01-landing-screenshots/season-01-ar-390.webp) |
| English | [Full page](season-01-landing-screenshots/season-01-en-1440.webp) | [Full page](season-01-landing-screenshots/season-01-en-390.webp) |

## Verification and release decision

- `npm run check` passed ESLint, TypeScript, 739 Vitest tests across 88 files and the optimized Next.js 16.5.1 build.
- `node --import tsx scripts/unified-journey-v11-browser-qa.mjs` passed 237 checks with zero uncaught browser errors and zero production writes. It covered AR/EN at 320, 390, 430, 768, 1024, 1280, 1440 and 1920 px, image decoding, mobile navigation, keyboard FAQ, route and authentication checks, student progress, Excel, competition, CV downloads and isolated company registration.
- Targeted Chromium checks in both languages at all eight widths verified that each training photo sits above its copy, tables stay inside their cards, links have at least 44 px of height, and the page has no horizontal overflow. Prior layout checks verified all eight level links, the separate CV and employer rows, and all five audience portraits.
- Four full-page images of the revised local page were captured at 390 and 1440 px. The eight Season 01 WebP photographs total approximately 788 KiB.
- Preview URLs: [Arabic](https://debit-credit-git-codex-5b6a1f-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar) and [English](https://debit-credit-git-codex-5b6a1f-ahmed-mohameds-projects-c51bc2cc.vercel.app/en). Access requires the existing Vercel authorization.
- No added paid infrastructure or services. Production stays on its current release. Tests use an isolated local database.
- **GO for protected Preview review.** External beta access remains a separate release gate. The stacked PRs still require review and external preview access has to be authorized and verified.
