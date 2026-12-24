import type { Attempt, GameState } from "@/lib/campaign/model";
import {
  firstDayDocuments,
  type FirstDayDocumentId,
} from "@/lib/campaign/first-day";
import { roleCatalog, skillIds } from "./catalog";
import { isFoundationCompletion } from "./foundation-practice";
import type {
  RoleId,
  RoleReadiness,
  SkillEvidence,
  SkillId,
  SkillResult,
} from "./model";
import { caseworkState } from "@/lib/cases/engine";
import { projectCasePerformance } from "@/lib/cases/performance";
const mapping: Record<
  FirstDayDocumentId,
  { skills: SkillId[]; roles: RoleId[] }
> = {
  "supplier-invoice": {
    skills: [
      "document-analysis",
      "account-classification",
      "debit-credit",
      "journal-entries",
      "accounts-payable",
      "supplier-documents",
    ],
    roles: ["junior-accountant", "general-accountant", "ap-accountant"],
  },
  "customer-receipt": {
    skills: [
      "document-analysis",
      "debit-credit",
      "journal-entries",
      "accounts-receivable",
      "cash-treasury",
    ],
    roles: [
      "junior-accountant",
      "general-accountant",
      "ar-accountant",
      "treasury-accountant",
    ],
  },
  "office-expense": {
    skills: [
      "accounting-fundamentals",
      "account-classification",
      "debit-credit",
      "journal-entries",
      "expense-recognition",
      "cash-treasury",
    ],
    roles: [
      "junior-accountant",
      "general-accountant",
      "ap-accountant",
      "treasury-accountant",
    ],
  },
};
export function firstShiftSkillEvidence(
  state: GameState,
  localCandidateId: string,
): SkillEvidence[] {
  const work = caseworkState(state),
    projected = firstDayDocuments.flatMap((doc) => {
      const runtime = work.cases[doc.id],
        events = work.events.filter((event) => event.caseId === doc.id);
      if (
        runtime?.status !== "resolved" ||
        !events.some((event) => event.eventType === "case_resolved")
      )
        return [];
      const config = mapping[doc.id],
        performance = projectCasePerformance(state, doc.id),
        resolved = events.find((event) => event.eventType === "case_resolved")!,
        inspected = [
          ...new Set(
            events
              .filter(
                (event) => event.eventType === "supporting_document_inspected",
              )
              .map((event) => String(event.payload.documentId)),
          ),
        ],
        decisions = events
          .filter((event) => event.eventType === "case_action_selected")
          .map((event) => String(event.payload.action)),
        qualifying =
          performance.accuracy >= 90 &&
          performance.firstAttemptCorrect === true &&
          performance.managerAssistance <= 1 &&
          performance.investigation >= 80 &&
          performance.accountingJudgment >= 80,
        calibrationAr = qualifying
          ? "هذه الحالة مؤهلة كدليل قوي، وتحتاج المهارة إلى ثلاث حالات تمهيدية مؤهلة ومختلفة للوصول إلى «مثبتة»."
          : "تظل هذه الحالة دليل ممارسة بسبب تعدد المحاولات أو المساعدة الزائدة أو عدم اكتمال التحقيق قبل القرار.",
        calibrationEn = qualifying
          ? "This is qualifying evidence; the skill needs three distinct qualifying introductory cases to become Demonstrated."
          : "This remains practice evidence because of multiple attempts, significant assistance, or insufficient investigation before the decision.";
      return config.skills.map((skillId) => ({
        version: 1 as const,
        projectionVersion: 2 as const,
        evidenceId: `${runtime.attemptId}:${skillId}:resolution`,
        localCandidateId,
        activityId: `first-day/${doc.id}`,
        activityType: "case" as const,
        chapterId: 1,
        missionId: "first-day",
        skillId,
        roleRelevance: config.roles,
        difficulty: 1 as const,
        score: performance.overall,
        accuracy: performance.accuracy,
        firstAttemptCorrect: performance.firstAttemptCorrect,
        attempts: performance.submissions,
        hintsUsed: performance.managerAssistance,
        independentCompletion:
          performance.firstAttemptCorrect === true &&
          performance.managerAssistance === 0 &&
          performance.investigation === 100,
        criticalErrors: Math.max(0, performance.submissions - 1),
        completedAt: resolved.timestamp,
        source: "mission" as const,
        assessmentIntegrity: "demonstrated" as const,
        titleAr: `${doc.title.ar} — أول وردية`,
        titleEn: `${doc.title.en} — First Shift`,
        caseId: doc.id,
        attemptId: runtime.attemptId,
        scenarioVersion: work.scenarioVersion,
        rubricVersion: work.rubricVersion,
        inspectedEvidence: inspected,
        decisionTrace: decisions,
        performance: {
          accuracy: performance.accuracy,
          independence: performance.independence,
          investigation: performance.investigation,
          riskAwareness: performance.riskAwareness,
          documentation: performance.documentation,
          accountingJudgment: performance.accountingJudgment,
        },
        rationaleAr: `تم اشتقاق الدليل من ${performance.submissions} محاولة، ${inspected.length} مستند مؤيد، و${performance.managerAssistance} طلب مساعدة. ${calibrationAr}`,
        rationaleEn: `Projected from ${performance.submissions} submission(s), ${inspected.length} supporting document(s), and ${performance.managerAssistance} manager assistance request(s). ${calibrationEn}`,
      }));
    });
  if (projected.length) {
    const projectedActivities = new Set(
      projected.map((item) => item.activityId),
    );
    return [
      ...projected,
      ...legacyFirstShiftEvidence(state, localCandidateId).filter(
        (item) => !projectedActivities.has(item.activityId),
      ),
    ];
  }
  return legacyFirstShiftEvidence(state, localCandidateId);
}
function legacyFirstShiftEvidence(
  state: GameState,
  localCandidateId: string,
): SkillEvidence[] {
  return state.evidence
    .filter((a) => a.activityId.startsWith("first-day/"))
    .flatMap((attempt) => {
      const id = attempt.activityId.split("/")[1] as FirstDayDocumentId,
        config = mapping[id],
        doc = firstDayDocuments.find((item) => item.id === id);
      if (!config || !doc) return [];
      return config.skills.map((skillId) =>
        fromAttempt(
          attempt,
          skillId,
          config.roles,
          doc.title.ar,
          doc.title.en,
          localCandidateId,
        ),
      );
    });
}
function fromAttempt(
  a: Attempt,
  skillId: SkillId,
  roles: RoleId[],
  titleAr: string,
  titleEn: string,
  localCandidateId: string,
): SkillEvidence {
  return {
    version: 1,
    projectionVersion: 1,
    evidenceId: `${a.activityId}:${skillId}:${a.completedAt}:${a.attempts}`,
    localCandidateId,
    activityId: a.activityId,
    activityType: "document",
    chapterId: a.chapterId,
    missionId: a.missionId,
    skillId,
    roleRelevance: roles,
    difficulty: Math.min(3, Math.max(1, a.difficulty)) as 1 | 2 | 3,
    score: a.score,
    accuracy: a.accuracy,
    firstAttemptCorrect: a.correct && a.attempts === 1,
    hintsUsed: a.hintsUsed,
    attempts: a.attempts,
    independentCompletion: a.independentCompletion,
    criticalErrors: a.criticalErrors,
    completedAt: a.completedAt,
    source: "mission",
    assessmentIntegrity: a.correct ? "demonstrated" : "practice",
    titleAr: `${titleAr} — أول وردية`,
    titleEn: `${titleEn} — First Shift`,
    caseId: a.activityId.split("/")[1] ?? null,
    attemptId: null,
    scenarioVersion: null,
    rubricVersion: null,
  };
}
export function calculateSkill(
  skillId: SkillId,
  all: SkillEvidence[],
): SkillResult {
  const records = all.filter((e) => e.skillId === skillId),
    assessed = records.filter((e) => !isFoundationCompletion(e)),
    activities = new Set(records.map((e) => e.activityId)),
    assessedActivities = new Set(assessed.map((e) => e.activityId)),
    qualifies = (e: SkillEvidence) =>
      e.missionId === "student-unit1"
        ? e.accuracy === 100 &&
          e.criticalErrors === 0 &&
          e.attempts === 1 &&
          e.independentCompletion
        : e.projectionVersion !== 2
          ? e.accuracy >= 70 && e.criticalErrors === 0
          : e.accuracy >= 90 &&
            e.criticalErrors === 0 &&
            e.attempts === 1 &&
            e.hintsUsed <= 1 &&
            (e.performance?.investigation ?? 0) >= 80 &&
            (e.performance?.accountingJudgment ?? 0) >= 80,
    successful = new Set(assessed.filter(qualifies).map((e) => e.activityId)),
    verified = records.some(
      (e) =>
        e.source === "verified_assessment" &&
        (e.assessmentIntegrity === "verified_local_beta" ||
          e.assessmentIntegrity === "verified_server"),
    );
  if (!records.length)
    return {
      skillId,
      status: "unassessed",
      score: null,
      confidence: "insufficient",
      evidenceCount: 0,
      uniqueActivities: 0,
      successfulActivities: 0,
    };
  let total = 0,
    weight = 0;
  for (const e of assessed) {
    const w = 1 + (e.difficulty - 1) * 0.25;
    const value =
      e.accuracy * 0.55 +
      e.score * 0.2 +
      (e.independentCompletion ? 10 : 0) +
      (e.firstAttemptCorrect ? 10 : 0) +
      e.difficulty * 2.5 -
      e.criticalErrors * 12 -
      e.hintsUsed * 3;
    total += Math.max(0, Math.min(100, value)) * w;
    weight += w;
  }
  const score =
    assessedActivities.size < 2
      ? null
      : Math.round(
          Math.min(
            100,
            total / weight + Math.min(6, (assessedActivities.size - 1) * 2),
          ),
        );
  const introductoryPhaseBOnly = assessed.every(
      (e) =>
        (e.projectionVersion === 2 || e.missionId === "student-unit1") &&
        e.difficulty === 1,
    ),
    requiredSuccessfulActivities = introductoryPhaseBOnly ? 3 : 2,
    status = verified
      ? "verified"
      : successful.size >= requiredSuccessfulActivities && (score ?? 0) >= 70
        ? "demonstrated"
        : "practiced";
  const confidence =
    assessedActivities.size < 2
      ? "insufficient"
      : assessedActivities.size < 4
        ? "developing"
        : assessedActivities.size < 7
          ? "strong"
          : "extensive";
  return {
    skillId,
    status,
    score,
    confidence,
    evidenceCount: records.length,
    uniqueActivities: activities.size,
    successfulActivities: successful.size,
  };
}
export const calculatePassport = (all: SkillEvidence[]) =>
  skillIds.map((id) => calculateSkill(id, all));
export function calculateRoleReadiness(
  roleId: RoleId,
  passport: SkillResult[],
): RoleReadiness {
  const role = roleCatalog[roleId],
    items = Object.entries(role.skills) as [SkillId, number][],
    available = items.filter(
      ([id]) => passport.find((s) => s.skillId === id)?.score !== null,
    ),
    coverage = available.reduce((n, [, w]) => n + w, 0),
    evaluatedSkills = available.length;
  if (evaluatedSkills < 3 || coverage < 0.4)
    return {
      roleId,
      score: null,
      coverage: Math.round(coverage * 100),
      status: "not_enough_evidence",
      evaluatedSkills,
    };
  const raw =
      available.reduce(
        (n, [id, w]) =>
          n + (passport.find((s) => s.skillId === id)!.score ?? 0) * w,
        0,
      ) / coverage,
    score = Math.round(raw * Math.min(1, 0.65 + coverage * 0.35));
  return {
    roleId,
    score,
    coverage: Math.round(coverage * 100),
    status: score >= 70 ? "ready" : "developing",
    evaluatedSkills,
  };
}
export function accountingDna(
  passport: SkillResult[],
  evidence: SkillEvidence[],
) {
  const demonstrated = passport
    .filter((s) => s.status === "demonstrated" || s.status === "verified")
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  if (
    new Set(evidence.filter((e) => e.accuracy >= 70).map((e) => e.activityId))
      .size < 3 ||
    demonstrated.length < 3
  )
    return null;
  const ids = new Set(demonstrated.slice(0, 5).map((s) => s.skillId));
  const archetype =
    ids.has("journal-entries") && ids.has("document-analysis")
      ? "transaction-specialist"
      : ids.has("error-detection")
        ? "error-investigator"
        : ids.has("bank-reconciliation")
          ? "reconciliation-specialist"
          : ids.has("month-end-closing")
            ? "closing-specialist"
            : "accounting-generalist";
  return {
    archetype,
    strengths: demonstrated.slice(0, 3).map((s) => s.skillId),
    improvements: passport
      .filter((s) => s.status === "unassessed")
      .slice(0, 3)
      .map((s) => s.skillId),
  };
}
