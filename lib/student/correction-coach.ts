import {
  studentAccounts,
  transactions,
  type StudentAccount,
  type StudentCommand,
} from "./unit";
export const impactKeys = [
  "assets",
  "liabilities",
  "equity",
  "revenue",
  "expense",
  "profit",
] as const;
type ImpactKey = (typeof impactKeys)[number];
type Impact = Record<ImpactKey, number>;
const zero = (): Impact => ({
  assets: 0,
  liabilities: 0,
  equity: 0,
  revenue: 0,
  expense: 0,
  profit: 0,
});
const buckets: Record<StudentAccount, Exclude<ImpactKey, "profit">> = {
  cash: "assets",
  equipment: "assets",
  inventory: "assets",
  receivable: "assets",
  payable: "liabilities",
  capital: "equity",
  revenue: "revenue",
  rent: "expense",
};
function validAccount(value: unknown): value is StudentAccount {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(studentAccounts, value)
  );
}
export function journalImpact(
  debit: StudentAccount,
  credit: StudentAccount,
  amount: number,
): Impact {
  const result = zero();
  for (const [key, sign] of [
    [debit, 1],
    [credit, -1],
  ] as const) {
    const bucket = buckets[key];
    result[bucket] +=
      amount * sign * (bucket === "assets" || bucket === "expense" ? 1 : -1);
  }
  result.profit = result.revenue - result.expense;
  // Total change in equity includes profit; owner capital is not revenue.
  result.equity += result.profit;
  return result;
}
export function diagnoseJournal(
  step: string,
  answer: StudentCommand["answer"],
) {
  const expected = transactions.find((t) => "journal-" + t.id === step);
  if (!expected) return null;
  const valid =
    validAccount(answer.debit) &&
    validAccount(answer.credit) &&
    typeof answer.amount === "number" &&
    Number.isFinite(answer.amount) &&
    answer.amount >= 0;
  const actual = valid
    ? journalImpact(
        answer.debit as StudentAccount,
        answer.credit as StudentAccount,
        answer.amount!,
      )
    : null;
  const correct = journalImpact(
    expected.debit,
    expected.credit,
    expected.amount,
  );
  return {
    expected,
    actual,
    correct,
    checks: {
      debit: answer.debit === expected.debit,
      credit: answer.credit === expected.credit,
      amount: answer.amount === expected.amount,
    },
  };
}
// Separate exercise, not accepted in the original assessment; no cloud mutation.
export function similarJournal(step: string) {
  const original = transactions.find((t) => "journal-" + t.id === step);
  if (!original) return null;
  const amount = original.amount + 1000;
  const from = original.amount.toLocaleString("en-US"),
    to = amount.toLocaleString("en-US");
  if (
    !original.evidence.ar.includes(from) ||
    !original.evidence.en.includes(from)
  )
    return null;
  return {
    ...original,
    amount,
    evidence: {
      ar: original.evidence.ar.replaceAll(from, to),
      en: original.evidence.en.replaceAll(from, to),
    },
  };
}
