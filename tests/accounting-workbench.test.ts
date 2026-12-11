import { describe, expect, it } from "vitest";
import { accountByCode } from "@/lib/accounting/account-city-pilot";
import { gradeWorkbench, ledgerImpact, workbenchCases, type Line } from "@/lib/accounting/workbench";
import { emptyMastery, masteryStatus, recordMastery } from "@/lib/accounting/mastery";

const get = (id: string) => workbenchCases.find((item) => item.id === id)!;
const line = (code: string, side: Line["side"], amount: number): Line => ({ code, side, amount });

describe("source-backed accounting cases", () => {
  it("accepts imported stock at net cost and rejects a balanced entry capitalizing recoverable tax", () => {
    const received = get("landed-cost");
    expect(gradeWorkbench(received, "post", [
      line("2100", "credit", 18000), line("1200", "debit", 20000),
      line("1110", "credit", 4400), line("1151", "debit", 2400),
    ])).toBe("correct");
    expect(gradeWorkbench(received, "post", [
      line("1200", "debit", 22400), line("2100", "credit", 18000), line("1110", "credit", 4400),
    ])).toBe("treatment");
    const result = ledgerImpact(received.opening!, received.entries);
    expect(result.rows).toContainEqual({ code: "1110", opening: 25000, debit: 0, credit: 4400, closing: 20600 });
    expect(result.totals).toMatchObject({ assets: 18000, liabilities: 18000, profit: 0, cash: -4400 });
  });

  it("recognizes a received batch, and holds unsupported and duplicate invoices", () => {
    expect(gradeWorkbench(get("receipt-without-invoice"), "post", [
      line("1200", "debit", 8000), line("2210", "credit", 8000),
    ])).toBe("correct");
    for (const id of ["unsupported-invoice", "duplicate-invoice"]) {
      expect(gradeWorkbench(get(id), "hold", [])).toBe("correct");
      expect(gradeWorkbench(get(id), "post", [])).toBe("decision");
    }
    const periodic = get("buy-periodic");
    expect(ledgerImpact([], periodic.entries).totals).toMatchObject({ purchases: 9000, expenses: 0, profit: 0, liabilities: 9000 });
  });

  it("derives gross profit and stock closing balances from both legs of the sale", () => {
    const sale = get("perpetual-sale");
    expect(gradeWorkbench(sale, "post", [
      line("1120", "debit", 10000), line("4100", "credit", 10000),
    ])).toBe("treatment");
    const actual = ledgerImpact(sale.opening!, sale.entries);
    expect(actual.totals).toMatchObject({ revenue: 10000, expenses: 6000, assets: 4000, profit: 4000, cash: 0 });
    expect(actual.rows.find((row) => row.code === "1200")?.closing).toBe(6000);
    expect(ledgerImpact(get("return-before-payment").opening!, get("return-before-payment").entries)
      .rows.find((row) => row.code === "2100")?.closing).toBe(-8100);
  });

  it("posts an opening error and a change of estimate to different periods", () => {
    const error = get("prior-year-omission");
    expect(gradeWorkbench(error, "correct", [line("3150", "debit", 12000), line("2100", "credit", 12000)])).toBe("correct");
    expect(ledgerImpact(error.opening!, error.entries).totals).toMatchObject({ equity: -12000, liabilities: 12000, profit: 0 });
    const estimate = get("depreciation-estimate");
    expect(ledgerImpact(estimate.opening!, estimate.entries).totals).toMatchObject({ profit: -10000, assets: -10000, cash: 0 });
    expect(ledgerImpact(estimate.opening!, estimate.entries).rows.find((row) => row.code === "1390")?.closing).toBe(-30000);
  });

  it("separates advance from earned revenue and gross pay from withheld amounts", () => {
    expect(ledgerImpact([], get("advance-before-service").entries).totals).toMatchObject({ revenue: 0, liabilities: 10000, cash: 10000 });
    expect(ledgerImpact([], get("service-completed").entries).totals).toMatchObject({ revenue: 10000, liabilities: -10000, cash: 0 });
    const payroll = get("payroll-accrual");
    expect(gradeWorkbench(payroll, "post", [
      line("5200", "debit", 20000), line("5221", "debit", 2000), line("2211", "credit", 17500),
      line("2203", "credit", 1000), line("2204", "credit", 3500),
    ])).toBe("correct");
    expect(ledgerImpact([], payroll.entries).totals).toMatchObject({ expenses: 22000, liabilities: 22000, cash: 0 });
  });

  it("uses canonical eligible codes, balanced openings and unique bilingual cases", () => {
    expect(new Set(workbenchCases.map(({ id }) => id)).size).toBe(workbenchCases.length);
    for (const item of workbenchCases) {
      expect([...item.accounts, ...item.entries.map(({ code }) => code)].every((code) => accountByCode.has(code))).toBe(true);
      expect(item.title.ar).toMatch(/[\u0600-\u06ff]/u);
      expect(item.title.en).toMatch(/[A-Za-z]/u);
      expect((item.opening ?? []).reduce((sum, row) => sum + row.amount * (row.side === "debit" ? 1 : -1), 0)).toBe(0);
      expect(gradeWorkbench(item, item.choice, item.entries)).toBe("correct");
    }
  });
});

it("uses varied first-pass cases for mastery and keeps practice open before review is due", () => {
  const now = 1_000_000;
  const learning = recordMastery(emptyMastery, "sale", "treatment", false, now);
  expect(masteryStatus(learning, now)).toBe("learning");
  expect(masteryStatus(recordMastery(learning, "sale", "correct", false, now), now)).toBe("practiced");
  const one = recordMastery(learning, "sale", "correct", true, now);
  const repeat = recordMastery(one, "sale", "correct", true, now + 1);
  expect(repeat).toEqual(one);
  const varied = recordMastery(repeat, "return", "correct", true, now + 2);
  expect(masteryStatus(varied, now)).toBe("demonstrated");
  expect(masteryStatus(varied, now + 86_400_000)).toBe("review");
  expect(recordMastery(varied, "return", "correct", true, now + 86_400_000).due).toBe(now + 4 * 86_400_000);
});
