const intervals = [1, 3, 7, 14, 30];
const day = 86_400_000;
export const masteryKey = "debit-credit-accounting-mastery-v2";
export type Mastery = {
  passed: string[];
  independent: string[];
  errors: Record<string, number>;
  reviews: number;
  due: number;
};
export const emptyMastery: Mastery = { passed: [], independent: [], errors: {}, reviews: 0, due: 0 };

export function recordMastery(
  previous: Mastery, caseId: string, result: string, independent: boolean, now: number,
): Mastery {
  if (result !== "correct") return {
    ...previous, errors: {
      ...previous.errors,
      [caseId]: (previous.errors[caseId] ?? 0) + 1,
      [result]: (previous.errors[result] ?? 0) + 1,
    },
  };
  const passed = [...new Set([...previous.passed, caseId])];
  const independentCases = independent ? [...new Set([...previous.independent, caseId])] : previous.independent;
  if (!independent || (previous.due > now && previous.independent.includes(caseId)))
    return { ...previous, passed, independent: independentCases };
  const review = previous.due > 0 && previous.due <= now;
  const reviews = previous.reviews + (review ? 1 : 0);
  return {
    ...previous, passed, independent: independentCases, reviews,
    due: previous.due > now ? previous.due : now + intervals[Math.min(reviews, 4)] * day,
  };
}

export function masteryStatus(value: Mastery, now: number) {
  if (value.due > 0 && value.due <= now) return "review";
  if (value.independent.length >= 2) return "demonstrated";
  if (value.passed.length > 0) return "practiced";
  return Object.keys(value.errors).length > 0 ? "learning" : "new";
}
