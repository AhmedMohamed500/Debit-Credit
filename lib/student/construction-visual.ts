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
  return total > 0 && earned > 0
    ? Math.min(13, Math.max(1, Math.round((earned / total) * 13)))
    : 0;
}

export function buildingPhase(number: number, earned: number, total: number) {
  if (!earned) return null;
  if (number === 1)
    return buildPhases[constructionVisualStep(earned, total) - 1]!;
  if (earned === total) return buildPhases[12];
  if (earned === 1) return buildPhases[2];
  if (earned === 2) return number === 3 ? buildPhases[9] : buildPhases[4];
  return earned === 3 ? buildPhases[6] : buildPhases[9];
}

export function buildingArt(number: number, earned: number, total: number) {
  if (number === 1) {
    const frame = buildingPhase(number, earned, total)?.frame ?? 0;
    return {
      src: "/build-world/construction-stages.png",
      columns: 4,
      rows: 4,
      col: frame % 4,
      row: Math.floor(frame / 4),
    };
  }
  if (earned < total)
    return {
      src: `/build-world/stages/${number}-${earned}.webp`,
      columns: 1,
      rows: 1,
      col: 0,
      row: 0,
    };
  return {
    src: "/build-world/buildings.webp",
    columns: 4,
    rows: 2,
    col: (number - 1) % 4,
    row: Math.floor((number - 1) / 4),
  };
}

export function buildingStyle(number: number, earned: number, total: number) {
  if (!earned) return { backgroundImage: "none" };
  const { src, columns, rows, col, row } = buildingArt(number, earned, total);
  return {
    backgroundImage: `url(${src})`,
    backgroundSize: `${columns * 100}% ${rows * 100}%`,
    backgroundPosition: `${(col * 100) / Math.max(1, columns - 1)}% ${(row * 100) / Math.max(1, rows - 1)}%`,
    aspectRatio: rows === 2 ? "8 / 9" : "1",
  };
}
