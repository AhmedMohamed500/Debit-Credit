# Accounting Content Assurance V2

Baseline: `040938312a38cf4ed908e4a42c48210c56b03f0d`. The initial stack audit found PRs #49–#55 open, with PR #55 at the stated baseline. The landing, cloud evidence, CV and database schema are outside the V2 implementation changes.

## Prioritized findings and acceptance

| Severity | Evidence from PR #55 | V2 correction and acceptance criteria | Status |
| --- | --- | --- | --- |
| High | City codes 5000, 5001, 5020 and 5030 could imply that purchase, freight and duty are always period expenses. | Replace those treatments in the inspector and download. Independently verify landed cost, tax separation, payable and return in the compound posting cases. | Corrected in preview scope |
| High | Code 5910 used the generic expense treatment for earlier periods. | Replace it with comparative restatement guidance. Verify that the example changes opening equity and payable without charging current profit. Compare with prospective depreciation estimate. | Corrected in preview scope |
| High | General guide language can imply tax, withholding, social insurance, financial asset impairment and gains follow the broad chart classification without period or jurisdiction checks. | Retain searchable codes. Withhold 29 treatment entries in the city and exported manual pending scoped review. Payroll exercise uses approved fictional amounts without teaching statutory calculation. | Held for professional review |
| High | Qualified accounting and statutory release approval pending. | Record actual human review and acceptance of the exact proposed release scope. | Open |
| Medium | Existing pilot changed amount without changing recognition or counterpart. | Independent mode uses changed facts. A reverse entry exercise asks for the business event. The decision lab compares 15 distinct situations, including invoice before receipt versus receipt before invoice. | Implemented |
| Medium | An older lesson URL took learners to unrelated content. | Send old course and lesson URLs to the existing Academy decision lab. Keep the lessons in their original catalog and document which remain inaccessible. | Implemented |
| Medium | Pilot represented only one debit and one credit. | Require journal semantics as well as equality. Show opening, debit, credit, closing and financial impact from a single posting model. Distinguish a periodic clearing balance from reported expense. | Implemented |
| Medium | Legacy chart and mastery evidence are incomplete. | Expand per account in controlled batches and check framework, presentation, local terminology, alternate treatments and sign-off before claiming full coverage. | Open |

## Coverage

The V1 desk screen contains 197 individual account rows. V2 preserves all identifiers and records the new disposition for every row. There are 31 accounts with expanded interactive practice in the combined candidate (20 earlier pilots and 24 connected to the new decision files, with overlap). Fifteen accounts have revised treatment notes. Thirty-one accounts map to either those notes or a new case reference. This is a source mapping, with verified portions recorded in the standards registry. There are zero accounts signed off against the full individual acceptance checklist and 197 awaiting a qualified accounting review. V2 does not claim complete 197-account curriculum coverage.

The workbench supports compound entries, document inspection, escalation by holding an unsupported item, structured explanations, and local mastery based on distinct first-pass cases. Formal T-account presentation, editable predictions, arbitrary legitimate alternate postings, advanced deferred tax and a dedicated review queue remain open.

Links: [Expansion matrix](ACCOUNT-CITY-EXPANSION-MATRIX.md), [Curriculum coverage](ACCOUNTING-CURRICULUM-COVERAGE.md), [Source registry](ACCOUNTING-STANDARDS-REGISTRY.md), and [Review pack](PROFESSIONAL-ACCOUNTING-REVIEW-PACK.md).
