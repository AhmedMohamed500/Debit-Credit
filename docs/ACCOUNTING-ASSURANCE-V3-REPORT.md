# Accounting Assurance V3

Baseline: PR #56 head `961ab24dcfb3109ce6228f082359ff6d3766bb18`. The live baseline check showed #49–#56 open and a successful protected Preview. The earlier checks of 754 tests, 93 guest checks and 107 signed-in checks apply to that baseline.

## Implementation

- A local review workspace packages current bilingual content in 12-account batches, filters by source and scope, records real reviewer submissions, and invalidates old decisions when substantive content changes.
- The existing workbench supports ten timelines, 20 related events, nine independent new cases, a profit prediction, T-accounts, settlement and running balances. Six Academy lesson routes link to scoped replacement exercises. The other legacy lesson URLs keep their current fallback.
- The Campaign start action previously navigated to the landing route. It now opens the persistent Campaign desk and reuses the original training state. First Shift remains independent.
- Preserve all 197 account identifiers. Use the [coverage matrix](ACCOUNT-CITY-EXPANSION-MATRIX.md) for the current distinctions. Forty-four accounts link to case or treatment references, 22 have direct practice, 32 are held in the account guide, zero meet the full per-account V3 checklist and zero were approved by a human reviewer.

## Accounting decisions

| Topic | V3 disposition |
| --- | --- |
| Egyptian VAT, withholding, payroll tax and social insurance | Keep existing guide holds. Payroll settlement uses the given net payable and does not introduce statutory figures or eligibility conclusions |
| FX, ECL and measurement of instruments | Preserve holds. The bank and receivables exercises use stated domestic settlement facts. Foreign-currency exceptions and EAS 47 application remain with the reviewer |
| Deferred tax | Keep held, pending temporary-difference examples and the applicable Egyptian tax and reporting period |
| Provisions | Hold the generic legal claims entry. Teach ordinary accrual in a signed fixed-price maintenance case |
| Leases | Keep the bounded draft notes and continue framework, exemptions and period review. The supported public scope excludes unreviewed lease training |
| Revenue and returns | Use point-in-time service acceptance and contract liability release. Hold detailed returns pending refund liability and return recovery review |
| Previous periods | Retain V2 prior-period comparative and estimate distinction |
| Inventory and fixed assets | Add FIFO, moving average, NRV, count loss, readiness, annual depreciation and disposal at a loss under the stated assumptions |

The quarantine policy is used by Account City, its deep links and the public Markdown endpoint. New interactive entries do not use held accounts. The original V2 factual landed-cost and payroll cases keep their documented fictional inputs. The scope does not establish a blanket audit of every Campaign, competition, classic dataset or Arabic/English expression. Full coverage remains a release task.

## Privacy

The guest CV application route validates same-origin requests and bounded JSON, limits in-flight generation, returns `private, no-store`, and generates PDF/DOCX in memory without looking up accounts. Its catch block returns a code without writing request fields to application logs. Browser tests use synthetic values and assert invalid and oversized requests are rejected. Vercel request logs, project analytics, and error reporting settings require authorized dashboard verification. No actual external tester has been verified.

## Browser evidence

ESLint, TypeScript, 759 tests across 91 files, and an optimized Webpack build passed. Vercel independently built the protected candidate. The Windows Turbopack restriction is recorded in the baseline, and the V3 local verification used Webpack.

The existing 93 guest and 107 authenticated browser checks passed again. Extended scenario tests covered retry, help, progress and completion in lifecycle, Detective, Money Flow, Arcade, Campaign and First Shift. In additional runs the guest completed all 13 Foundations missions, 11 Student Unit tasks and 5 Level 6 missions, then reloaded to verify the saved progress.

Re-run `node scripts/accounting-assurance-v3-browser.mjs` and `node --import tsx scripts/accounting-v3-foundations-browser.mjs` against the isolated app on port 3126. See the [Arabic mobile lifecycle](accounting-assurance-v3-screenshots/lifecycle-ar-390.png) and [English desktop lifecycle](accounting-assurance-v3-screenshots/lifecycle-en-1440.png). The broader legacy campaigns, detective cases, arcade modes and alternate exercise versions were sampled. The test fixture must never point at Production.

[Review Center](ACCOUNTING-REVIEW-CENTER.md) · [Lifecycle](ACCOUNT-LIFECYCLE-SIMULATOR.md) · [Decision lab](DECISION-LAB-EXPANSION.md) · [Tester pack](EXTERNAL-BETA-TESTER-PACK.md) · [Release manifest](SEASON-01-RELEASE-MANIFEST.md) · [Release gates](SEASON-01-RELEASE-GATE-REPORT.md)
