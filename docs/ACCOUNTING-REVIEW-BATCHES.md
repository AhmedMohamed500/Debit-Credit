# Professional accounting review batches

Each command exports up to twelve accounts. Run the next numbered batch for the same filter to pick up remaining results. The initial focus covers the actual learner-facing treatment, grading, bilingual semantics, opening and closing workpapers, and authorization to use the content in a specified reporting period.

| Order | Scope | Export filter |
| --- | --- | --- |
| 1 | Lifecycle topics with direct practice | `--coverage lifecycle --batch 1` |
| 2 | Held Egyptian statutory, financial instruments, FX, provisions and returns | `--quarantine true --severity high --batch 1`, then batches 2 and 3 |
| 3 | V2 account-specific pilot entries and variations | `--coverage pilot --batch 1`, then batch 2 |
| 4 | Source-linked accounts that appear primarily as counterparts | `--coverage related --batch 1`, then batch 2 |
| 5 | Remaining accounts by family | `--family assets --coverage reference --batch 1`, then increment or change family |

Run each filter with `node --import tsx scripts/accounting-review.mjs`. For every package keep the exact export and signed scope outside Git. Return ambiguous source periods or unverified treatments as corrections. Review Egypt-specific application and effective amendments separately from IFRS. See [the tool instructions](ACCOUNTING-REVIEW-CENTER.md) and [the original reviewer worksheets](PROFESSIONAL-ACCOUNTING-REVIEW-PACK.md).
