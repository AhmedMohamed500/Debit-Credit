# Accounting Career Simulation V2 audit and gap analysis

Baseline: `610dbdde7737ea2c98de955e43082d8c077bb872` on `codex/unified-accounting-journey-v1`. Phase 1 is stacked on that branch. On 8 December 2026, PRs [#49](https://github.com/AhmedMohamed500/Debit-Credit/pull/49), [#50](https://github.com/AhmedMohamed500/Debit-Credit/pull/50), [#51](https://github.com/AhmedMohamed500/Debit-Credit/pull/51), and [#52](https://github.com/AhmedMohamed500/Debit-Credit/pull/52) were open and reported clean. #51 and #52 were drafts. Their bases are main → security upgrade → product cleanup → redundant UX cleanup → Unified Journey V1.1.

Reviewed current route, journey, grading, persistence, evidence, authentication, competition and navigation source alongside the master handoff, V1.1 and beta reports, complete curriculum, Foundations, First Shift, evidence, Excel, Corporate Bridge, Month-End, standards and certification documentation. Historical completion and deployment claims apply to their original branches.

| Area | Baseline finding | Phase 1 action |
| --- | --- | --- |
| Student journey | One eight-level map with exact accepted mission IDs. Level 6 has no assessed missions. Earlier and later saved IDs can coexist. | Implement Level 6 in the same map and preserve all previously accepted IDs. |
| Accounting tools | The existing financial-statements route projects a partial company snapshot from accepted game entries. It lacks an adjusted-balance case, answer checking and authoritative completion. | Keep the snapshot and route. Put assessed practice under Bootcamp, accessed from the existing Level 6 card. |
| Foundations and Student Unit | 13 Foundations missions and 11 Unit steps have server-backed validation. Their existing save domains and IDs are dependencies. | Preserve engines and data. Require accepted work through Trial Balance before Level 6 grading. |
| First Shift | Five local campaign checkpoints. Workbench and reporting snapshot consume the local accepted game state. | Preserve local practice and its separate counter. |
| Excel | Five stages with an independent workbook and save domain. Historical reports describing it as mandatory are superseded by PR #52. | Preserve its scope, records and keyboard/formula behavior. |
| Account City and Academy | Localized references and practice exist. Some overlapping references and old bookmarks are preserved for compatibility. | Leave reference roles and bookmarks in place. Use explicit links instead of a second journey or new reference games. |
| Competition | PostgreSQL-backed matches and official leaderboards coexist with separate local practice. | Keep participation outside required progress. Document more formats and accuracy-first scoring. |
| Career and employer | Skill Passport, simulated-work CV projections and consent-based discovery exist. Career diagnostics and readiness are distinct from rank or hiring proof. | Add one practice record after the Level 6 case. Specify competency gates without activating ranks. |
| Authentication and data | Better Auth, private profile setup, server ownership checks, CloudProgress and append-only attempts. Auth and progress are account-bound. | Reuse the existing dispatcher, guards, transaction, command ID and revision patterns. No schema change. |
| Company simulation | Existing Student Unit, First Shift, Excel and bank exercises have distinct datasets and each has its own context. Corporate Bridge and Close have partial engines or contracts. | Design shared future period state and reviewable case lineage. Keep the Level 6 supplied trial balance self-contained. |
| Readability and responsiveness | V1.1 already has Arabic RTL, English LTR and a tested journey. Its beta copy and progress labels hard-code the Level 6 gap. | Update affected copy. Test the training and journey in both languages through 320–1920 px. |

## Risks and open gaps

- **Accounting accuracy:** A balanced trial balance can contain classification errors. The reporting case checks exact lines, carries period profit to equity once and nets accumulated depreciation against equipment. It specifies whole EGP, fictional balances and no other movements in equity. Advanced reporting and standards require a separate content review.
- **Compatibility:** Existing users may already have Levels 7 and 8 saved. The new level becomes their next task while accepted earlier work remains visible. New completion is computed from the same eight-level model.
- **Practice assurance:** Client-side training material is inspectable and provides hints. Server grading and ownership establish accepted training. Rank, verification and independent assessment would require additional evidence controls.
- **Preview operations:** Git integration builds protected previews. Build success cannot establish which database the Vercel environment uses or certify a real external tester journey. Keep browser writes in isolated PostgreSQL and review Preview DB separation before inviting users.
- **Existing scope limits:** Email-provider delivery, external tester access, a complete corporate close, broadly connected case data, reviewed IFRS and formal exam preparation remain open. No unrelated production blocker is inferred from these gaps.

See [Level 6 implementation](FINANCIAL-STATEMENTS-LEVEL6-IMPLEMENTATION.md), [future roadmap](ACCOUNTING-CAREER-SIMULATION-V2-ROADMAP.md), and [Phase 1 QA](V2-PHASE1-QA-REPORT.md).
