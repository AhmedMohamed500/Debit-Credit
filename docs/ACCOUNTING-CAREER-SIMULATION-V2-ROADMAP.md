# Accounting Career Simulation V2 roadmap

Phase 1 delivers the assessment for Level 6 and a competency proposal for the existing journey. Rank activation and the connected company expansion are future phases.

## Career progression foundation

Projected ranks describe training inside fictional companies. Do not change job title labels in user profiles, issue professional verification or grant promotion through XP, speed, login streaks or repeat completion. Base decisions on distinct accepted work, rubric versions and critical-error checks.

| Proposed training rank | Evidence targets | Missing gate before availability |
| --- | --- | --- |
| Accounting Trainee | Completed introductions and safe document handling practice | Product consent on whether this is an entry label or an earned rank |
| Junior Accountant | Accepted document review, balanced source-linked journals, posting and trial balance through the core Student Unit | One independent multi-document assignment on an unseen dataset with assessed sign-off |
| General Accountant | Reliable statements, controls review and at least one AP, AR and bank reconciliation cycle | Reviewed connected period and demonstrated reconciliations |
| Senior Accountant | Reviews corrections, follows adjusted balances and resolves close blockers | Independent close with documented exceptions and review of junior work |
| Chief Accountant | Coordinates workstreams, resolves high-risk exceptions, and signs off controls and reporting | Multi-role close, audit trail, and promotion assessment |
| Finance Manager | Explains drivers, evaluates forecast trade-offs, and makes supported recommendations | Reviewed analysis, budgeting, scenario decisions and communication assessments |

| Existing work | Competency mapped to it | Eligible signal |
| --- | --- | --- |
| Foundations 13 missions | Business events, accounting equation, account nature, debit/credit and double entry | Guided practice and accepted task IDs |
| Student Unit document-control and six journal tasks | Evidence checking, capital, purchasing, AR, collection and operating costs | Accepted tasks and existing bounded skill projection |
| Student Unit ledger, trial balance, classification and worksheet | Posting, balance checking and error review | Accepted tasks and eligible existing evidence |
| Financial Statements 5 missions | Classification, statement mapping, calculation, equity reconciliation and review | A single Practiced case record |
| First Shift 5 checkpoints | Company context, decision-making, three source documents, journal and ledger | Local practice and existing separate case projection |
| Excel and Competition | Spreadsheet technique and competitive practice | Optional progress and official competition results stay separate from promotion |

Architecture proposal: add a versioned competency registry of stable mission IDs, assessment authority, rubric, company and period. Derive eligibility on the server from existing accepted progress and SkillEvidenceCloud, with explicit policy for independent qualifying work. A promotion evaluation records the policy version and qualifying evidence IDs. A later release can persist rank transitions as idempotent events. Legacy data supplies known competencies and remains valid without retroactively awarding unreviewed promotions. Prototype the projection in tests before adding rank UI.

## Connected company simulation

Start with a single fictional retailer and one monthly period. Each source document has company, counterparty, date, version and business event references. Support sales and purchase invoices, bank statements, receipts, vouchers, purchase orders, goods receipts, expenses and credit notes. A review decision links to its source document. An accepted journal command emits a balanced immutable posting. Project the ledger, subledgers, stock movements, trial balance and reporting lines from that posting history. Use listed adjustments to derive an adjusted trial balance, then feed statements. Carry forward balances when opening the next period. Corrections use reversing or adjusting entries with a clear link to original work.

Build one vertical case first: purchase inventory → validate invoice and receiving → post inventory/AP → reconcile supplier subledger → trial balance → statements. Verify cutoff and compare general ledger control accounts to subledgers. The current Level 6 adjusted balance is supplied independently of the earlier simulated ledger.

## Excel Lab expansion

Extend the existing workbook in reviewed increments. Start with journal and general ledger exercises using SUM and a trial-balance check. Add financial statement mapping, bank reconciliation and AR/AP aging as a second bundle. Add inventory, fixed assets/depreciation and closing schedules as a third. Verify actual evaluator support before lessons advertise SUMIF, SUMIFS, IF, COUNTIF, XLOOKUP or pivots. Review expression correctness, keyboard interaction, error recovery, drafts and mobile layout. Keep Excel independent of core progression.

## Competition expansion

Candidate formats are journal entry, error detection, financial statements, reconciliation, Excel and accounting investigation. Score verified outcomes and accounting quality before assigning a capped tie break for speed. Compare participants on equal scenario/rubric versions, reject duplicate official submissions under existing result ownership rules and keep practice separate. Add fixtures and concurrency tests before any new format publishes official scores.

## Corporate Bridge and month end

Plan AP/AR, sales and purchasing, inventory, treasury and bank, fixed assets, expense control and approvals as related workflows. Require source review and three-way matching before supplier posting. Model reconciliation and exceptions as workpapers with explicit statuses. For the close, finish bank, supplier and customer reconciliation, then accruals, prepayments, depreciation, inventory and adjusting journals. Produce an adjusted trial balance before reports, require sign-off before closing and carry results into management reporting. Keep unresolved critical workstreams visible as blockers.

## Advanced curriculum and employer tools

Sequence cost and management accounting, budgeting, forecasting/FP&A and analysis, then internal controls, audit support, ERP workflows and advanced reporting. IFRS and exam preparation modules require dated sources, scope, reviewed answers and licensing review. Present preparation independently of credential issuers.

Future employer enhancements focus on consent-driven competency filters, reviewer access to eligible evidence, shortlists and private contact requests. Discovery consent and public portfolio sharing remain separate. Define click-through and revocation behavior before expanding filters. A recruitment marketplace is a separate decision.

## Release order

1. Review Phase 1 training and isolated QA on the protected preview.
2. Close beta access checks for invited learners, then evaluate education and UX feedback.
3. Build the connected retailer slice and independent Junior assessment.
4. Expand Excel and competition after evaluation and dataset coverage.
5. Move to company workflows, close and reviewed advanced specializations.
