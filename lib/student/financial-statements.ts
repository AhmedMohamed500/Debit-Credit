import type { LocalizedText } from "@/lib/career/model";

const text = (en: string, ar: string): LocalizedText => ({ en, ar });

export const statementsDomain = "financial-statements-v1";
export const statementMissionIds = [
  "classify-balances",
  "map-statement-lines",
  "build-income-statement",
  "build-financial-position",
  "review-statements",
] as const;
export type StatementMissionId = (typeof statementMissionIds)[number];

export const accountClasses = {
  asset: text("Asset", "أصل"),
  liability: text("Liability", "التزام"),
  equity: text("Equity", "حقوق ملكية"),
  revenue: text("Revenue", "إيراد"),
  expense: text("Expense", "مصروف"),
} as const;

export const statementLines = {
  currentAssets: text("Current assets", "الأصول المتداولة"),
  nonCurrentAssets: text("Non-current assets", "الأصول غير المتداولة"),
  currentLiabilities: text("Current liabilities", "الالتزامات المتداولة"),
  nonCurrentLiabilities: text("Non-current liabilities", "الالتزامات غير المتداولة"),
  equity: text("Equity before current profit", "حقوق الملكية قبل ربح الفترة"),
  sales: text("Sales revenue", "إيراد المبيعات"),
  costOfSales: text("Cost of sales", "تكلفة المبيعات"),
  operatingExpenses: text("Operating expenses", "مصروفات التشغيل"),
  interest: text("Interest expense", "مصروف الفائدة"),
  tax: text("Income tax expense", "مصروف ضريبة الدخل"),
} as const;

type AccountClass = keyof typeof accountClasses;
type StatementLine = keyof typeof statementLines;
type Balance = {
  id: string;
  label: LocalizedText;
  debit: number;
  credit: number;
  category: AccountClass;
  line: StatementLine;
};

const balance = (
  id: string,
  label: LocalizedText,
  amount: number,
  side: "debit" | "credit",
  category: AccountClass,
  line: StatementLine,
): Balance => ({
  id, label, category, line,
  debit: side === "debit" ? amount : 0,
  credit: side === "credit" ? amount : 0,
});

// Adjusted, pre-closing balances for one fictional retailer. Whole EGP.
export const adjustedBalances: readonly Balance[] = [
  balance("cash", text("Cash", "النقدية"), 60000, "debit", "asset", "currentAssets"),
  balance("receivables", text("Trade receivables", "العملاء"), 20000, "debit", "asset", "currentAssets"),
  balance("inventory", text("Inventory", "المخزون"), 30000, "debit", "asset", "currentAssets"),
  balance("equipment", text("Equipment at cost", "المعدات بالتكلفة"), 100000, "debit", "asset", "nonCurrentAssets"),
  balance("accumulated-depreciation", text("Accumulated depreciation (contra asset)", "مجمع الإهلاك (حساب مقابل للأصل)"), 20000, "credit", "asset", "nonCurrentAssets"),
  balance("payables", text("Trade payables", "الموردون"), 25000, "credit", "liability", "currentLiabilities"),
  balance("accruals", text("Accrued operating expenses payable", "مصروفات تشغيل مستحقة الدفع"), 5000, "credit", "liability", "currentLiabilities"),
  balance("term-loan", text("Loan due after 12 months", "قرض يستحق بعد أكثر من 12 شهرًا"), 50000, "credit", "liability", "nonCurrentLiabilities"),
  balance("share-capital", text("Share capital", "رأس المال"), 80000, "credit", "equity", "equity"),
  balance("prior-earnings", text("Opening retained earnings", "الأرباح المحتجزة أول الفترة"), 10000, "credit", "equity", "equity"),
  balance("sales", statementLines.sales, 110000, "credit", "revenue", "sales"),
  balance("cost", statementLines.costOfSales, 45000, "debit", "expense", "costOfSales"),
  balance("wages", text("Wages expense", "مصروف الأجور"), 20000, "debit", "expense", "operatingExpenses"),
  balance("rent", text("Rent expense", "مصروف الإيجار"), 10000, "debit", "expense", "operatingExpenses"),
  balance("depreciation", text("Depreciation expense", "مصروف الإهلاك"), 5000, "debit", "expense", "operatingExpenses"),
  balance("interest", statementLines.interest, 4000, "debit", "expense", "interest"),
  balance("tax", statementLines.tax, 6000, "debit", "expense", "tax"),
];

export function projectStatements(rows: readonly Balance[]) {
  const sum = (line: StatementLine) =>
    rows.filter((row) => row.line === line).reduce((total, row) => {
      const sign = row.category === "asset" || row.category === "expense" ? 1 : -1;
      return total + sign * (row.debit - row.credit);
    }, 0);
  const revenue = sum("sales");
  const costOfSales = sum("costOfSales");
  const grossProfit = revenue - costOfSales;
  const operatingExpenses = sum("operatingExpenses");
  const operatingProfit = grossProfit - operatingExpenses;
  const netProfit = operatingProfit - sum("interest") - sum("tax");
  const currentAssets = sum("currentAssets");
  const nonCurrentAssets = sum("nonCurrentAssets");
  const currentLiabilities = sum("currentLiabilities");
  const nonCurrentLiabilities = sum("nonCurrentLiabilities");
  // The case assumes no dividends and no other equity movements.
  const equity = sum("equity") + netProfit;
  const assets = currentAssets + nonCurrentAssets;
  const liabilitiesAndEquity = currentLiabilities + nonCurrentLiabilities + equity;
  return {
    debit: rows.reduce((total, row) => total + row.debit, 0),
    credit: rows.reduce((total, row) => total + row.credit, 0),
    revenue, costOfSales, grossProfit, operatingExpenses, operatingProfit, netProfit,
    currentAssets, nonCurrentAssets, currentLiabilities, nonCurrentLiabilities, equity,
    assets, liabilitiesAndEquity,
  };
}

const totals = projectStatements(adjustedBalances);
type Options = Record<string, LocalizedText>;
type Field = { id: string; label: LocalizedText; expected: string | number; options?: Options };
type Mission = {
  title: LocalizedText;
  briefing: LocalizedText;
  hint: LocalizedText;
  explanation: LocalizedText;
  fields: readonly Field[];
};
const amount = (id: keyof typeof totals, label: LocalizedText): Field => ({
  id, label, expected: totals[id],
});

export const statementMissions: Record<StatementMissionId, Mission> = {
  "classify-balances": {
    title: text("Classify account balances", "صنّف أرصدة الحسابات"),
    briefing: text("Identify the account family for each adjusted balance. Debit or credit gives a clue, but the account purpose determines its family.", "حدّد عائلة كل حساب في الميزان المعدّل. اتجاه الرصيد يساعدك، وطبيعة الحساب هي التي تحدد تصنيفه."),
    hint: text("Separate what the company owns or is owed from what it owes. Accumulated depreciation reduces an asset.", "فرّق بين ما تملكه الشركة أو لها لدى الغير وما عليها للغير. مجمع الإهلاك يخفض قيمة الأصل."),
    explanation: text("The balances now have an account family. The contra asset remains with assets and reduces their carrying amount.", "تم تصنيف الأرصدة. الحساب المقابل للأصل يظل ضمن الأصول ويخفض قيمتها الدفترية."),
    fields: adjustedBalances.map((row) => ({ id: row.id, label: row.label, expected: row.category, options: accountClasses })),
  },
  "map-statement-lines": {
    title: text("Map balances to statement lines", "وزّع الأرصدة على بنود القوائم"),
    briefing: text("Choose the line where each balance contributes. Assets and liabilities are grouped by timing. Income statement lines separate selling activity, operating costs, financing and tax.", "اختر البند الذي يدخل فيه كل رصيد. صنّف الأصول والالتزامات حسب توقيتها، وافصل المبيعات والتشغيل والتمويل والضريبة في قائمة الدخل."),
    hint: text("Net the accumulated depreciation against equipment. At the reporting date the business has the right to defer the entire loan for more than 12 months.", "اطرح مجمع الإهلاك من المعدات. في تاريخ التقرير للشركة الحق في تأجيل سداد كامل القرض لأكثر من 12 شهرًا."),
    explanation: text("Each balance belongs to one line. The carrying amount of equipment uses both cost and accumulated depreciation.", "لكل رصيد بند محدد. صافي القيمة الدفترية للمعدات يجمع التكلفة ومجمع الإهلاك بإشارته."),
    fields: adjustedBalances.map((row) => ({ id: row.id, label: row.label, expected: row.line, options: statementLines })),
  },
  "build-income-statement": {
    title: text("Prepare the income statement", "أعدّ قائمة الدخل"),
    briefing: text("Calculate the period result. Use positive amounts for revenues and expense lines, and a minus sign only for a loss.", "احسب نتيجة الفترة. أدخل الإيرادات والمصروفات كقيم موجبة، واستخدم السالب إذا كانت النتيجة خسارة."),
    hint: text("Gross profit is sales less cost of sales. Deduct operating expenses to get operating profit, then deduct interest and tax.", "مجمل الربح = المبيعات − تكلفة المبيعات. اطرح مصروفات التشغيل، ثم الفائدة والضريبة للوصول لصافي الربح."),
    explanation: text("Net profit is 20,000 EGP. The next mission carries this period's profit into ending retained earnings.", "صافي الربح 20,000 جنيه. في المهمة التالية يضاف ربح الفترة إلى الأرباح المحتجزة في نهايتها."),
    fields: [
      amount("revenue", statementLines.sales),
      amount("costOfSales", statementLines.costOfSales),
      amount("grossProfit", text("Gross profit", "مجمل الربح")),
      amount("operatingExpenses", statementLines.operatingExpenses),
      amount("operatingProfit", text("Operating profit", "الربح التشغيلي")),
      amount("netProfit", text("Net profit", "صافي الربح")),
    ],
  },
  "build-financial-position": {
    title: text("Prepare the statement of financial position", "أعدّ قائمة المركز المالي"),
    briefing: text("Prepare the position at month-end using the same balances and period profit. No dividends or other equity movements occurred.", "أعدّ المركز المالي في نهاية الشهر باستخدام الأرصدة نفسها وربح الفترة. لا توجد توزيعات أو حركات أخرى على حقوق الملكية."),
    hint: text("Equipment is reported net of accumulated depreciation. Add net profit to opening retained earnings and keep the long-term loan separate from current liabilities.", "اعرض المعدات صافية من مجمع الإهلاك. أضف صافي الربح إلى الأرباح المحتجزة أول الفترة وافصل القرض طويل الأجل عن الالتزامات المتداولة."),
    explanation: text("Assets and liabilities plus equity both equal 190,000 EGP. Ending retained earnings are 30,000 EGP, made up of 10,000 opening earnings and 20,000 profit.", "الأصول والالتزامات مضافًا إليها حقوق الملكية كلاهما 190,000 جنيه. الأرباح المحتجزة آخر الفترة 30,000 جنيه، منها 10,000 رصيد أول الفترة و20,000 صافي الربح."),
    fields: [
      amount("currentAssets", statementLines.currentAssets),
      amount("nonCurrentAssets", statementLines.nonCurrentAssets),
      amount("currentLiabilities", statementLines.currentLiabilities),
      amount("nonCurrentLiabilities", statementLines.nonCurrentLiabilities),
      amount("equity", text("Closing equity", "حقوق الملكية آخر الفترة")),
      amount("assets", text("Total assets", "إجمالي الأصول")),
      amount("liabilitiesAndEquity", text("Total liabilities and equity", "إجمالي الالتزامات وحقوق الملكية")),
    ],
  },
  "review-statements": {
    title: text("Review and correct the draft", "راجع وصحّح المسودة"),
    briefing: text("The draft misses receivables, lists the loan as current, uses equipment at cost, reports gross profit of 75,000 and leaves profit out of equity. Enter the corrected lines and totals.", "المسودة أغفلت العملاء وصنّفت القرض كمتداول وعرضت المعدات بالتكلفة وسجّلت مجمل الربح 75,000 ولم تضف الربح لحقوق الملكية. أدخل البنود والإجماليات الصحيحة."),
    hint: text("Trace each correction to the same adjusted trial balance and compare the two statement totals. A balanced draft can still contain a classification error.", "ارجع لكل تصحيح في ميزان المراجعة المعدّل نفسه وقارن إجمالي الطرفين. قد تتوازن المسودة رغم وجود خطأ تصنيف."),
    explanation: text("The review restores the missing balance, maturity classification, asset valuation, gross profit and the effect of profit on equity. The corrected position balances.", "المراجعة صححت الرصيد الناقص واستحقاق القرض وقيمة الأصل ومجمل الربح وأثر الربح على حقوق الملكية. القائمة المصححة متوازنة."),
    fields: [
      amount("currentAssets", text("Current assets · draft 90,000", "الأصول المتداولة · المسودة 90,000")),
      { id: "loan-line", label: text("Loan line · draft current liabilities", "بند القرض · المسودة التزامات متداولة"), expected: "nonCurrentLiabilities", options: { currentLiabilities: statementLines.currentLiabilities, nonCurrentLiabilities: statementLines.nonCurrentLiabilities } },
      amount("nonCurrentAssets", text("Non-current assets · draft 100,000", "الأصول غير المتداولة · المسودة 100,000")),
      amount("grossProfit", text("Gross profit · draft 75,000", "مجمل الربح · المسودة 75,000")),
      amount("equity", text("Closing equity · draft 90,000", "حقوق الملكية · المسودة 90,000")),
      amount("assets", text("Corrected total assets", "إجمالي الأصول المصحح")),
      amount("liabilitiesAndEquity", text("Corrected total liabilities and equity", "إجمالي الالتزامات وحقوق الملكية المصحح")),
    ],
  },
};

export function canonicalStatementIds(ids: readonly string[]) {
  const accepted = new Set(ids);
  return statementMissionIds.filter((id) => accepted.has(id));
}

export function nextStatementMission(ids: readonly string[]) {
  return statementMissionIds.find((id) => !ids.includes(id));
}

export function gradeStatements(
  mission: StatementMissionId,
  answers: Readonly<Record<string, string | number>>,
) {
  const fields = statementMissions[mission].fields;
  const incorrect = fields.filter((field) => answers[field.id] !== field.expected);
  return {
    correct: incorrect.length === 0 && Object.keys(answers).length === fields.length,
    incorrect: incorrect.map((field) => field.id),
  };
}
