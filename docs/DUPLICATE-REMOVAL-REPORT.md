# Route consolidation and compatibility

All paths below are under `/ar` or `/en`. Legacy pages remain in App Router so saved bookmarks continue to resolve. No storage keys, Prisma schema, accounting fixture or scoring weights changed.

| Previous URL | Previous responsibility and problem | Destination and compatibility | Preserved function |
| --- | --- | --- | --- |
| `/academy/account-guide` | Second rendered Account City | Redirect to `/account-guide` with supported account, document and safe return | All accounting examples, discovery and practice |
| `/companies` | Second rendered employer landing | Redirect to `/employers` | Guest demo and authorized employer portal |
| `/learn`, `/learning-map`, `/missions`, `/arena/missions` | General learner bookmarks pointed to Campaign | Redirect to `/journey` | Explicit Campaign routes and saved case data |
| `/practice`, `/academy/practice` | General practice bookmarks opened Campaign | Redirect to `/academy` | Existing independent labs, exercises and optional Campaign |
| `/journal-entry` | Journal bookmark pointed to Campaign | Redirect to `/journal` | Existing accepted-entry projection and separate legacy case editor |
| `/arena/career` | Career bookmark opened the locale root | Redirect to `/career-profile` | Career and skills views |
| `/leaderboard`, `/arena/leaderboard` | Opened general competition | Redirect directly to `/competition?view=leaderboard` | Official weekly rank data |
| `/game/bank` | Existing bank alias | Existing redirect stays. Company map links directly to `/game/bank-reconciliation`. | Bank reconciliation |
| `/accounting-arena` | Historical Excel ranking bookmark | Existing redirect to `/account#learning-competition` | Opt-in and rank for Excel, independent of official matches |
| `/` while signed in | Rendered the journey again through Game Hub | Routes to `/game` after existing profile gate | Canonical dashboard, dedicated journey, private setup |

Specific archived mission URLs retain their earlier compatibility destination. `/career` remains a contextual development workspace accessible from Career Profile. `/student` remains available to historical clients. Real employer routes remain distinct from the fictional demo.

[Route inventory](ROUTE-CONSOLIDATION-MATRIX.md) · [Browser QA](PRODUCT-SIMPLICITY-QA.md)
