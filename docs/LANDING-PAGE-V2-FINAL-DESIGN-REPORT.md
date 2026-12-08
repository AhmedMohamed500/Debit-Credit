# Debit & Credit Final Landing Page V2

The Arabic and English guest landing pages now follow the supplied [approved visual reference](landing-final-v2-screenshots/approved-reference.webp). The artwork, localized text, menus, progress examples, mock laptop screens and links are separate web elements.

- Starting commit `aeae27169c712235e08c1a0a9a98990690bfb726` (V2, [PR #53](https://github.com/AhmedMohamed500/Debit-Credit/pull/53)).
- Final implementation commit `8f2f456d2963a36e0391c1d80579a6f7d2597c06`. Evidence is recorded in a follow-up documentation commit.
- Branch `codex/final-landing-v2` and [Draft PR #54](https://github.com/AhmedMohamed500/Debit-Credit/pull/54).
- Protected [Arabic preview](https://debit-credit-git-codex-5b6a1f-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar) and [English preview](https://debit-credit-git-codex-5b6a1f-ahmed-mohameds-projects-c51bc2cc.vercel.app/en). [Successful implementation deployment](https://vercel.com/ahmed-mohameds-projects-c51bc2cc/debit-credit/APLV17tY1nVutbXp4537SQeUHe63).

## Visual comparison

| Reference section | Delivered and reviewed |
| --- | --- |
| Navigation and hero | Existing brand mark recolored gold, navy navigation, left laptop learner and right headphone/tablet learner, nighttime office and five connected city buildings, centered title and controls, real glass overlays. The percentages in the illustrative panel explicitly describe example data. |
| Glass statistics | Four panels with 8 levels, 29 server-assessed missions, 5 First Shift practice checkpoints and the connected training experience. |
| Practice and competition | Left learner photograph, eight linked level badges in two rows, gold connectors, pale background and right competition panel. On phones the learner photograph, levels and competition stack. The existing competition is optional. |
| CV | Left laptop and right benefits and export formats. The HTML sample is English/LTR, single column and clearly marked as a sample. The photo, ATS percentage and decorative scores in the reference were replaced with the current CV format and accurate product claims. |
| Employer portal | Left colleagues and laptop; real candidate-preview markup with fictional names and existing illustrative portraits. Right-side copy describes search, filters, eligible evidence, shortlist and private contact without rankings or interview scheduling. |
| Additional features and closing CTA | Five pale cards, including a distinct First Shift card, and a navy footer with a centered gold training CTA. Footer links use existing destinations, including competition privacy. This change adds no legal-policy route. |

The artwork is a recreation of the reference rather than a raster copy, so positions and lighting differ slightly. Mobile uses a dedicated CSS composition with the copy above the full-width scene so both people and the city remain visible. The desktop-only floating status panels and city labels are omitted at narrow widths. The English layout adjusts headline size for longer text. The footer uses the approved design structure without an unsupported claim about the number of students or general free access.

## Assets and generation prompts

Generated with the built-in ImageGen tool from the supplied reference. The selected assets were converted to WebP with Sharp and total about 428 KiB. Additional feature motifs reuse trusted local UI icons, and portrait images reuse existing local assets.

- [Hero](../public/landing/final-v2/hero.webp), 1920 × 819. Prompt specified a cinematic night office and skyline, curly-haired Egyptian laptop learner on the left, headphone/tablet learner in a beige blazer on the right, dark headline space at center and five miniature buildings joined by a golden road. Omit all lettering and UI.
- [Learning](../public/landing/final-v2/learn.webp), 1000 × 667. Prompt requested a curly-haired learner in headphones at a laptop, lit by a modern office with a cool pale blue edge. Omit text and interface.
- [CV workspace](../public/landing/final-v2/cv.webp), 1000 × 667. Prompt requested an open laptop with a blank white screen, coffee mug, greenery and bright blue office windows for HTML overlay.
- [Employer workspace](../public/landing/final-v2/employer.webp), 1000 × 667. Prompt requested two colleagues in a bright modern office looking at a laptop with a blank navy screen for the fictional portal overlay.

## Functional links and code

`components/platform/marketing-landing.tsx` selects the new guest layout. `components/platform/final-landing.tsx` provides the sections. `components/platform/platform-nav.tsx` updates the marketing variant of shared navigation. `app/landing-final-v2.css` scopes the new styling. `app/[locale]/page.tsx` supplies localized canonical links and Open Graph metadata. Image assets are stored in `public/landing/final-v2/`.

Sign-up links reuse AuthCTA and safe next destinations. The navigation uses the existing login, Excel Lab, competition and Career Profile, and the level tiles use the real Foundations, Student Unit, statements and First Shift routes. The existing CV page handles PDF/DOCX export intents and offers a plain-text download. The company action leads through account creation to the existing company setup. Academy, pricing and competition privacy stay discoverable in the footer. Signed-in users still follow the existing account and journey entry flow.

## Evidence and tests

| Evidence | Result |
| --- | --- |
| `npm run check` | ESLint, TypeScript, **737 tests across 88 files** and optimized Next.js build passed. |
| `node --import tsx scripts/unified-journey-v11-browser-qa.mjs` | **216 checks passed** with zero uncaught browser errors and zero production database writes. |
| Landing verification | Arabic and English at 320, 390, 430, 768, 1024, 1280, 1440 and 1920 px. Both mobile menus, navigation anchors, language switches, signup destinations, decoded artwork, Open Graph image, and links were checked. |
| Journey regression | Includes isolated signup, account switching, Level 6 grading and evidence, First Shift, Excel, competition and legacy links. |
| Visual review | Desktop and mobile were compared to the supplied design; a second review corrected type and alignment, and stabilized hero artwork stacking and capture. |

Full-page browser captures: [Arabic desktop](landing-final-v2-screenshots/landing-final-ar-1440.webp) · [Arabic mobile](landing-final-v2-screenshots/landing-final-ar-390.webp) · [English desktop](landing-final-v2-screenshots/landing-final-en-1440.webp) · [English mobile](landing-final-v2-screenshots/landing-final-en-390.webp).

## Preview access and costs

GitHub and Vercel use the existing repo and project. Browser tests ran against isolated local PostgreSQL. Hosted route checks are unauthenticated and Vercel protection blocks access to page HTML without authorized sign-in. Any hosted authenticated review should use the intended Preview environment. The draft is for Preview review. No new service, purchase, production deployment or protection change was made.
