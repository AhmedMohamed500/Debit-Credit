import { describe, expect, it } from "vitest";
import {
  buildPhases,
  constructionVisualStep,
} from "@/lib/student/construction-visual";
import {
  shareCaption,
  shareLandingUrl,
  sharePercent,
} from "@/lib/student/achievement-share";
import { canShowMatchIdentity } from "@/lib/platform/match-identity-policy";
import { journalImpact, diagnoseJournal } from "@/lib/student/correction-coach";
describe("V12 presentation and privacy contracts", () => {
  it("assigns a distinct construction frame to each of thirteen foundation missions", () => {
    const frames = Array.from(
      { length: 13 },
      (_, i) => buildPhases[constructionVisualStep(i + 1, 13) - 1].frame,
    );
    expect(new Set(frames).size).toBe(13);
    expect(constructionVisualStep(0, 13)).toBe(0);
    expect(constructionVisualStep(13, 13)).toBe(13);
  });
  it("shares the canonical localized landing and labels local practice", () => {
    expect(shareLandingUrl("ar")).toContain("/landing/ar/");
    expect(shareLandingUrl("en")).toContain("/landing/en/");
    expect(
      sharePercent({
        kind: "building",
        title: { ar: "مقر", en: "HQ" },
        authority: "local-practice",
        earned: 2,
        total: 13,
      }),
    ).toBe(15);
    expect(
      shareCaption(
        {
          kind: "mission",
          title: { ar: "مهمة", en: "Mission" },
          authority: "local-practice",
        },
        "en",
      ),
    ).toContain("Local practice");
  });
  it("does not reveal a nonconsenting opponent", () => {
    expect(canShowMatchIdentity("a", "b", false)).toBe(false);
    expect(canShowMatchIdentity("a", "a", false)).toBe(true);
    expect(canShowMatchIdentity("a", "b", true)).toBe(true);
  });
  it("shows the impact of a mistaken but balanced inventory purchase", () => {
    expect(journalImpact("inventory", "payable", 15000)).toMatchObject({
      assets: 15000,
      liabilities: 15000,
      profit: 0,
    });
    expect(journalImpact("inventory", "cash", 15000)).toMatchObject({
      assets: 0,
      liabilities: 0,
      profit: 0,
    });
    const diagnosis = diagnoseJournal("journal-inventory", {
      debit: "inventory",
      credit: "cash",
      amount: 15000,
    });
    expect(diagnosis?.checks.credit).toBe(false);
  });
});
