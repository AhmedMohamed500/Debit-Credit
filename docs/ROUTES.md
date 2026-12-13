# Routes and compatibility

Use `ar` or `en` in each localized URL. The [complete route matrix](ROUTE-CONSOLIDATION-MATRIX.md) records components, ownership and data sources.

## Primary journey

`/{locale}` → `/{locale}/bootcamp?mission=business-world&practice=free`. The secondary landing CTA opens `/{locale}/journey`. Signed-in learners reach `/{locale}/game` from the locale root after the existing personal setup. The dashboard opens the saved next mission. Practice Labs at `/{locale}/academy` gives access to independent exercises and the Excel Lab.

Optional signup uses `/{locale}/signup?next=<safe destination>`, followed by login, `/auth/continue` and the existing personal-setup gate. Signup does not start a session. Better Auth handles `/api/auth/[...all]` without a locale prefix. Google requires configured credentials.

## Similar names, different responsibilities

| Path (under `/ar` or `/en`) | Responsibility |
| --- | --- |
| `/profile` | Legacy game/player identity retained for compatibility; it is no longer a primary navigation destination. |
| `/account` | Authenticated cloud account, privacy and learning-ranking participation settings. |
| `/student-profile` | Required private CV contact/education setup; session email is authoritative. |
| `/student` | Compatibility entry to the direct Student Unit workbench; existing saved progress is retained. |
| `/game/student` | Canonical Student Unit accounting workbench; server-graded source documents, journal, ledger, trial balance and spreadsheet tasks. |
| `/auth/continue` | Safe post-auth redirect gate: validated personal CV details before the requested destination. |
| `/career` | Career hub and readiness. |
| `/career-profile` | Signed-in profile for every persona: Profile, Courses, Progress and Certifications tabs; private certificate images, links to evidence and English CV; noindex. Guest view remains compatible. |
| `/career-profile/cv` | Current English account CV with courses, certificate metadata and supported simulation outcomes; compact single column, at most two measured A4 pages. No photo or QR. |
| `/portfolio/<token>` | Real owner-selected public professional profile: explicit enable/revoke, opaque token, optional name/socials/availability/accepted-work summary and up to three selected simulations. No private contacts, photos or credentials; no-store/noindex. |
| `/employers` | Canonical employer landing. The fictional demonstration lives at `/employers/demo`. |
| `/companies` | Compatibility redirect to `/employers`. |
| `/leaderboard` | Legacy bookmark redirected to `/competition`; the seeded local leaderboard UI was removed. |
| `/competition` | Guest practice, authorized official competition and weekly standings in one section. |
| `/accounting-arena` | Legacy bookmark redirected to `/account#learning-competition`; no standalone arena UI remains. |

These pages are not duplicates to merge without a product migration.

The private `GET /api/v1/me/cv?role=<role-id>` derives current account data; GET does not create CV history. Professional card downloads remain in the existing profile, not a fabricated card route. QR uses the explicitly enabled `/portfolio/<token>` link and its existing field selection.

## Legacy bookmarks

`/learn`, `/learning-map`, `/missions` and `/arena/missions` open the journey. `/academy/account-guide` opens the canonical `/account-guide` and preserves supported reference context. `/leaderboard` and `/arena/leaderboard` reach `/competition?view=leaderboard`. `/practice` and `/academy/practice` open Practice Labs. The Excel ranking alias remains `/account#learning-competition`, and `/game/bank` opens bank reconciliation. Other compatibility links are documented in the [redirect report](DUPLICATE-REMOVAL-REPORT.md).
