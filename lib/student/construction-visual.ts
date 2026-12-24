// Complete construction artwork at each milestone, not a clipped finished building.
export const buildPhases = [
  { ar: "تحديد حدود الأرض", en: "Survey the plot", frame: 0 },
  { ar: "حفر وصب القواعد", en: "Excavate and lay footings", frame: 2 },
  { ar: "صب بلاطة الأساس", en: "Foundation slab", frame: 3 },
  { ar: "إقامة الأعمدة", en: "Raise columns", frame: 4 },
  { ar: "ربط الهيكل", en: "Connect structural frame", frame: 5 },
  { ar: "بداية بناء الجدران", en: "Start masonry", frame: 6 },
  { ar: "استكمال الجدران", en: "Complete walls", frame: 7 },
  { ar: "تركيب السقف", en: "Install roof", frame: 8 },
  { ar: "تشطيب الواجهة", en: "Finish facade", frame: 9 },
  { ar: "تركيب الزجاج", en: "Install glazing", frame: 10 },
  { ar: "تركيب التجهيزات", en: "Install equipment", frame: 12 },
  { ar: "تنسيق المدخل", en: "Landscape entrance", frame: 13 },
  { ar: "افتتاح المبنى", en: "Open the building", frame: 15 },
] as const;

export function constructionVisualStep(earned: number, total: number) {
  return total > 0 && earned > 0 ? Math.min(13, Math.max(1, Math.round(earned / total * 13))) : 0;
}
