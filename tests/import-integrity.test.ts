import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/db/client", () => ({
  db: vi.fn(),
  serial: vi.fn(),
  json: (value: unknown) => value,
}));
import { bootcampMissions } from "@/lib/bootcamp/catalog";
import { calculateSkill } from "@/lib/career/evidence";
import type { SkillEvidence } from "@/lib/career/model";
import { importedEvidence } from "@/lib/server/migration/rules";
import { missionServerGraded } from "@/lib/server/progress/foundations";

const forged = [1, 2, 3, 4].map((n) => ({
  version: 1,
  projectionVersion: 1,
  evidenceId: `forged-${n}`,
  activityId: `case/${n}`,
  completedAt: "2026-01-01T00:00:00.000Z",
  skillId: "journal-entries",
  missionId: "first-day",
  source: "verified_assessment",
  assessmentIntegrity: "demonstrated",
  difficulty: 3,
  score: 100,
  accuracy: 100,
  attempts: 1,
  hintsUsed: 0,
  criticalErrors: 0,
  firstAttemptCorrect: true,
  independentCompletion: true,
}));

describe("imported browser progress is never official", () => {
  it("keeps forged perfect evidence at practiced", () => {
    const evidence = importedEvidence(forged, "user-a");
    expect(evidence.every((e) => e.assessmentIntegrity === "practice")).toBe(
      true,
    );
    expect(calculateSkill("journal-entries", evidence)).toMatchObject({
      status: "practiced",
      successfulActivities: 0,
    });
  });
  it("also demotes records that were imported before this rule existed", () => {
    const stored = forged.map((e) => ({
      ...e,
      source: "mission",
      provenance: "LEGACY_LOCAL_IMPORT",
    })) as unknown as SkillEvidence[];
    expect(calculateSkill("journal-entries", stored).status).toBe("practiced");
  });
  it("still lets equivalent server evidence demonstrate the skill", () => {
    const server = forged.map((e) => ({
      ...e,
      source: "mission",
    })) as unknown as SkillEvidence[];
    expect(calculateSkill("journal-entries", server).status).toBe(
      "demonstrated",
    );
  });
  it.each(bootcampMissions.map((mission) => [mission.id, mission] as const))(
    "%s is official only when the server graded every task",
    (id, mission) => {
      const all = mission.tasks.map((task) => task.id);
      expect(missionServerGraded(id, all)).toBe(true);
      expect(missionServerGraded(id, all.slice(1))).toBe(false);
      expect(missionServerGraded(id, [])).toBe(false);
    },
  );
});
