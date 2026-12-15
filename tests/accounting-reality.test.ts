import { describe, expect, it } from "vitest";
import { accountTreatmentPending } from "@/lib/accounting/account-content-assurance";
import { projectReality, readRealityRun, realityAccounts, realityEvents, submitReality } from "@/lib/accounting/reality-pilot";

const predictions = [0, 15000, 10000, 6000, 3000];
const expectations = [
  [100000, 0, 0, 0, 100000, 0, 0],
  [100000, 15000, 15000, 0, 100000, 0, 0],
  [95000, 15000, 10000, 0, 100000, 0, 0],
  [101000, 15000, 10000, 6000, 100000, 0, 0],
  [101000, 15000, 10000, 3000, 100000, 3000, 3000],
];

describe("Accounting Reality pilot", () => {
  it.each(realityEvents.map((event, index) => ({ event, index })))("posts $event.id and balances its books", ({ event, index }) => {
    const run = { posted: index, revealed: true };
    const accepted = { status: "correct", next: { posted: index + 1, revealed: false } };
    expect(submitReality(run, index, "independent", event.entries, predictions[index])).toEqual(accepted);
    expect(submitReality(run, index, "guided", [])).toEqual(accepted);
    expect(submitReality(accepted.next, index, "independent", event.entries, predictions[index]).status).toBe("closed");
    const { measures, totals, trial } = projectReality(index + 1);
    expect(Object.values(measures)).toEqual(expectations[index]);
    expect(trial.debit).toBe(trial.credit);
    expect(totals.assets).toBe(totals.liabilities + totals.equity);
  });

  it("derives final statements and movement from the posted journal", () => {
    const result = projectReality(5);
    expect(result.journal).toHaveLength(10);
    expect(result.totals).toMatchObject({ assets: 116000, liabilities: 13000, equity: 103000, revenue: 3000, expenses: 0, profit: 3000 });
    expect(result.trial).toEqual({ debit: 116000, credit: 116000 });
    expect(result.rows.find(({ code }) => code === "1110")).toMatchObject({ opening: 0, debit: 106000, credit: 5000, closing: 101000 });
  });

  it("keeps a realistic wrong capital-as-revenue treatment outside the real ledger", () => {
    const wrong = submitReality({ posted: 0, revealed: true }, 0, "independent",
      [realityEvents[0].entries[0], { ...realityEvents[0].entries[1], code: "4200" }], 0);
    expect(wrong.status).toBe("treatment");
    if (wrong.status !== "treatment") throw new Error("Expected a hypothetical treatment");
    expect(wrong.hypothetical.totals.profit).toBe(100000);
    expect(projectReality(0).totals.profit).toBe(0);
    expect(projectReality(0).journal).toHaveLength(0);
  });

  it("rejects missing documents, wrong predictions, unbalanced and held entries", () => {
    const [event] = realityEvents;
    const run = { posted: 0, revealed: true };
    expect(submitReality({ ...run, revealed: false }, 0, "guided", []).status).toBe("closed");
    expect(submitReality(run, 1, "guided", []).status).toBe("closed");
    expect(submitReality(run, 0, "independent", event.entries, 100000).status).toBe("prediction");
    expect(submitReality(run, 0, "independent", [event.entries[0], { ...event.entries[1], amount: 50 }], 0).status).toBe("unbalanced");
    expect(submitReality(run, 0, "independent", [event.entries[0], { ...event.entries[1], code: "2201" }], 0).status).toBe("amount");
    expect(realityAccounts.some(accountTreatmentPending)).toBe(false);
  });

  it("validates local progress before deriving accounting results", () => {
    expect(readRealityRun(null)).toEqual({ posted: 0, revealed: false });
    expect(readRealityRun({ posted: 700 })).toEqual({ posted: 0, revealed: false });
    expect(readRealityRun({ posted: 2, revealed: true })).toEqual({ posted: 2, revealed: true });
    expect(readRealityRun({ posted: 5, revealed: true })).toEqual({ posted: 5, revealed: false });
  });
});
