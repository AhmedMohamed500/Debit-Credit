# Product architecture audit

Baseline `85de53243791e2e544146bdb58fc5b55c15833f0`. GitHub showed one open chain ending at draft #58. The consolidation branch is based directly on that head. The audit covered the Arabic and English App Router page templates, nested workspace layouts, navigation variants, entry and exit actions, route aliases, code ownership, storage and assessment boundaries.

[Route inventory](ROUTE-CONSOLIDATION-MATRIX.md) · [Changes and compatibility](DUPLICATE-REMOVAL-REPORT.md) · [Workflow tests](PRODUCT-SIMPLICITY-QA.md)

| Area | Baseline finding | Resolution |
| --- | --- | --- |
| Landing | Hero CTA inserted the map between the learner and the first task | Existing hero opens `business-world` in guest practice. The secondary action opens the map. Signed-in landing resolves to the dashboard after existing account setup. |
| Navigation | Dashboard, city, foundations, profile, First Shift and Excel had competing primary headers | Shared student destinations. Local worksheet controls, breadcrumb links and profile tabs remain within their workspaces. Marketing and employer navigation serve their separate audiences. |
| Dashboard | Career diagnostic appeared as a second recommended mission | The dashboard presents the authoritative next mission and keeps the simulated company tools as shortcuts. |
| Journey | Guest progress read an older foundations store and listed unrelated activities under the map | The view reads both historic local foundations datasets for completed mission IDs. Optional activity discovery lives in Practice Labs. Signed-in progress comes from the existing server-backed journey. |
| Accounting references | Account City served the same component from two public URLs | One canonical city, with old URLs carrying supported account and return parameters. Student desk references open separately to retain form state. |
| Career | Skills, CV, company ladder and assessments had parallel navigation | Primary link goes to Career Profile. Specialist views retain their own sources and lifecycle. |
| Competition | Guest practice and official competition had different layouts; several aliases gave a general destination | One section with internal views, one official rank source and a separate Excel learning ranking. |
| Accounting CSS | Legacy workspace selectors coexist with the approved design | New rules are scoped to the approved shell or the components they serve. Accounting workpapers and artwork remain in their existing components. |

The approved nine-panel composite sets the product design. The competition reference informs the dark field, restrained gold, medals and ranked rows. Production-safe accounting values and player rows come from their respective repositories. Existing campaign, First Shift, bank and booked financial tools represent distinct simulated cases. Their ledgers and progress stores are independent.
