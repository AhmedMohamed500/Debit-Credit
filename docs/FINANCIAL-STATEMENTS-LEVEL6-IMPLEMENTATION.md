# Financial Statements Level 6 implementation

Level 6 uses one adjusted pre-closing trial balance for a fictional Mizan Trading reporting assignment at 31 March. The learner classifies it, maps it to statement lines, prepares the income statement and financial position, and repairs a flawed draft. The old `/{locale}/financial-statements` tool still displays a game-company snapshot. Assessed work opens from `/{locale}/journey` at `/{locale}/bootcamp/financial-statements`.

## Case checks

The adjusted trial balance totals **EGP 300,000 debit and credit**. Sales of 110,000 less cost of sales of 45,000 yield gross profit of 65,000. Operating expenses of 35,000 yield operating profit of 30,000. Interest of 4,000 and tax expense of 6,000 leave **net profit of 20,000**.

Current assets are 110,000. Equipment of 100,000 less accumulated depreciation of 20,000 contributes 80,000 of non-current assets. Current liabilities are 30,000 and the loan of 50,000 is due after twelve months. Opening retained earnings of 10,000 plus net profit of 20,000 give closing retained earnings of 30,000. Adding capital of 80,000 yields equity of 110,000. The equation balances at **190,000 = 80,000 + 110,000**. The case assumes no dividends or other equity movements and supplies tax as an adjusted balance, rather than asking students to calculate tax. The dataset is fictional and arithmetic is independently asserted in the automated test. [OpenStax accounting reference](https://openstax.org/books/principles-financial-accounting/pages/4-5-prepare-financial-statements-using-the-adjusted-trial-balance)

| Mission | Required work |
| --- | --- |
| Classify balances | Classify all balances into assets, liabilities, equity, revenue or expenses, including identifying accumulated depreciation as a contra asset. |
| Map statement lines | Assign each balance to its reporting line, separating maturity classes and financing and tax expense. |
| Prepare the income statement | Derive sales, cost of sales, gross profit, operating expenses, operating profit and net profit. |
| Prepare the statement of financial position | Calculate current/non-current balances, closing equity, assets and liabilities plus equity. |
| Review and correct the draft | Spot the omitted receivable, loan misclassification, overstated equipment, wrong gross profit and missing profit in equity. Submit corrected lines and equal totals. |

Cash flow, full IFRS disclosures and period closing are outside this case.

## Validation and save contract

`GET/POST /api/v1/me/financial-statements` uses the authenticated account. Submissions require completed profile setup, all 13 foundations missions, the Student Unit steps through Trial Balance, and the exact next Level 6 assignment. Grade and persistence run in the existing serializable transaction. The revision protects changes across tabs, and command IDs allow exact retries without another attempt. A wrong answer persists attempt history and leaves progress at the same mission. Changed replays are rejected.

The state uses `financial-statements-v1` in CloudProgress. No schema or migration is required. Completion grants one deduplicated **Practiced** financial-statements record after all five acceptances. The existing Skill Passport and CV pipeline receive the record with simulated training wording. No competition scores, XP, new external credentials or promotions are awarded.

Old learner records start with zero Level 6 acceptances. Prior work stays saved. The authoritative mission counter rises from 24 to 29, with five unchanged local First Shift checkpoints. Program completion reaches 8/8 and 100% after all eight levels are complete.

Source entry points: `lib/student/financial-statements.ts`, `lib/server/progress/financial-statements.ts`, `components/student/financial-statements-training.tsx`, and `lib/student/journey.ts`.
