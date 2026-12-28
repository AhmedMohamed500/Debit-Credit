# Build Your Company V12 — review candidate
Base PR #62 codex/build-your-company-v11, 455bc8c5701df756df23ebe1f8d9756dec243d87.

- Three primary destinations: My Company, Competition, Career. Original game desk remains available under /game/workspace. The academy becomes the company workshop, keeping existing labs and route compatibility. Both locale roots still send guests to the canonical /{locale}/landing; existing V9 assets are unchanged. Guest share cards include the public V9 link. No production or static deployment changes.
- Full-width map, actual construction-stage sprites, accepted-progress celebration, share cards. Local practice clearly separated from server evidence. Existing 29 core + five shift mission rules retained.
- Incorrect journal: draft vs correct effect on statement categories, hints and additional similar local practice (where supported). No grading bypass or extra XP. Foundations show existing explanation after a rejected answer.
- Professional profile: one navigation layer, evidence studio tied to canonical server CV bullets, explicit source/status; existing CV export remains. Removed aggregate readiness and ATS percentage presentation. No fabricated credentials, percentage compatibility, or employment claims.
- Competition: company vs company; one actual existing challenge per match, photos only with separate opponent-only opt-in and sanitized profile image. No contact or entire CV exposed. Official data only; no fake players or ranking, incomplete scores hidden. Reuses existing scoring and matchmaking.
- The new background is cinematic artwork, not a screenshot or replacement for real interaction.

## Verification

The binary patch was checked and applied on codex/company-v12-unified-experience. The V9 landing components, artwork and styles are unchanged. The /landing alias points to /ar/landing. The account home and /game resolve to the journey, with the work desk accessible through /academy.

- npm ci, lint, typecheck, and the Next.js build succeeded. Vitest passed 815 tests in 100 files, including three new server integration tests for membership, consent and sealed results.
- Local Chromium checked Arabic and English at 320, 390, 768, 1440 and 1920 pixels. The browser used a separate PostgreSQL instance on loopback with disposable test accounts. No production data was used.
- Tested the landing links, logo, language switch, footer, guest entry, signup, profile setup, auth continuation and return to a specific mission. The first two missions were completed through the UI. The foundation engine generated the accepted states for 12 and 13 for the final construction transition.
- Tested wrong and corrected journal entries, the additional practice exercise, anonymous square and named story downloads, English CV and PDF, DOCX and TXT downloads.
- Two isolated accounts joined a real match. The opponent saw the opted-in test image and accepted training evidence. Both scores and the winner stayed hidden after the first submission. Reopening the completed match after revocation hid the shared image and evidence. The image was a solid-color test fixture.

## Browser comparisons

The nine comparisons use the supplied 1672 × 941 designs and actual local Chromium captures at 1440 × 900. Full-page shots can extend below the viewport. The review files stay outside the public repository.

1. Company map. Eight selectable lots and a left mission dock. The counters sit in a separate row. The empty plot shows an outline until the first accepted task.
2. Journal correction. Source document, entry form and impact comparison appear together on desktop. Smaller screens stack the columns. The existing desk uses account selectors.
3. Construction. The before and after panel sits beneath the map. Sharing opens a dialog.
4. Skills. The list, accepted evidence and CV projection use actual learner data. The source details open on demand.
5. Workshop. The city banner leads to the tools and desk. The reference shows contextual help over a construction scene.
6. Profile. The portfolio uses account cards and evidence links. The reference uses a horizontal illustrated progression.
7. Lobby. The three live destinations are practice, official match and standings. The background shows the companies.
8. CV. The English document has a white page, with existing profile and document checks beside the preview.
9. Match. The real participants, shared evidence, source documents and answer form use the actual active case. The existing engine runs a single case. Account images depend on consent.

Visual review is pending owner approval. This branch is for a protected Preview and a draft PR only.
