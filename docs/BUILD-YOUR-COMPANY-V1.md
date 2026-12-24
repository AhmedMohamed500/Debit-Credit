# Build Your Company — V1 draft

Base: `fcbc739f5d01ab9339d893a11438bc3f270f068e` on `codex/approved-landing-implementation`. V11 stage 1 uses the existing V9 artwork and adds canonical landing routes. The standalone export defaults to its own landing. No database migration or payment change. Draft stacked PR for protected Preview only.

## Single learning map

`/ar/journey` and `/en/journey` use one construction-world component for the student account journey and guest practice. The dashboard links to this map; the separate company workspace remains as a practice tool. Eight numbered parcels represent the existing eight levels. Each level lists its actual nested missions. A building appears progressively using its actual completed-mission fraction; no fictitious XP, construction currency or duplicated progression state. First Shift is local practice and remains separate from the 29 core mission completions. No change to the actual task grading engine. Unavailable/locked guided missions are not launchable on the map, but existing standalone guest practice shortcuts remain available.

## Evidence and CV

Server-accepted foundations-v2 outcomes now project into the existing private career/CV snapshot as introductory practice only, using actual owner, mission and timestamp. Completion-only evidence is excluded from numerical proficiency/confidence and qualification calculations; the detailed evidence view labels it accordingly. It is idempotent by mission and skill; no fake scores, job experience, credential or proof of standards compliance. Existing demonstrations, verification, privacy and English ATS CV layout remain in place. Related reference links reuse the project's existing registry for a limited set of directly relevant tasks. Broader standards mapping requires qualified content review.

## Stage 1 review

The integrated language roots redirect guests to /ar/landing or /en/landing. Existing signed-in setup and dashboard routing are retained. The V9 start action opens the journey. The standalone export uses its own /landing/ar/ and /landing/en/ pages by default and keeps the direct guest Accounting Reality exercise. Leave CANONICAL_LANDING_ORIGIN unset until the integrated release is approved.

The two supplied patches were applied against PR 61. The map replacements in approved-game-ui and student-journey required a scoped merge. The existing outcome links, feedback, account loading and retry states are retained. Browser checks use isolated users and an embedded PostgreSQL instance. Partial and full building captures use the guest engine's accepted exercise results. Reference illustrations describe the target composition. The supplied desert background and building sprites use two rows of four plots, with the mission and skills panels below the map. The visuals await owner approval.

Next stage requires explicit owner approval.