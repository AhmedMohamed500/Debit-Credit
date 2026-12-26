import { bootcampMissions } from "@/lib/bootcamp/catalog";
import type { BootcampMissionId } from "@/lib/bootcamp/model";
import { roleCatalog, roleIds } from "./catalog";
import type { SkillEvidence, SkillId } from "./model";

// Each mapping is deliberately narrow: introductory exercise completion is
// practice, not proof of job readiness, independence or standards certification.
export const foundationSkills: Record<BootcampMissionId, readonly SkillId[]> = {
  "business-world": ["accounting-fundamentals"],
  "transaction-radar": ["accounting-fundamentals"],
  "document-dock": ["document-analysis"],
  "equation-builder": ["accounting-fundamentals"],
  "account-city": ["account-classification"],
  "income-expenses": ["account-classification"],
  "contra-account": ["account-classification"],
  "movement-lab": ["accounting-fundamentals"],
  "debit-credit": ["debit-credit"],
  "double-entry": ["debit-credit"],
  "first-journal": ["journal-entries", "debit-credit"],
  "accounting-cycle": ["accounting-fundamentals"],
  "mizan-boss": ["document-analysis", "account-classification", "debit-credit", "journal-entries"],
};

export type FoundationOutcome = { outcomeKey: string; domain: string; data: unknown; createdAt: Date };
// Only server-created AcceptedOutcome rows are passed here. No local completion cache,
// XP, fabricated attempt metrics, or guessed historical completion times.
export function foundationPracticeEvidence(owner: string, outcomes: readonly FoundationOutcome[]): SkillEvidence[] {
  const result = new Map<string, SkillEvidence>();
  for (const row of outcomes) {
    if (row.domain !== "foundations" || !row.data || typeof row.data !== "object") continue;
    const data = row.data as { practiceOnly?: unknown; missionId?: unknown };
    const mission = bootcampMissions.find((item) => item.id === data.missionId);
    if (!mission || data.practiceOnly !== true || row.outcomeKey !== `foundations-v2/${mission.id}`) continue;
    if (!(row.createdAt instanceof Date) || !Number.isFinite(row.createdAt.valueOf())) continue;
    for (const skillId of foundationSkills[mission.id]) {
      const activityId = `foundations-v2/${mission.id}`;
      const evidenceId = `${activityId}/${skillId}`;
      result.set(evidenceId, {
        version: 1, projectionVersion: 2, evidenceId, localCandidateId: owner,
        activityId, activityType: "mission", chapterId: 0, missionId: "foundations-v2",
        skillId, roleRelevance: roleIds.filter((role) => (roleCatalog[role].skills[skillId] ?? 0) > 0),
        difficulty: 1, score: 0, accuracy: 0, firstAttemptCorrect: null,
        attempts: 0, hintsUsed: 0, independentCompletion: false, criticalErrors: 0,
        completedAt: row.createdAt.toISOString(), source: "mission", assessmentIntegrity: "practice",
        titleAr: mission.title.ar, titleEn: mission.title.en, caseId: activityId,
        rationaleAr: "إتمام تمرين تأسيسي مقبول بالخادم؛ لا تتوافر درجة مستقلة أو نتيجة محاولة أولى. تدريب فقط.",
        rationaleEn: "Server-accepted introductory exercise completion; independent score and first attempt are unavailable. Practice only.",
      });
    }
  }
  return [...result.values()];
}
export const isFoundationCompletion = (item: SkillEvidence) =>
  item.missionId === "foundations-v2" && item.assessmentIntegrity === "practice";
