import type { Locale } from "@/types";
import { bootcampMissions } from "@/lib/bootcamp/catalog";
import { statementMissions, type StatementMissionId } from "./financial-statements";
import { transactions } from "./unit";
import type { studentJourney, UnifiedJourneyLevel } from "./journey";
import { references, type Source } from "@/lib/accounting/account-content-assurance";

export type ConstructionJourney = ReturnType<typeof studentJourney>;
export const constructionPlots = [
  { id: "foundations", x: 80, y: 61, col: 0, row: 0, name: { ar: "مقر التأسيس", en: "Foundations office" } },
  { id: "documents", x: 60, y: 61, col: 1, row: 0, name: { ar: "مركز المستندات والمخزون", en: "Documents & inventory" } },
  { id: "journal", x: 40, y: 61, col: 2, row: 0, name: { ar: "إدارة القيود", en: "Journal office" } },
  { id: "ledger", x: 20, y: 61, col: 3, row: 0, name: { ar: "دار السجلات", en: "Ledger office" } },
  { id: "trial-balance", x: 80, y: 34, col: 0, row: 1, name: { ar: "مركز ميزان المراجعة", en: "Trial balance center" } },
  { id: "statements", x: 60, y: 34, col: 1, row: 1, name: { ar: "برج التقارير المالية", en: "Financial reporting tower" } },
  { id: "review", x: 40, y: 34, col: 2, row: 1, name: { ar: "مقر الرقابة والمراجعة", en: "Review office" } },
  { id: "company-simulation", x: 20, y: 34, col: 3, row: 1, name: { ar: "شركة ميزان — المقر الرئيسي", en: "Mizan headquarters" } },
] as const;

export function constructionPlan(journey: ConstructionJourney) {
  return constructionPlots.map((plot) => {
    const level = journey.learningStages.find((entry) => entry.id === plot.id);
    if (!level) throw new Error("Missing construction level: " + plot.id);
    const fraction = level.total > 0 && level.implemented
      ? Math.min(1, Math.max(0, level.earned / level.total)) : 0;
    return { ...plot, level, fraction, percent: Math.round(fraction * 100) };
  });
}
const extraTitles: Record<string, Record<Locale, string>> = {
  "document-control": { ar: "رقابة المستند ومنع التكرار", en: "Source-document control" },
  "ledger-cash": { ar: "ترحيل رصيد النقدية", en: "Post the cash ledger" },
  "trial-balance": { ar: "إعداد ميزان المراجعة", en: "Prepare the trial balance" },
  "classification-error": { ar: "اكتشاف خطأ التصنيف", en: "Find a classification error" },
  worksheet: { ar: "إكمال ورقة المراجعة", en: "Complete review worksheet" },
  "first-shift/supplier-invoice": { ar: "فاتورة المورد", en: "Supplier invoice" },
  "first-shift/customer-receipt": { ar: "تحصيل العميل", en: "Customer receipt" },
  "first-shift/office-expense": { ar: "مصروف المكتب", en: "Office expense" },
  "first-shift/journal": { ar: "مراجعة القيود", en: "Review journal" },
  "first-shift/ledger": { ar: "مراجعة الأستاذ", en: "Review ledger" },
};
export function constructionMissionTitle(id: string, locale: Locale) {
  return bootcampMissions.find((mission) => mission.id === id)?.title[locale]
    ?? statementMissions[id as StatementMissionId]?.title[locale]
    ?? transactions.find((row) => `journal-${row.id}` === id)?.title[locale]
    ?? extraTitles[id]?.[locale] ?? id;
}
// Existing assessment destinations are the only actions. Locked plots can be inspected,
// but only accepted missions and the next available task can launch guided training.
export function constructionMissionRoute(level: UnifiedJourneyLevel, missionId: string, locale: Locale, guest: boolean) {
  if (!level.implemented || !level.missionIds.includes(missionId)) return null;
  const accepted = level.completedMissionIds.includes(missionId);
  if (!accepted && (level.status !== "current" || level.nextMissionId !== missionId)) return null;
  let path: string;
  if (level.id === "foundations") path = `/${locale}/bootcamp?mission=${encodeURIComponent(missionId)}`;
  else if (level.id === "statements") path = `/${locale}/bootcamp/financial-statements?mission=${encodeURIComponent(missionId)}`;
  else if (level.id === "company-simulation") path = `/${locale}/game/first-shift`;
  else path = `/${locale}/game/student?focus=${encodeURIComponent(missionId)}`;
  return guest && path.includes("?") ? path + "&practice=free&journey=1" : path;
}
const missionReferences: Record<string, Source> = {
  "business-world": "framework", "equation-builder": "framework",
  "journal-equipment": "ppe", "journal-inventory": "inventory",
  "journal-service": "revenue",
};
export function constructionReference(id: string) {
  const key = missionReferences[id];
  return key ? references[key] : null;
}
