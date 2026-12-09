# Career and employer landing redesign

## Source and scope

- Starting commit `8ac6e3f9d4857e78a9a38b02f7eae56fa5869889` on `codex/final-landing-v2`.
- Final implementation commit [`35723474d25fe14ce491d412be777a832a859257`](https://github.com/AhmedMohamed500/Debit-Credit/commit/35723474d25fe14ce491d412be777a832a859257). This report and the screenshots are recorded in a subsequent documentation commit.
- Draft [PR #54](https://github.com/AhmedMohamed500/Debit-Credit/pull/54) targets the branch for [PR #53](https://github.com/AhmedMohamed500/Debit-Credit/pull/53).
- The change covers the career profile and ATS CV section and the employer discovery section of the guest landing page. The existing page navigation, hero, learning journey, rules and application routes are reused.

## Visual comparison

| Section | Implemented design | Differences from the references |
| --- | --- | --- |
| Career and ATS CV | Pale blue gradient, angled laptop on the left, branded mug and accounting books, gold icons, three links, main gold action and grouped export formats. The laptop contains a single-column English HTML sample with five sections and a separate Sample CV label. | The source is regenerated office photography. The document uses fictional training examples and omits personal contact details. |
| Companies and employer portal | Navy gradient, two Egyptian office colleagues, a foreground laptop, four feature cards and a gold company-account action. The laptop shows a search preview, feature navigation and fictional candidate rows with examples of training evidence. | The preview uses two fictional profiles and aligns the portal sidebar with the reading direction. It provides a representative sample of the current portal. |
| Responsive behavior | The wide layout uses a 52/48 visual-to-content ratio. At 860 px and below the order is heading, description, photograph, feature links or cards, and actions. The landing UI reads RTL in Arabic and LTR in English. The CV document reads LTR in both. | Photographic framing and text wrapping vary with viewport and locale. The miniature screens illustrate the interface, and the linked pages provide the full-size working views. |

During the visual review, a second pass corrected the employer screen projection, kept CV text inside the bezel and reduced the height of the English employer button. The English CTA wraps to two lines in the 1440 px screenshot.

## Browser screenshots

| Section | Arabic desktop (1440) | Arabic mobile (390) | English desktop (1440) | English mobile (390) |
| --- | --- | --- | --- | --- |
| CV | [Screenshot](career-employer-redesign-screenshots/cv-ar-1440.webp) | [Screenshot](career-employer-redesign-screenshots/cv-ar-390.webp) | [Screenshot](career-employer-redesign-screenshots/cv-en-1440.webp) | [Screenshot](career-employer-redesign-screenshots/cv-en-390.webp) |
| Employer | [Screenshot](career-employer-redesign-screenshots/employer-ar-1440.webp) | [Screenshot](career-employer-redesign-screenshots/employer-ar-390.webp) | [Screenshot](career-employer-redesign-screenshots/employer-en-1440.webp) | [Screenshot](career-employer-redesign-screenshots/employer-en-390.webp) |

## Assets and changed files

- [Landing component](../components/platform/final-landing.tsx) renders the bilingual copy, links, and both live HTML laptop samples. The ATS sample is a presentational fixture. Signed-in CV content and export continue to use the existing engine.
- [Scoped landing stylesheet](../app/landing-final-v2.css) styles the sections and maps the HTML samples onto the photographs’ screen corners.
- [Career photo](../public/landing/final-v2/career-reference.webp) and [employer photo](../public/landing/final-v2/employer-reference.webp) total about 251 KiB. Their 1374 × 1145 WebP assets were made with the built-in ImageGen tool from the two approved references.
- The image prompts isolated the left photographic scene and blanked the physical laptop display for HTML. The career prompt specified the angled silver laptop, branded mug, plant, accounting books and daylight. The employer prompt specified the two Egyptian colleagues, their positions, evening office windows and large foreground laptop.
- [Isolated browser QA](../scripts/unified-journey-v11-browser-qa.mjs) checks click-through for both localized PDF/DOCX intents and the employer CTA. It also checks real account CV downloads and company registration, including persistence and navigation to candidate discovery.

## Functional routes

| Landing action | Existing localized route and behavior |
| --- | --- |
| Professional profile | `/{locale}/career-profile` |
| Skill Passport | `/{locale}/career-profile/skills` |
| Training Projects | `/{locale}/career-profile#work` |
| Open CV | `/{locale}/career-profile/cv` |
| PDF and DOCX | `/{locale}/career-profile/cv?download=pdf` and `?download=docx`, preserving the sign-up destination. An eligible saved English CV is required. |
| TXT | `/{locale}/career-profile/cv`, then the existing **Download plain text** action. |
| Company account | `/{locale}/employer/company`, preserving the sign-up destination. |
| Employer portal | `/{locale}/employer` and the existing candidate and shortlist routes. The laptop panel is an illustrative preview. |

## QA and deployment

- `npm run check` passed ESLint, TypeScript, 737 tests across 88 files, and the optimized Next.js build.
- `node --import tsx scripts/unified-journey-v11-browser-qa.mjs` passed 229 checks with zero uncaught browser errors and no production writes. Signed-in PDF, DOCX and TXT files downloaded successfully. A fictional company was registered through the form, persisted across a reload, and opened its candidate discovery workspace. The browser workflow used isolated PostgreSQL.
- Targeted Chromium checks cover both sections in Arabic and English at 320, 390, 430, 768, 860, 861, 1024, 1440 and 1920 px. Checks cover layout order, image decoding, screen content containment, horizontal overflow and 44-pixel minimum link heights.
- [Vercel implementation deployment](https://vercel.com/ahmed-mohameds-projects-c51bc2cc/debit-credit/8HYtVwvEK8XNXymANcn5SRREnNrt). The [Arabic Preview](https://debit-credit-git-codex-5b6a1f-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar#cv-ats) and [English Preview](https://debit-credit-git-codex-5b6a1f-ahmed-mohameds-projects-c51bc2cc.vercel.app/en#cv-ats) returned the Vercel protection redirect for unauthenticated requests. Visual and functional checks used the isolated local app, since the hosted route content requires authorized sign-in.
- Additional paid services and purchases: zero. Vercel usage remains on the existing project. No production deployment, database writes, schema changes or PR merges were part of this release.
