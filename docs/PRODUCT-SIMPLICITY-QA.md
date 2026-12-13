# Product simplicity and verification

## Isolated verification

| Check | Observed result |
| --- | --- |
| Guest start and resume | First mission opened directly, incorrect answer got feedback, correction succeeded, next mission was exact and survived reload. |
| Context and links | Account City carried the activity and practice mode while leaving the original desk open. Language switching retained the mission and Academy anchor. Thirteen legacy links reached their expected destinations. |
| Journey and content | Browser runs completed and restored all 13 Foundations, all 11 Student Unit tasks, all five Level 6 tasks and five First Shift stations. The eight map destinations were reachable by a guest. |
| Optional work and career | Browser checks covered Academy, Decision Lab, lifecycle, Detective, Money Flow, Arcade, Campaign, bank reconciliation, placement, Corporate Bridge, a separate Excel guest draft and all five Excel stages, CV exports in PDF/DOCX/TXT, and fictional employer search and shortlist. The 37-check guest workflow run completed with zero uncaught errors. |
| Auth and competition | Two synthetic accounts registered and completed an isolated browser match. The server computed its winner, the ranking displayed two real test results in order, and no podium appeared. The browser also confirmed access restriction for a regular user and restored account progress in a fresh session. The broad browser suite later stopped at its legacy-profile section. |
| Backend privacy and integrity | All 92 isolated API checks passed, including private account access, sealed scores, prevention of repeated official results, and leaderboard privacy. |
| Engineering checks | The full run passed 762 automated tests in 92 files. The final keyboard correction has a focused regression test. ESLint, TypeScript and an optimized Webpack build passed. |
| Viewports | The final full-width sweep recorded 374 passing checks, including the Arabic and English light layouts at 320, 360, 390, 430, 768, 1024, 1280, 1440 and 1920 px and dark layouts at 390 and 1440 px. The mobile sweep exposed an Escape key focus issue, which was corrected and has a focused regression test. The recorded page-error list was empty. |

All write tests used the embedded PostgreSQL test database or isolated browser storage. The browser ranking screenshots show outcomes of scripted test matches. Single-player, three-player and large ranking populations require independent visual verification. Actual hosted multiplayer, independent tester access and hosting privacy settings remain separate release checks. The sign-in browser checks used local email and password. Google and outbound email were outside the test setup.

## Browser screenshots

| Screen | Before | Arabic desktop | Arabic mobile | English desktop |
| --- | --- | --- | --- | --- |
| Landing | — | [1440](product-consolidation-screenshots/ar-landing-1440.webp) | [390](product-consolidation-screenshots/ar-landing-390.webp) | [1440](product-consolidation-screenshots/en-landing-1440.webp) |
| Dashboard | [Before](product-consolidation-screenshots/before-dashboard.webp) | [1440](product-consolidation-screenshots/ar-dashboard-1440.webp) | [390](product-consolidation-screenshots/ar-dashboard-390.webp) | [1440](product-consolidation-screenshots/en-dashboard-1440.webp) |
| Journey | [Before](product-consolidation-screenshots/before-journey.webp) | [1440](product-consolidation-screenshots/ar-journey-1440.webp) | [390](product-consolidation-screenshots/ar-journey-390.webp) | [1440](product-consolidation-screenshots/en-journey-1440.webp) |
| First activity | [Before](product-consolidation-screenshots/before-mission.webp) | [1440](product-consolidation-screenshots/ar-mission-1440.webp) | [390](product-consolidation-screenshots/ar-mission-390.webp) | [1440](product-consolidation-screenshots/en-mission-1440.webp) |
| Student desk | — | [1440](product-consolidation-screenshots/ar-student-desk-1440.webp) | [390](product-consolidation-screenshots/ar-student-desk-390.webp) | [1440](product-consolidation-screenshots/en-student-desk-1440.webp) |
| Account City | [Before](product-consolidation-screenshots/before-city.webp) | [1440](product-consolidation-screenshots/ar-account-city-1440.webp) | [390](product-consolidation-screenshots/ar-account-city-390.webp) | [1440](product-consolidation-screenshots/en-account-city-1440.webp) |
| Academy | [Before](product-consolidation-screenshots/before-academy.webp) | [1440](product-consolidation-screenshots/ar-academy-1440.webp) | [390](product-consolidation-screenshots/ar-academy-390.webp) | [1440](product-consolidation-screenshots/en-academy-1440.webp) |
| Decision Lab | [Before](product-consolidation-screenshots/before-decision.webp) | [1440](product-consolidation-screenshots/ar-decision-lab-1440.webp) | [390](product-consolidation-screenshots/ar-decision-lab-390.webp) | [1440](product-consolidation-screenshots/en-decision-lab-1440.webp) |
| Lifecycle | — | [1440](product-consolidation-screenshots/ar-lifecycle-1440.webp) | [390](product-consolidation-screenshots/ar-lifecycle-390.webp) | [1440](product-consolidation-screenshots/en-lifecycle-1440.webp) |
| Excel | [Before](product-consolidation-screenshots/before-excel.webp) | [1440](product-consolidation-screenshots/ar-excel-1440.webp) | [390](product-consolidation-screenshots/ar-excel-390.webp) | [1440](product-consolidation-screenshots/en-excel-1440.webp) |
| Competition | [Before](product-consolidation-screenshots/before-competition.webp) | [1440](product-consolidation-screenshots/ar-competition-1440.webp) | [390](product-consolidation-screenshots/ar-competition-390.webp) | [1440](product-consolidation-screenshots/en-competition-1440.webp) |
| Guest ranking gate | — | [1440](product-consolidation-screenshots/ar-leaderboard-guest-1440.webp) | [390](product-consolidation-screenshots/ar-leaderboard-guest-390.webp) | [1440](product-consolidation-screenshots/en-leaderboard-guest-1440.webp) |
| Results | — | [1440](product-consolidation-screenshots/ar-results-1440.webp) | [390](product-consolidation-screenshots/ar-results-390.webp) | [1440](product-consolidation-screenshots/en-results-1440.webp) |
| Career profile | [Before](product-consolidation-screenshots/before-career.webp) | [1440](product-consolidation-screenshots/ar-career-1440.webp) | [390](product-consolidation-screenshots/ar-career-390.webp) | [1440](product-consolidation-screenshots/en-career-1440.webp) |
| CV | [Before](product-consolidation-screenshots/before-cv.webp) | [1440](product-consolidation-screenshots/ar-cv-1440.webp) | [390](product-consolidation-screenshots/ar-cv-390.webp) | [1440](product-consolidation-screenshots/en-cv-1440.webp) |
| Employer demo | [Before](product-consolidation-screenshots/before-employer.webp) | [1440](product-consolidation-screenshots/ar-employer-1440.webp) | [390](product-consolidation-screenshots/ar-employer-390.webp) | [1440](product-consolidation-screenshots/en-employer-1440.webp) |

[320px mobile menu](product-consolidation-screenshots/ar-mobile-navigation-320.webp)

Official ranking with two isolated accounts. [Desktop](product-consolidation-screenshots/ar-leaderboard-1920.webp) · [Mobile](product-consolidation-screenshots/ar-leaderboard-390.webp)

A correction pass centered the competition workspace on wide windows, compacted the employer demo return link, and reinforced disabled action text contrast in the first mission. The official ranking captures record the actual two-participant run. [Final report](FINAL-PRODUCT-CONSOLIDATION-REPORT.md)
