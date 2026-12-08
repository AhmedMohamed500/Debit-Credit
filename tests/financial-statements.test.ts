import { describe, expect, it } from "vitest";
import {
  adjustedBalances, gradeStatements, projectStatements,
  statementMissionIds, statementMissions,
} from "@/lib/student/financial-statements";

describe("Financial Statements Level 6", () => {
  it("reconciles the reviewed case, nets depreciation and carries profit into equity once", () => {
    const totals = projectStatements(adjustedBalances);
    expect(totals).toEqual({
      debit: 300000, credit: 300000, revenue: 110000, costOfSales: 45000,
      grossProfit: 65000, operatingExpenses: 35000, operatingProfit: 30000,
      netProfit: 20000, currentAssets: 110000, nonCurrentAssets: 80000,
      currentLiabilities: 30000, nonCurrentLiabilities: 50000, equity: 110000,
      assets: 190000, liabilitiesAndEquity: 190000,
    });
    expect(new Set(adjustedBalances.map((row) => row.id)).size).toBe(adjustedBalances.length);
  });

  it.each(statementMissionIds)("grades %s against the exact required fields", (id) => {
    const fields = statementMissions[id].fields;
    const answers = Object.fromEntries(fields.map((field) => [field.id, field.expected]));
    expect(gradeStatements(id, answers)).toEqual({ correct: true, incorrect: [] });
    const field = fields[0];
    const wrong = typeof field.expected === "number" ? field.expected + 1 : "invalid";
    expect(gradeStatements(id, { ...answers, [field.id]: wrong })).toEqual({
      correct: false, incorrect: [field.id],
    });
    expect(gradeStatements(id, { ...answers, extra: 0 }).correct).toBe(false);
    expect(gradeStatements(id, {}).correct).toBe(false);
  });
});
