import { describe, expect, it } from "vitest";
import { activityLocation, missionReturn, primarySections, sectionFor } from "@/lib/platform/student-navigation";

describe("student navigation", () => {
  it("keeps the map, practice, competition and career in five stable destinations", () => {
    expect(primarySections.map((section) => section.path)).toEqual([
      "/game", "/journey", "/academy", "/competition", "/career-profile",
    ]);
    expect(sectionFor("/ar/bootcamp/financial-statements")).toBe("journey");
    expect(sectionFor("/ar/bootcamp/excel-foundations")).toBe("practice");
    expect(sectionFor("/en/career-profile/cv")).toBe("career");
  });

  it("retains activity context and rejects unrelated query parameters", () => {
    const query = new URLSearchParams("focus=journal-capital&practice=free&token=private");
    expect(activityLocation("/en/game/student", query, "ar")).toBe("/ar/game/student?focus=journal-capital&practice=free");
    expect(activityLocation("/ar/academy", query, "en", "#decision-lab")).toContain("#decision-lab");
    expect(activityLocation("/ar/academy", query, "en", "#invalid")).not.toContain("#");
  });

  it("only returns from references to known internal training routes", () => {
    expect(missionReturn("https://example.com/en/bootcamp", "ar")).toBeNull();
    expect(missionReturn("/en/account?token=private", "ar")).toBeNull();
    const params = new URLSearchParams({ account: "1100", return: "/ar/game/student?focus=ledger-cash&practice=free" });
    const target = new URL(activityLocation("/ar/account-guide", params, "en"), "http://localhost");
    expect(target.searchParams.get("return")).toBe("/en/game/student?focus=ledger-cash&practice=free");
  });
});
