# Debit & Credit by Money Coder — Landing Page Implementation Report

## Current review — visual correction after owner rejection

**NO-GO for Production. The owner rejected PR #61 at `be1c656`.** This revision keeps the same branch, section order and destinations. It is a correction for another visual review.

- Header and arena. The existing, proportionally scaled wordmarks have more room. The scene uses the same learners and laptops, with adjusted framing, shorter spacing above VS, rounded portrait rims, beveled player cards and brighter progress fills. Mobile uses a separately positioned scene, shield and compact paired cards.
- Accounting City. The existing 3D art now runs to the page edge, with stronger light and labels aligned to the building roofs. On mobile, the art keeps its full width, and a compact district key preserves access to all five working routes and the VAT review state.
- Career and features. The four career stages have drawn connections, larger icons and layered pedestals. The 12 features reuse the existing metallic artwork. The mobile layout presents the same links as an icon list with dividers.
- Professional profile and employers. The CV section has a new device scene with a larger phone. Both displays use HTML. The laptop shows a plain sample ATS CV. The phone shows sample skills, progress, projects, achievements and PDF/DOCX/TXT options. The employer scene uses the existing image with tighter framing around both people and the laptop.

The [device scene](public/landing/approved-implementation/devices-review.webp) was prepared with built-in ImageGen from the owner reference. The prompt asked for the brushed-metal laptop, larger front-facing phone, trophy, blue office and blank screens for live HTML. No learner or employer scenes were regenerated in this correction. The flattened source limits exact reproduction of logo edges, facial detail, laptop angles and building geometry. The larger mobile phone still shows the CV layout at illustration scale. The device opens the existing full-sized CV tool.

[Corrected desktop](docs/approved-landing-correction/landing-ar-1440.webp) · [Corrected tablet](docs/approved-landing-correction/landing-ar-768.webp) · [Corrected mobile](docs/approved-landing-correction/landing-ar-390.webp) · [All corrected captures and individual sections](docs/approved-landing-correction)

[Desktop comparison](docs/approved-landing-correction/reference-comparison-1440.webp) · [Tablet comparison](docs/approved-landing-correction/reference-comparison-768.webp) · [Mobile comparison](docs/approved-landing-correction/reference-comparison-390.webp). The owner reference is on the left, and the corrected Chromium capture is on the right.

The isolated branch still serves the [protected Vercel Preview](https://debit-credit-git-codex-07fd42-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar) through [draft PR #61](https://github.com/AhmedMohamed500/Debit-Credit/pull/61). Vercel account access is required. Public deployment and application behavior are outside the change. Release status remains NO-GO until explicit owner approval.

ESLint, TypeScript, the production build and all 792 automated tests passed. Locally served Chromium checked both languages at 1920, 1440, 1280, 768, 390 and 360 px, including navigation, image decoding, available district links, layout overflow and the sample phone contents.

## Previous implementation and evidence

The guest landing is implemented in Arabic and English on `codex/approved-landing-implementation`. The branch is based on PR #60 at `645729fa3aac3059d83a47b26fbcf6403fd815b6`. Its review is isolated from the public deployment.

## Implementation

The page follows the supplied 1024×1536 composition. It contains the dual-brand header, two-learner arena, seven shortcuts, six Accounting City districts, four career stages, platform capabilities, independent CV and employer showcases, and the closing CTA. The audience line sits within the feature section. The ten capability tiles pictured in the reference keep their order, and two requested capabilities sit beneath them.

- `components/platform/marketing-landing.tsx` — bilingual landing, device sample and reusable player cards. The VS challenge, learner levels and percentages are visibly illustrative. The Competition link points to the existing competition experience.
- `app/owner-landing.css` — reference-based visual styling, responsive navigation and layouts, keyboard focus and reduced-motion support.
- `app/[locale]/page.tsx` — updated the Open Graph image for the page. Existing guest and signed-in routing stays in place.
- `scripts/build-accounting-reality-public.mjs` — copies the new artwork into the existing static export. The public demo export was exercised locally.
- `tests/platform-ui.test.tsx` and `scripts/approved-landing-review.mjs` — component regression and Chromium checks.

## Artwork and comparison

The wordmarks are extracted from the owner's submitted reference. Their source resolution limits sharpness when enlarged. The scene artwork was recreated from the reference using the built-in ImageGen tool, then encoded as WebP. The player portraits are crops from the restored arena. The ATS preview, phone UI, progress bars and all controls are live HTML.

The six ImageGen prompts restored the two learners and empty center of the arena, the circular waterfront city, the two employer reviewers in their office, the clear-background VS shield, the empty front-facing laptop and phone, and the gold-edged skyline. Generated files are used in [the landing asset directory](public/landing/approved-implementation).

The single reference supplied has no editable layers. Visual differences remain in expressions and exact character likeness, laptop angles, office positioning, background lighting, and building geometry. The laptop shows an English text CV and the phone shows labeled sample progress, avoiding the reference's unverified ATS or employability scores. Desktop controls preserve the composition. On mobile, device artwork stays above the CV copy and district controls move below the map for readable touch targets.

## Evidence

[Full desktop](docs/approved-landing-review/landing-ar-1440.webp) · [Full tablet](docs/approved-landing-review/landing-ar-768.webp) · [Full mobile](docs/approved-landing-review/landing-ar-390.webp) · [All viewport and section captures](docs/approved-landing-review)

[Compare desktop](docs/approved-landing-review/reference-comparison-1440.webp) · [Compare tablet](docs/approved-landing-review/reference-comparison-768.webp) · [Compare mobile](docs/approved-landing-review/reference-comparison-390.webp). Original reference on the left, Chromium capture on the right.

Chrome loaded Arabic and English at 1920, 1440, 1280, 768, 390 and 360 px, checked image decoding, navigation anchors, responsive overflow, locale switching, keyboard activation of the mobile menu and HTTP responses for linked routes. Local browser QA ran on the production-mode build with an isolated loopback configuration. ESLint, TypeScript, the production build and 792 automated tests passed.

## Availability and delivery

VAT is visibly under review. Excel Lab is the professional tool advertised. The landing makes no availability claims for Power BI, VBA, Odoo, job publication, live one-on-one matches, accredited certificates or guaranteed employment. Employers reach the existing preview and discovery flows, which apply candidate sharing and consent controls.

The change is limited to public landing presentation and its checks. The production deployment, accounting engines, authentication routes, data schemas, training content and saved progress are preserved. No paid dependency, service upgrade or additional deployment plan was introduced. Incremental spend authorized and incurred for this implementation was $0.

Visual acceptance is pending owner review of the isolated Preview.

## Review links

- Implementation commit [`4f336f24c07a8c63e7e31d36e0ad4a3aab1806bf`](https://github.com/AhmedMohamed500/Debit-Credit/commit/4f336f24c07a8c63e7e31d36e0ad4a3aab1806bf)
- [Draft PR #61](https://github.com/AhmedMohamed500/Debit-Credit/pull/61)
- [Protected Arabic Vercel Preview](https://debit-credit-git-codex-07fd42-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar) · [English Preview](https://debit-credit-git-codex-07fd42-ahmed-mohameds-projects-c51bc2cc.vercel.app/en). Access requires an authorized Vercel account.
