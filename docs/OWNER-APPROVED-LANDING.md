# Owner-approved marketing landing recovery

[Public Arabic landing](https://debit-credit-accounting-reality.vercel.app/landing/ar/) · [Public English landing](https://debit-credit-accounting-reality.vercel.app/landing/en/) · [PR #60](https://github.com/AhmedMohamed500/Debit-Credit/pull/60)

The recovery replaces the three overlapping hero crops with one continuous studio scene, removes character clipping polygons and topic stretching, restores a single golden path at desktop, balances the comparison cards and sets lighter Arabic weights. The laptop and CV illustration uses transparent device art, with nine separate metallic icons. The seven topics, five illustrative ranking rows, audience and feature links remain live HTML. VAT remains under review.

## Artwork inventory and provenance

The supplied owner composite is 1199 × 1312. The baseline inventory below was measured in `7ad2a85`. No exact layered or higher-resolution master for these characters and scenes was located in the attached files or existing landing assets. The new built-in ImageGen edits derive from that same composite. They preserve the placement, palette, scene and object motifs, with differences in facial detail, poses, device contents and lighting. The hero uses one finished raster including competitors and trophy, and the devices share one transparent illustration. Individually layered masters remain unavailable. Visual approval is pending.

| Baseline asset families | Native size and transparency | Defect and correction |
| --- | --- | --- |
| Student, accountant, trophy | 273×204, 236×204, 243×121. All opaque. | Three rectangles displayed up to about 275×245, with embedded edges. Replaced by a 2172×724 clean studio scene, displayed in the central stage at its available width. |
| Seven building crops | Left to right: 134×76, 145×75, 132×75, 139×75, 124×74, 126×74, 132×74. All opaque. | Fixed aspect ratio and fill warped the buildings. Desktop displays one 2172×396 city strip with the continuous path. Smaller layouts display native-proportion crops of that clean strip, using contain. |
| Comparison art | 243×120 and 185×137. Opaque. | Card graphics were embedded and panel alignment differed. Recovery uses clean transparent subjects at 360px asset height, displayed at 108–164px. |
| Four audience portraits | Employer 112×126, professional 108×125, graduate 116×126, student 110×126. All opaque. | Neighbouring UI strokes and cropped text. Clean transparent portraits at 360px asset height, displayed up to 139px tall. |
| Laptop and phone | 513×345, opaque. | Embedded UI mockup, hard rectangular edges. Transparent device composition derived from a 1448×1086 edit, exported 1050px wide, contained within the left features column. |
| Ranking avatars and feature icons | Five 44×44 opaque avatar crops. The baseline icons were vectors. | Ranking remains illustrative at 19×19. Nine metallic feature icons from a 1254×1254 transparent sheet render at 23–48px. |

Saved art lives in [public/landing/owner-approved](../public/landing/owner-approved). The five edit prompts asked the built-in tool for a single gaming studio with the same two competitors, trophy and flags, seven buildings on one golden path, six transparent portraits, clean transparent laptop and mobile CV illustration, and a transparent sheet of nine gold icons. The prompts requested removal of the source UI labels and preservation of the reference's composition and styling.

## Verification and release

The public landing uses the existing demo project and starts the unchanged public Accounting Reality exercise. The integrated landing retains the first Foundations mission and existing signed-in routing. Public root redirects remain on the official site. The protected application uses PR #60 Preview. No new paid service, project or asset license was introduced.

[Viewport and zoom-equivalent captures](owner-approved-landing-evidence) · [Section comparisons](owner-approved-landing-evidence/comparisons) · [Browser checks](../scripts/owner-landing-browser-qa.mjs) · [Accounting Reality regression](../scripts/accounting-reality-browser-qa.mjs)

Section comparisons read left to right as the untouched owner attachment, the rejected browser capture, and the recovery browser capture. [Header](owner-approved-landing-evidence/comparisons/header.webp) · [Hero](owner-approved-landing-evidence/comparisons/hero.webp) · [City](owner-approved-landing-evidence/comparisons/city.webp) · [Comparison](owner-approved-landing-evidence/comparisons/comparison.webp) · [Audience](owner-approved-landing-evidence/comparisons/audience.webp) · [Features and CV](owner-approved-landing-evidence/comparisons/features.webp) · [Final CTA](owner-approved-landing-evidence/comparisons/cta.webp)

The Arabic and English public pages reported application revision [`5ff2a0c`](https://github.com/AhmedMohamed500/Debit-Credit/commit/5ff2a0c5e858037591c9c5f8b3794c54021d1af5) and passed 16 Chromium viewport checks plus six desktop zoom-equivalent checks. These checks use the CSS viewport and device scale corresponding to 80%, 100% and 125%. The public Accounting Reality regression completed all five events in both modes. The full automated suite passed 792 tests across 96 files. TypeScript, ESLint and the protected Vercel build passed. [Public Vercel deployment](https://vercel.com/ahmed-mohameds-projects-c51bc2cc/debit-credit-accounting-reality/8Q3sWX865csMPXqgsCttBqJjNSvr) · [Protected application Preview](https://debit-credit-42sv4b7a5-ahmed-mohameds-projects-c51bc2cc.vercel.app/ar)
