import { describe, expect, it } from "vitest";
import { buildPhases, constructionVisualStep } from "../lib/student/construction-visual";

describe("construction artwork milestones", () => {
  it("changes the foundations artwork after each of 13 missions", () => {
    expect(Array.from({ length: 14 }, (_, earned) => constructionVisualStep(earned, 13)))
      .toEqual(Array.from({ length: 14 }, (_, step) => step));
    expect(new Set(buildPhases.map((phase) => phase.frame)).size).toBe(13);
  });
  it.each([1, 2, 3, 4, 5, 13])("uses unique progress states for %i missions", (total) => {
    const states = Array.from({ length: total + 1 }, (_, earned) => constructionVisualStep(earned, total));
    expect(states[0]).toBe(0);
    expect(states.at(-1)).toBe(13);
    expect(new Set(states).size).toBe(total + 1);
  });
  it("clamps oversized progress and handles an empty level", () => {
    expect(constructionVisualStep(0, 0)).toBe(0);
    expect(constructionVisualStep(100, 13)).toBe(13);
    expect(constructionVisualStep(-1, 13)).toBe(0);
  });
});
