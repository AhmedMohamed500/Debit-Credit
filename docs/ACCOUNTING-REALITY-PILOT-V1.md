# Accounting Reality Pilot V1

[Public Arabic pilot](https://debit-credit-accounting-reality.vercel.app/ar/bootcamp/accounting-reality/) · [Public English pilot](https://debit-credit-accounting-reality.vercel.app/en/bootcamp/accounting-reality/) · [Draft PR #60](https://github.com/AhmedMohamed500/Debit-Credit/pull/60)

The public pilot's home and language roots redirect to the [official landing page](https://debit-credit-nine.vercel.app/ar). Use the direct activity links above to share the simulation.

## Scenario

Mizan Trading & Services completes five connected operations. The activity is optional and links from the first Foundations mission. Guided mode reveals the document, records the demonstrated treatment and shows the resulting balances and journal. Independent mode asks for the debit and credit accounts, both amounts and one predicted result. A balanced incorrect entry produces a separate hypothetical result and retry feedback. A correct entry with an incorrect prediction stays pending. Accepted entries feed the journal, ledger, trial balance, accounting equation and simplified statements.

The exercise assumes zero opening balances, perpetual inventory, no taxes, discounts or service costs, and a qualifying contract for two distinct services allocated EGP 3,000 each. Its first service is recognized when completed and accepted. The simulation uses the existing accounting validator, projections and quarantine checks. The case is an introductory exercise with simplified statements. Full IFRS disclosures, a complete accounting cycle and qualified human sign-off remain outside this pilot. [Accounting reference registry](../lib/accounting/account-content-assurance.ts)

| Event | Document | Debit | Credit | EGP |
| --- | --- | --- | --- | ---: |
| Owner contribution | Bank advice and owner resolution | Bank | Capital | 100,000 |
| Credit inventory purchase | Signed goods receipt and supplier invoice | Inventory | Trade payables | 15,000 |
| Supplier payment | Bank transfer receipt | Trade payables | Bank | 5,000 |
| Customer advance | Service contract and bank advice | Bank | Contract liabilities | 6,000 |
| First service completed | Customer acceptance report | Contract liabilities | Service revenue | 3,000 |

After five postings, the balance is EGP **116,000 assets = 13,000 liabilities + 103,000 equity**. Bank is 101,000, inventory 15,000, trade payables 10,000, contract liabilities 3,000, and capital 100,000. Service revenue and profit before tax are both 3,000. The trial balance is 116,000 on each side.

## Verification

- Vitest passed **794 tests in 96 files**, including nine pilot tests for every posting and projection, final balances, duplicate prevention, wrong predictions, incorrect entries and quarantine. [Pilot tests](../tests/accounting-reality.test.ts)
- ESLint and the local production-mode Webpack build with TypeScript passed. The integrated browser run opened the optional link from the existing Foundations mission. [Integrated results](accounting-reality-pilot-evidence/integrated-browser-results.json)
- Fresh Chromium guest sessions completed all five events in Arabic guided mode and English independent mode on the public Vercel deployment. Checks covered keyboard and touch interaction, document persistence across reload, unbalanced and incorrect submissions, hypothetical profit, wrong predictions, localized interface, scoped reset and 320px layout. [Hosted results](accounting-reality-pilot-evidence/hosted-browser-results.json)
- The two public language URLs returned HTTP 200 without a Vercel session. The standalone export returned 404 for account API, login and environment file routes.

## Screenshots from the public deployment

[Initial state](accounting-reality-pilot-evidence/00-initial-ar-desktop.webp) · [Owner funding](accounting-reality-pilot-evidence/01-capital-ar-desktop.webp) · [Warehouse delivery](accounting-reality-pilot-evidence/02-receive-ar-desktop.webp) · [Payment](accounting-reality-pilot-evidence/03-pay-ar-desktop.webp) · [Advance](accounting-reality-pilot-evidence/04-advance-ar-desktop.webp) · [Service completion](accounting-reality-pilot-evidence/05-complete-ar-desktop.webp) · [Final Arabic statements](accounting-reality-pilot-evidence/06-final-ar-desktop.webp) · [English mobile error example](accounting-reality-pilot-evidence/07-error-en-mobile.webp) · [English mobile results](accounting-reality-pilot-evidence/08-final-en-mobile.webp)

## Public and integrated releases

The public Vercel project contains the static bilingual pilot, its five existing images and the existing Arabic font. It uses the same React component and accounting core as the integrated route at `/{locale}/bootcamp/accounting-reality`. It has no backend or database configuration. The integrated app is deployed through the existing protected Preview on PR #60. The PR checks identify the integrated commit and deployment. [Static export script](../scripts/build-accounting-reality-public.mjs) · [Public deployment](https://vercel.com/ahmed-mohameds-projects-c51bc2cc/debit-credit-accounting-reality/6VdBjAx8zgiQcMue6AWvDTky1EeH)

Progress is local to the browser and origin. Guided and independent runs save separately, and reset affects the active mode only. The pilot counts no core missions, First Shift stations or professional evidence. Visual acceptance and feedback from real learners are pending. Added paid services, asset licenses and database costs for this pilot were EGP 0.
