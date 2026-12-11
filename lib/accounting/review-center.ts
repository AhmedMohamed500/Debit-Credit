import { createHash } from "node:crypto";
import { accountLearningGuide } from "@/data/account-learning-guide";
import { accountTreatmentPending, references, treatments } from "./account-content-assurance";
import { accountCityPilot } from "./account-city-pilot";
import { ledgerImpact, workbenchCases } from "./workbench";
import { lifecycles } from "./lifecycle-cases";

export const reviewItems = accountLearningGuide.map((account) => {
  const treatment = treatments[account.code];
  const cases = workbenchCases.filter((item) => item.accounts.includes(account.code));
  const pilot = accountCityPilot.find((item) => item.code === account.code);
  const timelines = lifecycles.filter((item) => item.code === account.code);
  const linked = cases.map((item) => ({
    ...item, reference: references[item.source],
    reconciliation: ledgerImpact(item.opening ?? [], item.entries),
  }));
  const standards = [...new Set([...linked.map(({ reference }) => reference.label),
    ...(treatment ? [references[treatment.source].label] : []), ...(pilot?.references ?? [])])];
  const pending = accountTreatmentPending(account.code);
  const version = createHash("sha256").update(JSON.stringify({ account, treatment, pilot, linked, timelines, pending, standards })).digest("hex");
  return {
    account, treatment, pilot, cases: linked, timelines, pending, version,
    standards,
    framework: [...(standards.length ? ["IFRS"] : []), ...(standards.some((label) => label.includes("EAS")) ? ["EAS-mapped"] : [])],
    source: treatment || linked.length ? "mapped" : "unverified",
    coverage: timelines.length ? "lifecycle" : pilot ? "pilot" : linked.length ? "related" : "reference",
    severity: pending ? "high" : treatment ? "medium" : "unrated",
  };
});

export type ReviewRecord = {
  account: string;
  reviewer: string;
  capacity: string;
  reviewDate: string;
  scope: string;
  version: string;
  comments: string;
  corrections: string;
  decision: "accepted" | "rejected";
};

export function reviewStatus(item: typeof reviewItems[number], records: ReviewRecord[]) {
  const record = records.filter((entry) => entry.account === item.account.code).reverse()
    .sort((a, b) => b.reviewDate.localeCompare(a.reviewDate))[0];
  if (!record) return "pending";
  return record.version === item.version ? record.decision : "re-review";
}

export function validateReview(input: unknown): ReviewRecord {
  if (!input || typeof input !== "object") throw new Error("A review record is required.");
  const record = input as Record<string, unknown>;
  for (const field of ["account", "reviewer", "capacity", "reviewDate", "scope", "version", "comments", "corrections"]) {
    const value = record[field];
    if (typeof value !== "string" || value.length > 4000 || (!["comments","corrections"].includes(field) && !value.trim()))
      throw new Error(`Invalid review field: ${field}`);
  }
  const entry = record as ReviewRecord;
  const item = reviewItems.find(({ account }) => account.code === entry.account);
  if (!item || item.version !== entry.version) throw new Error("Review version does not match the current account package.");
  const date = Date.parse(`${entry.reviewDate}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.reviewDate) || !Number.isFinite(date) ||
      new Date(date).toISOString().slice(0, 10) !== entry.reviewDate || date > Date.now())
    throw new Error("Review date must be an actual date, YYYY-MM-DD.");
  if (entry.decision !== "accepted" && entry.decision !== "rejected") throw new Error("Use accepted or rejected.");
  if (entry.decision === "rejected" && !entry.corrections.trim()) throw new Error("Document required corrections.");
  return entry;
}
