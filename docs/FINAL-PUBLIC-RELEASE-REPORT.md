# Season 01 public release decision

Date: 2026-12-11. Baseline `dc926e11409da25d80222c86e7216af3ad560e94`. Prior draft [PR 54](https://github.com/AhmedMohamed500/Debit-Credit/pull/54) depends on [53](https://github.com/AhmedMohamed500/Debit-Credit/pull/53), [52](https://github.com/AhmedMohamed500/Debit-Credit/pull/52), [51](https://github.com/AhmedMohamed500/Debit-Credit/pull/51), [50](https://github.com/AhmedMohamed500/Debit-Credit/pull/50), and [49](https://github.com/AhmedMohamed500/Debit-Credit/pull/49). GitHub showed all six open when inspected. Use the branch and validation results of the PR containing this file as the authoritative candidate.

**NO-GO for public Production.** The current iteration supports protected Preview review. Production requires the qualified accounting review and sign-off requested by the owner, resolution of the remaining high-risk account guidance in the matrix, and the production deployment and privacy gates. A passing automated test suite verifies behavior and arithmetic under its fixtures.

| Area | Candidate coverage |
| --- | --- |
| Accounting records | 197 catalog rows individually desk screened, 20 with expanded practice, no qualified review recorded. |
| Accounting corrections | Existing cash and bank impact, merchandising sale postings, PPE recognition, petty cash, three detective files and a statement label corrected. |
| Standards | 20 individually identified IFRS framework/standard rows plus a grouped source list and Egyptian regulatory authorities. Exact paragraph verification is restricted to the provisions documented as checked. |
| Open access | Local guest learning, Excel, journal/reporting, investigation, career tools, demo and competition practice. See [access coverage](SEASON-01-OPEN-ACCESS.md). |
| Privacy | Existing private services and ownership checks retained. Fictional employer demo has no contact side effects. |
| Cost | No new paid service, dependency or infrastructure was added. Existing hosting usage applies. |

The candidate is published in [draft PR 55](https://github.com/AhmedMohamed500/Debit-Credit/pull/55). [Arabic Preview](https://debit-credit-git-codex-78d0f6-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar) and [English Preview](https://debit-credit-git-codex-78d0f6-ahmed-mohameds-projects-c51bc2cc.vercel.app/en) use Vercel SSO. The application itself permits guest practice after the visitor has preview access.

Production links [Arabic](https://debit-credit-nine.vercel.app/ar) and [English](https://debit-credit-nine.vercel.app/en) refer to the existing release. There has been no production promotion for this candidate.

## Rollback

Keep the current Production alias on its existing deployment. If a later approved release needs rollback, reassign the Vercel production aliases to the recorded prior successful deployment and smoke-test both locale URLs and an isolated account flow. Revert the candidate commit(s) by pull request as needed. No database schema rollback is required. Browser-local practice remains under its versioned keys.

## Evidence

- Software: ESLint, TypeScript and 747 Vitest checks across 89 files passed in the release verification cycle. The optimized Webpack build succeeded. The default local Turbopack build hit Windows junction or loopback worker restrictions. Vercel Preview is a separate build check.
- Browser: 42 bilingual guest route openings and 14 responsive journey checks passed on the local server. A follow-up run passed all 13 guest interaction checks, including persistent retries, Excel drafts, Account City, the employer demo, private export protection, and PDF/DOCX/TXT downloads. There were zero uncaught browser errors in that run.
- The Windows development worker exited during the original combined browser run. The follow-up on the optimized local build passed 107 browser checks using isolated PostgreSQL. These covered signup, profile completion, exact resume, Level 6 grading, eight-level progression, switching users without leaking data, signed-in CV exports and fictional employer registration. There were zero uncaught browser errors and zero production writes.
- Local captured files: `artifacts/season-open-access/journey-ar-390.png`, `journey-ar-1440.png`, `journey-en-390.png`, `journey-en-1440.png`, and `city-en-390.png`. Their browser used isolated demo data.
- [Accounting tests and release checklist](ACCOUNTING-CONTENT-QA-REPORT.md)
- [Guest-mode boundaries](GUEST-MODE-SECURITY-REPORT.md)
- [197-account matrix](ACCOUNT-CITY-197-REVIEW-MATRIX.md)
- [Source registry](ACCOUNTING-STANDARDS-REGISTRY.md)
