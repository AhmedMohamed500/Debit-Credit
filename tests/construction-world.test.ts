import { buildingArt } from "@/lib/student/construction-visual";
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bootcampMissionIds } from "@/lib/bootcamp/catalog";
import { studentJourney } from "@/lib/student/journey";
import {
  constructionMissionRoute,
  constructionMissionTitle,
  constructionPlan,
} from "@/lib/student/construction";
import { stepIds } from "@/lib/student/unit";
import { statementMissionIds } from "@/lib/student/financial-statements";
import { foundationPracticeEvidence } from "@/lib/career/foundation-practice";
import { buildCv } from "@/lib/career/cv";
import type { CareerProfile } from "@/lib/career/model";
import { calculateSkill } from "@/lib/career/evidence";

const start = {
  locale: "en" as const,
  pathname: "/en/journey",
  personalComplete: true,
  foundationCompleted: [] as string[],
  accepted: [] as string[],
  statementAccepted: [] as string[],
  shiftMissionIds: [] as string[],
};

describe("Build your company", () => {
  it("has an independent visual for each accepted milestone across the eight buildings", () => {
    const plots = constructionPlan(studentJourney(start));
    const frames = new Set<string>();
    for (const { level } of plots) {
      for (let i = 1; i <= level.total; i++) {
        const art = buildingArt(level.number, i, level.total);
        expect(existsSync("public" + art.src)).toBe(true);
        frames.add(JSON.stringify(art));
      }
    }
    expect(frames.size).toBe(34);
  });
  it("starts with eight empty parcels and a single next mission", () => {
    const plots = constructionPlan(studentJourney(start));
    expect(plots).toHaveLength(8);
    expect(plots.every((plot) => plot.percent === 0)).toBe(true);
    expect(
      constructionMissionRoute(plots[0].level, "business-world", "ar", true),
    ).toBe("/ar/bootcamp?mission=business-world&practice=free&journey=1");
    expect(
      constructionMissionRoute(plots[1].level, "document-control", "en", false),
    ).toBeNull();
    expect(
      constructionMissionRoute(plots[0].level, "first-journal", "en", false),
    ).toBeNull();
  });
  it("builds from actual unique completions and exposes all localized task names", () => {
    const plots = constructionPlan(
      studentJourney({
        ...start,
        foundationCompleted: [
          bootcampMissionIds[0],
          bootcampMissionIds[0],
          bootcampMissionIds[1],
        ],
      }),
    );
    expect(plots[0].percent).toBe(Math.round((2 / 13) * 100));
    expect(plots[1].percent).toBe(0);
    for (const plot of plots)
      for (const id of plot.level.missionIds) {
        expect(constructionMissionTitle(id, "ar")).not.toBe(id);
        expect(constructionMissionTitle(id, "en")).not.toBe(id);
      }
  });
  it("keeps First Shift local and maps completed core missions separately", () => {
    const input = {
      ...start,
      foundationCompleted: [...bootcampMissionIds],
      accepted: [...stepIds],
      statementAccepted: [...statementMissionIds],
    };
    const journey = studentJourney(input);
    const plots = constructionPlan(journey);
    expect(journey.authoritativeMissionProgress).toEqual({
      earned: 29,
      total: 29,
    });
    expect(plots.slice(0, 7).every((plot) => plot.percent === 100)).toBe(true);
    expect(plots[7].percent).toBe(0);
    const done = studentJourney({
      ...input,
      shiftMissionIds: [...plots[7].level.missionIds],
    });
    expect(constructionPlan(done).every((plot) => plot.percent === 100)).toBe(
      true,
    );
    expect(done.localPracticeProgress).toEqual({ earned: 5, total: 5 });
  });
  it("projects only valid accepted foundation evidence without inflating proficiency", () => {
    const date = new Date("2026-12-24T00:00:00Z");
    const good = {
      outcomeKey: "foundations-v2/debit-credit",
      domain: "foundations",
      data: { missionId: "debit-credit", practiceOnly: true },
      createdAt: date,
    };
    const evidence = foundationPracticeEvidence("owner", [
      good,
      good,
      { ...good, domain: "guest" },
      { ...good, outcomeKey: "wrong" },
    ]);
    expect(evidence).toHaveLength(1);
    expect(evidence[0].skillId).toBe("debit-credit");
    expect(evidence[0].assessmentIntegrity).toBe("practice");
    expect(evidence[0].localCandidateId).toBe("owner");
    const skill = calculateSkill("debit-credit", evidence);
    expect(skill).toMatchObject({
      status: "practiced",
      score: null,
      confidence: "insufficient",
      successfulActivities: 0,
    });
    const cv = buildCv(
      { headline: "", summary: "" } as CareerProfile,
      [skill],
      evidence,
      "junior-accountant",
    );
    expect(cv.practiceSkills.map((entry) => entry.skillId)).toEqual([
      "debit-credit",
    ]);
    expect(cv.coreSkills).toHaveLength(0);
    expect(cv.simulationBullets).toHaveLength(0);
  });
});
