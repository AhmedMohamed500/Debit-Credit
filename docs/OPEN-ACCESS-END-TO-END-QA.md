# Open Access end-to-end QA

The browser ran against an isolated local candidate with fictional data. The guest run set the database and Better Auth variables to empty values. Production accounts and databases were outside the test environment. The CV input was `Rana Guest Example` and `rana@example.test`.

## Browser evidence

- The initial V2 run passed 77 checks without an uncaught page error. It opened 21 distinct guest routes in each language and followed the landing CTA across seven widths from 320 to 1920 px. Direction, route and page width were checked.
- The guest ledger rejected three incorrect answers, accepted the correct closing balance and retained progress after reload. Additional exercises passed for owner capital, trial balance, a guest income statement, and bank reconciliation through matching, classification and book adjustment entries.
- Account City search found code 1100 and accepted a cash receipt. Code 2203 retained its deep link and appeared in the downloaded guide with the professional-review status.
- An older Academy URL opened the decision lab. A four-line landed-cost entry produced a 20,600 EGP closing bank balance. Holding an unsupported invoice and explaining the two decisions counted toward mastery, which survived reload.
- Excel retained an independent local guest draft. The competition exercise accepted a supported bank-charge entry. The employer demonstration supported filtering, shortlisting, comparison and a simulated contact request.
- Guest CV exports produced PDF, DOCX and TXT. Cross-site export returned 403, a payload containing an account identifier returned 400, and an oversized request returned 413. The private CV endpoint returned no private content with the backend disabled.

## Assessment boundary

The route sweep included First Shift, Campaign, Detective, Money Flow, Arcade, placement, promotion and Corporate Bridge. Their full graded flows and all missions in the eight-level journey still require a dedicated guest assessment run. The exercise results above identify the separate flows that were completed. The isolated browser checks do not constitute a live privacy audit of hosting logs or a qualified accounting review.

## Browser screenshots

- [Arabic decision lab at 390 px](accounting-assurance-v2-screenshots/decision-lab-ar-390.png)
- [English decision lab at 1440 px](accounting-assurance-v2-screenshots/decision-lab-en-1440.png)
- [Arabic guest journey at 390 px](accounting-assurance-v2-screenshots/journey-ar-390.png)
- [English guest journey at 1440 px](accounting-assurance-v2-screenshots/journey-en-1440.png)

To reproduce against a local candidate listening on port 3126, run `node scripts/open-access-browser-qa.mjs`. Pass `--flows-only` for the interaction checks alone. Set `CHROME_BIN` when Chrome uses a different path. The script writes the check names, page errors and screenshots to `artifacts/accounting-assurance-v2/`.
