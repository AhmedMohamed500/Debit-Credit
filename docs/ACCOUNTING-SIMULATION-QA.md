# Accounting simulation QA

The supplier case uses perpetual inventory, received and controlled goods, zero opening trade payables, an opening bank balance of EGP 20,000 funded by capital, no taxes or discounts, and a supplier-approved return offset against its invoice balance.

| Accepted transaction | Debit | Credit | Trade payables closing |
| --- | --- | --- | --- |
| EGP 15,000 credit purchase | Inventory 15,000 | Trade payables 15,000 | 15,000 Cr |
| EGP 5,000 bank payment | Trade payables 5,000 | Bank 5,000 | 10,000 Cr |
| EGP 3,000 accepted return | Trade payables 3,000 | Inventory 3,000 | 7,000 Cr |

The supplier ledger contains EGP 8,000 debits and EGP 15,000 credits. Inventory increases by EGP 12,000, bank falls by EGP 5,000 to EGP 15,000, and total assets and liabilities each increase by EGP 7,000. Equity and profit effects are zero. The additional EGP 8,000 credit purchase would make the supplier balance EGP 15,000 credit. A separate EGP 4,000 advance before control transfers is treated as a recoverable supplier advance.

Tests cover reversed sides, posting out of order, duplicate posting, each closing balance, cumulative reporting, the accounting equation, the variation and legacy URL compatibility. Browser exercises cover actual journal inputs, source documents, varied and independent questions, wrong and correct feedback, reload, cross-language drafts, view switching, favorites, reset isolation, all eight city links, five shortcuts and a desktop/mobile width matrix.

Sources for the fictional exercise include [IFRS Foundation IAS 2](https://www.ifrs.org/issued-standards/list-of-standards/ias-2-inventories/) and [OpenStax perpetual inventory purchases, returns and payment](https://openstax.org/books/principles-financial-accounting/pages/6-3-analyze-and-record-transactions-for-merchandise-purchases-using-the-perpetual-inventory-system). The project source registry retains professional review status.
## Verification

The local production-mode Next.js/Webpack build and TypeScript validation completed. The Windows sandbox blocked a Turbopack junction, so the local build used the supported Webpack flag. The independent Chromium workflow covers the three new interfaces, all requested viewport widths, bilingual routes, explicit light mode, guest persistence and accounting behavior. Reproduce it with node scripts/final-account-gaming-browser-qa.mjs against an isolated running app, using GAMING_QA_URL when the app is on a different port.
