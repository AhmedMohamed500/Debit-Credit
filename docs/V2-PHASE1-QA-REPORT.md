# Accounting Career Simulation V2 Phase 1 QA

Starting commit: `610dbdde7737ea2c98de955e43082d8c077bb872` (PR #52).
Delivery branch: `codex/accounting-career-simulation-v2`.
The draft is stacked on `codex/unified-accounting-journey-v1`, after PRs #49–#52.

## Changes delivered

- Level 6 prepares two statements from one original, reviewed fictional adjusted trial balance. Five bilingual missions cover classification, line mapping, income, financial position and draft correction.
- Server grading enforces prerequisites, current step, account ownership, bounded input, revision and exact command replay. The final acceptance records one Practiced entry and refreshes the existing career projection.
- The existing journey preserves earlier acceptances. Original complete users see 7/8 while Level 6 is unfinished. Full completion requires Level 6 too. Excel, Competition, First Shift, legacy reporting and existing accounts keep their separate behavior.
- The local route, UI and styles are in `app/[locale]/bootcamp/financial-statements`, `app/financial-statements-training.css` and `components/student`. Grading and data changes are in `lib/student`, `lib/server/progress`, `app/api/v1/[...path]/route.ts` and the existing CV projection. The test script is `scripts/unified-journey-v11-browser-qa.mjs`.
- The audit, promotion specification and expansion roadmap are documented separately. A new rank system is outside this draft.

The adjusted trial balance is EGP 300,000 per side, net profit is 20,000, and the position reconciles at 190,000. Scope and assumptions are in [the accounting review](FINANCIAL-STATEMENTS-LEVEL6-IMPLEMENTATION.md).

## Verification

| Check | Result |
| --- | --- |
| Baseline lint, TypeScript and Vitest | Passed 733 tests across 87 files. The initial baseline build did not finish and was stopped before dependency updates. |
| Final ESLint, TypeScript and Vitest | Passed 739 tests across 88 files. |
| Optimized production build | Passed on Next.js 16.5.1. Earlier Windows attempts hit junction permissions and local PostCSS worker connection errors. |
| Isolated browser QA | Passed 101 assertions with no uncaught browser errors and no production writes. |
| Runtime npm audit | Zero findings after updating Next.js and ws. The full development dependency audit retains 11 advisories, including transitive cross-spawn, Effect and lint tooling. |

Browser QA used synthetic accounts, local PostgreSQL and Chrome. It checked signup, profile setup, wrong and corrected answers, prerequisite rejection, exact retry, changed payload rejection, refresh, persistence, 8/8 completion, evidence, sign-out/in and account isolation. It exercised English Level 6 submissions and Arabic/English layouts at 320, 390, 768, 1440 and 1920 px, plus the Excel save contract, competition entry, leaderboard redirect, First Shift briefing and legacy statements snapshot. The browser also exposed a stale completed-mission link and low contrast in the adjusted balance table, both corrected and rerun. Existing marketing hydration and image warnings remain follow-ups.

## Test screenshots

- [English classification at 1440 px](v2-phase1-screenshots/level-6-classification-desktop.png)
- [English accepted income statement at 1440 px](v2-phase1-screenshots/level-6-income-accepted-desktop.png)
- [Arabic financial position at 390 px](v2-phase1-screenshots/level-6-position-mobile-ar.png)

## Compatibility and release decision

The level uses the existing CloudProgress, MissionAttempt and SkillEvidenceCloud tables with new scoped keys. No schema migration or data reset. Existing progress keys, authored content and legacy routes remain compatible. One adjusted balance supplies this level and the linked company accounting ledger is a future phase.

**GO for protected Preview review. NO-GO for public production release.** The draft stack needs approval, Preview database separation and external access need confirmation before beta invites, and the production release is a separate decision. No Production deployment, access-policy change, paid service or additional purchase was made. Hosting usage follows the existing project plan.

See [audit and gaps](PROJECT-AUDIT-AND-GAP-ANALYSIS.md) and [competency and expansion roadmap](ACCOUNTING-CAREER-SIMULATION-V2-ROADMAP.md).
