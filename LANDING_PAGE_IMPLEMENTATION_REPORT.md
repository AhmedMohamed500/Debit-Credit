# Debit & Credit by Money Coder — Landing Page Implementation Report

## V2 — platform value and visual correction

Release status remains **NO-GO for Production until owner approval**. The previous visual revision was `7ebf6bbb29bd62ab46ad91618a2efb896fcfefaa`. V2 continues on `codex/approved-landing-implementation` in [draft PR #61](https://github.com/AhmedMohamed500/Debit-Credit/pull/61). [Protected branch Preview](https://debit-credit-git-codex-07fd42-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar)

Implementation commit [f3bd22595ee6912b439399fc64f85c27cb8e5ce5](https://github.com/AhmedMohamed500/Debit-Credit/commit/f3bd22595ee6912b439399fc64f85c27cb8e5ce5). The separate browser regression completed all five Accounting Reality events in guided Arabic and independent English sessions.

### What changed

- Kept the existing Money Coder and Debit & Credit identity, illustrated arena, 1-vs-1 demonstration, accounting city, and navy, blue and gold palette. The headline introduces the journey from an entry to a financial decision. Problems and responses are presented as three paired editorial rows.
- Added a practical walkthrough and an arena section. The **EGP 5,000** credit purchase is a separate educational example using perpetual inventory and excluding VAT. Inventory is debited and Accounts Payable is credited. The Accounting Reality screenshot comes from the existing **EGP 15,000** exercise. The arena screenshot shows the existing supplier invoice feedback in a guest session. Neither is a new exercise or a new source of professional evidence.
- Replaced the identical feature tiles with six product showcases. The Arabic and English product screenshots show the actual Academy, Accounting Reality, individual Arena, Excel Foundations and fictional employer demo. The career showcase illustrates the English ATS CV and links to the builder. Added a four-audience section, learning resource comparison, eight FAQs, current CTAs and footer.
- Added the named Accounting City practice routes. Supplier invoice review is available. The walkthrough also links to payment practice. The Month End workspace is marked locked and VAT is under review. The professional roadmap separates available fundamentals, workpapers, reconciliation and statements from the CFO learning track and expanded close and analysis topics.
- Expanded the standalone CV area with Portfolio and clearly labeled sample training evidence. The plain-English CV has no photo or charts. The phone shows sample skill progress, projects and achievements, with PDF, DOCX and TXT listed. Employer previews use fictional data and simulated contact within the demo. The existing real portal applies sharing and consent rules.
- No change to assessment engines, curricula, authentication, guest access, saved data or database schemas. No subscriptions, external libraries or paid services were added. Additional cost for this change was $0.

### Asset audit

| Asset | Source and resolution |
| --- | --- |
| Money Coder and Debit & Credit wordmarks | Repository and Git history contain the app icon, but no matching high-resolution or vector originals for these two wordmarks. Kept the lossless transparent header extracts (190×36 and 149×35). The hero uses the larger original-reference extract (211×41). Display sizes avoid substantial enlargement. On high-DPI screens the source still limits edge sharpness. |
| Arena, Accounting City, devices and employers | Re-encoded the prior full-resolution artwork, rather than transcoding compressed WebP. The large widths are 2172, 2172, 1683 and 1600 px. Browser-selectable reduced variants are supplied. Characters and scene compositions use the existing masters. |
| Shield, avatars, skyline | Shield re-encoded from the existing transparent master with 255 and 510 px variants. Existing 160 px portraits and the 1600 px footer skyline remain in use at appropriate display sizes. |
| Product screen previews | Captured in two languages on a local Chromium guest session at 2×, then encoded to 760 and 1520 px WebP. No customer data appears. |

The three screenshots mentioned in the V2 request were absent from its attachment. This review used the prior owner-approved image, the committed comparison evidence, and fresh Chromium captures. Exact high-DPI brand sharpness still requires the original logo source files.

### Verification and evidence

ESLint, TypeScript, the production build and all 792 automated tests succeeded. Chromium checked Arabic and English at 360, 390, 768, 1280, 1440 and 1920 px at device scales 1 and 2, with browser zoom at 100%. Checks cover image decoding, overflow, FAQ and menu keyboard controls, language switching and HTTP responses for landing destinations. The two guest product screenshot states were captured by submitting the existing sample transaction or challenge; they used local browser storage and the isolated loopback environment.

- [Desktop full page](docs/landing-value-v2/landing-ar-1440.webp) · [Tablet full page](docs/landing-value-v2/landing-ar-768.webp) · [Mobile full page](docs/landing-value-v2/landing-ar-390.webp)
- [Section and HiDPI detail captures](docs/landing-value-v2)

## Prior visual revisions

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
