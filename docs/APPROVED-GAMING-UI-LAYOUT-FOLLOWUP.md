# Debit & Credit — layout follow-up

13 December 2026 · Cairo

The follow-up addresses the desktop screenshots sent after the first design pass. It uses the existing project, draft PR and protected Preview. [Draft PR #58](https://github.com/AhmedMohamed500/Debit-Credit/pull/58) · [Arabic Preview](https://debit-credit-git-codex-3cca34-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar/game) · [English Preview](https://debit-credit-git-codex-3cca34-ahmed-mohameds-projects-c51bc2cc.vercel.app/en/game)

| Screen | Changes visible in the browser | Before | After | Phone |
| --- | --- | --- | --- | --- |
| Dashboard | One primary navigation, a shorter office banner and training links visible under the metrics | [Before](layout-followup-screenshots/dashboard-before.webp) | [After](layout-followup-screenshots/dashboard-after.webp) | [390 px](layout-followup-screenshots/dashboard-phone.webp) |
| Mizan Trading workspace | One aligned layout with an accounting tools row. Company map, active work and profile cards use the full content width. | [Before](layout-followup-screenshots/company-before.webp) | [After](layout-followup-screenshots/company-after.webp) | |
| Journey | The map and progress sit side by side on desktop and stack on phones. All eight destinations remain interactive. | [Before](layout-followup-screenshots/journey-before.webp) | [After](layout-followup-screenshots/journey-after.webp) | [390 px](layout-followup-screenshots/journey-phone.webp) |
| Student desk | Smaller workspace header and inbox, more space for the actual paper record and the response form | [Before](layout-followup-screenshots/desk-before.webp) | [After](layout-followup-screenshots/desk-after.webp) | [390 px](layout-followup-screenshots/desk-phone.webp) |
| Foundations | A short mentor briefing replaces the tall illustration column on mission screens. The money transfer and continue control sit close to the prompt. | [Before](layout-followup-screenshots/foundations-before.webp) | [After](layout-followup-screenshots/foundations-after.webp) | [390 px](layout-followup-screenshots/foundations-phone.webp) |
| Account City | Search and account families share one compact directory. The city is the main view, with progress and ancillary panels below. | [Before](layout-followup-screenshots/city-before.webp) | [After](layout-followup-screenshots/city-after.webp) | [390 px](layout-followup-screenshots/city-phone.webp) |
| Related routes | Compacted Academy, Decision Lab, Competition, First Shift, accounting books and career views. The Preview retains the existing curricula and progress. | | [Decision Lab](layout-followup-screenshots/decision-after.webp) · [Competition](layout-followup-screenshots/competition-after.webp) · [First Shift](layout-followup-screenshots/firstshift-after.webp) | |

On a 1920 px viewport, the dashboard banner went from 530 to 318 px high. The company workspace starts 266 px earlier and the student source document starts 124 px earlier. The follow-up also addresses the tablet map marker overlap and the wide layout alignment of the guest Journey and Competition.

The browser survey completed 416 route and viewport checks across 32 routes and nine viewport widths. It included Arabic, English and selected dark mode combinations and found no page-wide horizontal overflow or page errors. ESLint, TypeScript, 759 automated tests and the local production build passed. The browser regression suites passed 93 guest checks and 107 authenticated checks using local fixtures. The signed-in checks use embedded PostgreSQL. The Preview requires authorized Vercel access.
