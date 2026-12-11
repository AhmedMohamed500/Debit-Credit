# Accounting content QA

The dedicated test suite checks perpetual merchandise sales, credit/debit semantics for corrective journals, two-sided pilot entries, the accounting equation, non-cash depreciation, accrual and prepayment timing, settlement versus recognition, and independently stated Student Unit, Level 6 and bank totals.

| Validation | Expected result |
| --- | --- |
| Source documents and books | Cash 84,000. Trial balance totals 127,000. Duplicate invoices fail validation. |
| Perpetual sale | Revenue 20,000, cost 12,000, gross profit 8,000. VAT in the Academy example is a given training figure. |
| Mizan reporting | Adjusted trial balance 300,000 per side. Net profit 20,000. Assets 190,000. Liabilities plus equity 190,000. |
| Bank reconciliation | Statement and book adjusted balances both 128,750. Timing differences classified without duplicate book postings. |
| Reclassification | Office expense corrected against equipment. Wrong revenue corrected against receivables. Previously posted bank cash is unchanged. |
| Local free practice | A ledger exercise can accept 84,000 without silently granting the prerequisites or server evidence. |

## Release checklist

- [x] Inventory and catalog desk screen recorded.
- [x] Selected treatments checked against official sources.
- [x] Independent totals and critical corrections encoded in tests.
- [ ] Full scenario-by-scenario measurement and bilingual content review.
- [ ] Independently qualified accounting review and evidenced sign-off.
- [ ] Local statutory treatments cleared for the applicable period and scope.

See [accounting findings](ACCOUNTING-CONTENT-AUDIT.md), [release status](FINAL-PUBLIC-RELEASE-REPORT.md) and [account matrix](ACCOUNT-CITY-197-REVIEW-MATRIX.md).
