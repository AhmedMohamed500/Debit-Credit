# Debit & Credit by Money Coder — approved application design

12 December 2026 · Cairo

The current preview includes a second layout pass requested after the first review. See the [layout follow-up](APPROVED-GAMING-UI-LAYOUT-FOLLOWUP.md) for the changes and its own screenshots. The first-pass captures below record the earlier design.

**Release decision — GO for the protected design Preview. NO-GO for public Production.** The exact accounting scope still requires qualified approval. Preview access also needs verification by an invited external tester and an authorized review of hosting logs and analytics.

## Repository and source

- Repository and development branch. [Debit & Credit on GitHub](https://github.com/AhmedMohamed500/Debit-Credit) · [Approved interface branch](https://github.com/AhmedMohamed500/Debit-Credit/tree/codex/approved-gaming-ui-final)
- Baseline `b86da777374ce03cc82fbf6e3235bd2ab5cce219`, the verified head of [Accounting Assurance V3, PR #57](https://github.com/AhmedMohamed500/Debit-Credit/pull/57). Existing open dependencies run from #49 through #57 in numerical order.
- Owner reference `codex-clipboard-8c5843c5-9072-4e3c-bcf9-e8bdc9d145e4.png`, SHA-256 `561c2225621547ff39a7a57531e9ae75e979301b7d7d6c5a44ec645a9997d5c3`.
- Final design and screenshot commit `cbfdd77e900ea9fd1e1a42aacb7fae0c6a53976a`. [GitHub commit](https://github.com/AhmedMohamed500/Debit-Credit/commit/cbfdd77e900ea9fd1e1a42aacb7fae0c6a53976a) · [Draft PR #58](https://github.com/AhmedMohamed500/Debit-Credit/pull/58)

## Interface audit and browser screenshots

The Arabic baseline and the final captures show the application running in Chromium. Desktop final captures use a 1440 × 1050 viewport. Mobile captures use 390 × 900. The account screenshot opens the existing prepaid-insurance deep link. The mission screenshot opens the source document and selects a journal decision with all account and amount fields blank.

| Interface and route | Implementation and comparison | Before | Arabic | English | Mobile | Dark |
| --- | --- | --- | --- | --- | --- | --- |
| Dashboard · `/game` | Office artwork, training rail, gold journey action and five destination tiles. Catalog totals are 8 levels, 29 core missions, 197 records and 10 lifecycles. The existing training desk is also reachable below the new opening view. | [Before](approved-gaming-ui-screenshots/before/dashboard.webp) | [AR](approved-gaming-ui-screenshots/ar-light/dashboard.webp) | [EN](approved-gaming-ui-screenshots/en-light/dashboard.webp) | [390](approved-gaming-ui-screenshots/ar-mobile/dashboard.webp) | [Dark](approved-gaming-ui-screenshots/ar-dark/dashboard.webp) |
| Journey · `/journey` | Cairo-inspired architecture, numbered buildings with real links, Season 01 and a progress panel. The 29 core tasks and five First Shift stations are shown separately. Signed-in learners keep their existing activity details, review controls and gates. | [Before](approved-gaming-ui-screenshots/before/journey.webp) | [AR](approved-gaming-ui-screenshots/ar-light/journey.webp) | [EN](approved-gaming-ui-screenshots/en-light/journey.webp) | [390](approved-gaming-ui-screenshots/ar-mobile/journey.webp) | [Dark](approved-gaming-ui-screenshots/ar-dark/journey.webp) |
| Mission · `/academy/journal-entry-masterclass/expenses-accruals` | Mizan Trading manager strip, lifecycle and mission steps, evidence inspection, editable journal with side totals, hints, feedback and accounting references. The workbench opens the next event after acceptance. | [Before](approved-gaming-ui-screenshots/before/mission.webp) | [AR](approved-gaming-ui-screenshots/ar-light/mission.webp) | [EN](approved-gaming-ui-screenshots/en-light/mission.webp) | [390](approved-gaming-ui-screenshots/ar-mobile/mission.webp) | [Dark](approved-gaming-ui-screenshots/ar-dark/mission.webp) |
| Account City · `/account-guide?account=1141` | City directory with searchable names/codes and six real family counts. The inspector remains a keyboard-accessible detail drawer. Existing held treatments and learning content are preserved. | [Before](approved-gaming-ui-screenshots/before/accounts.webp) | [AR](approved-gaming-ui-screenshots/ar-light/accounts.webp) | [EN](approved-gaming-ui-screenshots/en-light/accounts.webp) | [390](approved-gaming-ui-screenshots/ar-mobile/accounts.webp) | [Dark](approved-gaming-ui-screenshots/ar-dark/accounts.webp) |
| Decision Lab · `/academy#decision-lab` | Skyline banner, case document, working judgment and journal form, source reference, explanations and financial impacts. All 44 existing files use their original validation. | [Before](approved-gaming-ui-screenshots/before/decision.webp) | [AR](approved-gaming-ui-screenshots/ar-light/decision.webp) | [EN](approved-gaming-ui-screenshots/en-light/decision.webp) | [390](approved-gaming-ui-screenshots/ar-mobile/decision.webp) | [Dark](approved-gaming-ui-screenshots/ar-dark/decision.webp) |
| Academy · `/academy` | Book artwork, six live practical lessons, general learning links and Decision Lab. Historical catalog totals of six courses and 28 lessons are identified separately. | [Before](approved-gaming-ui-screenshots/before/academy.webp) | [AR](approved-gaming-ui-screenshots/ar-light/academy.webp) | [EN](approved-gaming-ui-screenshots/en-light/academy.webp) | [390](approved-gaming-ui-screenshots/ar-mobile/academy.webp) | [Dark](approved-gaming-ui-screenshots/ar-dark/academy.webp) |
| Excel Lab · `/bootcamp/excel-foundations` | Navy header, green workbook ribbon, original formula bar and five stages. The worksheet and task pane take priority at desktop widths. The current balance-sheet exercise and independent draft remain available. | [Before](approved-gaming-ui-screenshots/before/excel.webp) | [AR](approved-gaming-ui-screenshots/ar-light/excel.webp) | [EN](approved-gaming-ui-screenshots/en-light/excel.webp) | [390](approved-gaming-ui-screenshots/ar-mobile/excel.webp) | [Dark](approved-gaming-ui-screenshots/ar-dark/excel.webp) |
| Competition · `/competition` | Trophy artwork, case selection, real practice scoring and an official standings entry point. Official rankings and matchmaking require an account. | [Before](approved-gaming-ui-screenshots/before/competition.webp) | [AR](approved-gaming-ui-screenshots/ar-light/competition.webp) | [EN](approved-gaming-ui-screenshots/en-light/competition.webp) | [390](approved-gaming-ui-screenshots/ar-mobile/competition.webp) | [Dark](approved-gaming-ui-screenshots/ar-dark/competition.webp) |
| Career · `/career-profile` | Navy profile bar, English CV access, Passport record count and training activity. Displayed counts come from local or authenticated records as appropriate. The signed-in member tools and the English ATS export formats are preserved. | [Before](approved-gaming-ui-screenshots/before/profile.webp) | [AR](approved-gaming-ui-screenshots/ar-light/profile.webp) | [EN](approved-gaming-ui-screenshots/en-light/profile.webp) | [390](approved-gaming-ui-screenshots/ar-mobile/profile.webp) | [Dark](approved-gaming-ui-screenshots/ar-dark/profile.webp) |

## Presentation and content decisions

- The approved navy, gold and light workspace colors are scoped to application surfaces. Arabic headings and controls use local Cairo. The public Season 01 landing page and its artwork were kept.
- The first comparison found a progress card covering part of a journey marker and a two-column rule stretching the manager strip to the full workspace height. The final layout adjusts the markers and uses a full-width compact briefing.
- The images use individual optimized WebP assets. The office portrait, city, document desk and trophy were generated as decorative assets. The live document text and journal controls are HTML.
- The mockup combines a fixed example journal, fabricated percentage values and a populated leaderboard. The published screens use actual exercise data, personal progress and authenticated competition results. The five Level 6 financial-statement assignments are already implemented on PR #57 and were retained, including the signed-in prerequisite.
- Legacy destinations retain route-specific controls and workflows. Account inspection, guest competition standings, company links and the lesson order differ where the existing product data or permissions require it. The nine interfaces were compared visually and retain layout differences from the artwork.

## Verification

| Check | Result |
| --- | --- |
| ESLint, TypeScript and optimized Next.js build | Passed locally using the Webpack builder |
| Vitest | 759 tests across 91 files |
| Guest browser suite | 93 checks, including eight level links, Excel draft storage, Decision Lab and guest PDF/DOCX/TXT |
| Signed-in browser suite | 107 checks using embedded Postgres on loopback, including account setup, progression, exact resume, CV export, employers and cross-account isolation |
| Extended accounting browser checks | 13 Foundations, 11 Student Unit and five Level 6 missions, lifecycle, Campaign, Detective, First Shift, Arcade and Money Flow |
| Visual QA | 324 layout checks in Arabic RTL and English LTR with light and dark modes at 320, 360, 390, 430, 768, 1024, 1280, 1440 and 1920 px. The corrected map was then checked across the same 36 combinations for overlapping markers and progress controls. |

No production test accounts or databases were used. The implementation introduced no database migration, infrastructure project, subscription or paid dependency. It uses the existing Vercel Preview integration. See the [review scope and release gates](SEASON-01-RELEASE-GATE-REPORT.md) for accounting approval and privacy work.

## Vercel Preview

- Open the deployed dashboard from the [Arabic Preview](https://debit-credit-git-codex-3cca34-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar/game) or [English Preview](https://debit-credit-git-codex-3cca34-ahmed-mohameds-projects-c51bc2cc.vercel.app/en/game). The branch requires an authorized Vercel session. The [build record](https://vercel.com/ahmed-mohameds-projects-c51bc2cc/debit-credit/EumR5DWVQLqNa42XwxpDKACKUrbW) identifies the design commit.
- The release uses the current Preview project and adds no separately purchased service. Vercel account usage and billing totals were outside this audit.
