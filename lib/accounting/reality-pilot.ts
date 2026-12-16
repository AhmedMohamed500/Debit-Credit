import { accountByCode } from "./account-city-pilot";
import { accountTreatmentPending, words, type Bilingual, type Source } from "./account-content-assurance";
import { gradeWorkbench, ledgerImpact, type AccountingCase, type Line } from "./workbench";

export const realityStorageKey = "debit-credit-guest-accounting-reality-v1";
export const realityAccounts = ["1110", "1200", "2100", "2123", "3100", "4200", "2300", "5210"] as const;
export type RealityMode = "guided" | "independent";
export type RealityRun = { posted: number; revealed: boolean };
export type RealitySave = Record<RealityMode, RealityRun>;
type Metric = "bank" | "inventory" | "payables" | "contract" | "capital" | "revenue" | "profit";
type Art = "office" | "warehouse" | "bank" | "treasury" | "billing";

type RealityEvent = AccountingCase & {
  art: Art;
  location: Bilingual;
  action: Bilingual;
  document: Bilingual;
  ref: string;
  metric: Metric;
  misconception: Bilingual;
};

function event(
  id: string, art: Art, source: Source, ref: string, amount: number,
  debit: string, credit: string, metric: Metric,
  copy: Pick<RealityEvent, "location" | "title" | "action" | "document" | "evidence" | "reason" | "misconception">,
): RealityEvent {
  return {
    id, art, source, ref, metric, ...copy, accounts: [debit, credit], choice: "post",
    entries: [{ code: debit, side: "debit", amount }, { code: credit, side: "credit", amount }],
    missing: words("The supporting document is available.", "المستند المؤيد متاح."),
  };
}

export const realityEvents = [
  event("capital", "office", "framework", "CAP-001", 100000, "1110", "3100", "profit", {
    location: words("Accounting office", "مكتب الحسابات"),
    title: words("Fund the company", "موّل الشركة"),
    action: words("Receive the owner's transfer", "استلم تحويل المالك"),
    document: words("Bank advice and owner resolution", "إشعار البنك وقرار المالك"),
    evidence: words("The bank credited EGP 100,000. The owner signed it as a permanent contribution with no repayment obligation.", "البنك أضاف ١٠٠٬٠٠٠ جنيه. قرار المالك يثبت إن المبلغ مساهمة دائمة في رأس المال ومفيش التزام بردّه."),
    reason: words("Bank increases as an asset and capital increases as equity. Profit stays the same.", "البنك زاد كأصل ورأس المال زاد ضمن حقوق الملكية. الربح ما اتغيّرش."),
    misconception: words("Money from the owner is not a sale. Treating this contribution as revenue overstates profit. A loan would require repayment terms.", "فلوس المالك هنا تمويل. لو سجلتها إيراد هتضخّم الربح، والقرض يحتاج اتفاق يلزم الشركة بالسداد."),
  }),
  event("receive", "warehouse", "inventory", "GRN-014", 15000, "1200", "2100", "inventory", {
    location: words("Warehouse and suppliers", "المخزن والموردون"),
    title: words("Receive the first delivery", "استلم أول شحنة"),
    action: words("Accept the delivery", "أكّد استلام الشحنة"),
    document: words("Signed goods receipt and supplier invoice", "إذن استلام موقّع وفاتورة المورد"),
    evidence: words("The warehouse accepted 30 units at EGP 500 each and the company obtained control. The invoice is due later.", "المخزن قبل ٣٠ وحدة بـ٥٠٠ جنيه للوحدة، والسيطرة انتقلت للشركة. الفاتورة هتتسدد بعدين."),
    reason: words("The delivery raises inventory by EGP 15,000 and creates an equal supplier liability. Bank is unchanged.", "الاستلام زوّد المخزون بـ١٥٬٠٠٠ جنيه وأنشأ التزام للمورد بنفس القيمة. البنك ما اتغيّرش."),
    misconception: words("The goods are on hand and unpaid. Booking a bank payment understates cash, and charging an expense now bypasses inventory.", "البضاعة موجودة ولسه ما اتدفعتش. تسجيل سداد من البنك يقلّل رصيده غلط، وتحميلها مصروف دلوقتي يتجاهل المخزون."),
  }),
  event("pay", "bank", "framework", "PAY-016", 5000, "2100", "1110", "payables", {
    location: words("Bank", "البنك"),
    title: words("Settle part of the invoice", "سدّد جزء من الفاتورة"),
    action: words("Send the supplier payment", "نفّذ التحويل للمورد"),
    document: words("Bank transfer receipt", "إيصال التحويل البنكي"),
    evidence: words("The bank sent EGP 5,000 against the recorded warehouse invoice GRN-014. No new goods, services or discount.", "البنك حوّل ٥٬٠٠٠ جنيه على فاتورة الشحنة المسجلة GRN-014. مفيش بضاعة أو خدمة جديدة ولا خصم."),
    reason: words("Bank and the existing supplier liability both decrease. The payment creates no new expense.", "البنك ومديونية المورد القائمة قلّوا. السداد ما أنشأش مصروف جديد."),
    misconception: words("Charging an expense on settlement understates profit and leaves too much owing to the supplier.", "تحميل السداد كمصروف يقلّل الربح غلط ويسيب رصيد المورد أعلى من المطلوب."),
  }),
  event("advance", "treasury", "revenue", "ADV-022", 6000, "1110", "2123", "contract", {
    location: words("Customer desk", "مكتب العملاء"),
    title: words("Receive a customer advance", "استلم دفعة من العميل"),
    action: words("Accept the bank receipt", "أكّد استلام الدفعة"),
    document: words("Service contract and bank advice", "عقد الخدمات وإشعار البنك"),
    evidence: words("The customer paid EGP 6,000 for two separately priced services at EGP 3,000 each. Neither has started.", "العميل دفع ٦٬٠٠٠ جنيه لخدمتين منفصلتين، كل خدمة مخصص لها ٣٬٠٠٠ جنيه. لسه ولا واحدة بدأت."),
    reason: words("Bank increases and a contract liability records the services the company owes. No revenue is earned yet.", "البنك زاد، والتزام العقد بيمثّل الخدمات اللي لسه على الشركة. مفيش إيراد مكتسب لسه."),
    misconception: words("Cash receipt precedes performance. Crediting revenue now overstates profit and understates what the company owes the customer.", "القبض حصل قبل تنفيذ الخدمة. تسجيله إيراد دلوقتي يزوّد الربح غلط ويقلّل الالتزام تجاه العميل."),
  }),
  event("complete", "billing", "revenue", "SVC-023", 3000, "2123", "4200", "revenue", {
    location: words("Service operations", "قسم الخدمات"),
    title: words("Deliver the first service", "سلّم أول خدمة"),
    action: words("Confirm the signed handover", "أكّد التسليم الموقّع"),
    document: words("Customer acceptance report", "محضر قبول العميل"),
    evidence: words("The customer accepted the completed first service allocated EGP 3,000. The second remains due. Payment was received earlier.", "العميل وقّع قبول الخدمة الأولى بعد تنفيذها، والمخصص لها ٣٬٠٠٠ جنيه. الخدمة التانية لسه مطلوبة. الدفعة اتقبضت قبل كده."),
    reason: words("Recognize the first service’s revenue and release its share of the contract liability. The second service stays a liability.", "أثبت إيراد الخدمة الأولى وخفّض التزام العقد بنصيبها. نصيب الخدمة التانية يفضل التزام."),
    misconception: words("There is no new bank receipt. Posting both services now would recognize revenue before the second service is performed.", "مفيش قبض جديد من البنك. إثبات الخدمتين دلوقتي يسجّل إيراد التانية قبل تنفيذها."),
  }),
] as const;

export function readRealityRun(value: unknown): RealityRun {
  const run = value as Partial<RealityRun> | null;
  const posted = typeof run?.posted === "number" && Number.isInteger(run.posted) &&
    run.posted >= 0 && run.posted <= realityEvents.length ? run.posted : 0;
  return { posted, revealed: posted < realityEvents.length && run?.revealed === true };
}

export function projectReality(posted: number, hypothetical: Line[] = []) {
  const journal = realityEvents.slice(0, posted).flatMap(({ entries }) => entries);
  const { rows, totals } = ledgerImpact([], [...journal, ...hypothetical]);
  const balance = (code: string, normalSign = 1) => (normalSign * (rows.find((row) => row.code === code)?.closing ?? 0)) || 0;
  const trial = rows.reduce((sum, row) => ({
    debit: sum.debit + Math.max(row.closing, 0), credit: sum.credit + Math.max(-row.closing, 0),
  }), { debit: 0, credit: 0 });
  const measures: Record<Metric, number> = {
    bank: balance("1110"), inventory: balance("1200"), payables: balance("2100", -1),
    contract: balance("2123", -1), capital: balance("3100", -1), revenue: totals.revenue, profit: totals.profit,
  };
  return { journal, rows, totals, trial, measures };
}

export function submitReality(run: RealityRun, index: number, mode: RealityMode, lines: Line[], prediction?: number) {
  const current = realityEvents[index];
  if (index !== run.posted || !current || !run.revealed) return { status: "closed" } as const;
  if (current.entries.some(({ code }) => !accountByCode.has(code) || accountTreatmentPending(code))) {
    return { status: "closed" } as const;
  }
  const next = { posted: index + 1, revealed: false };
  if (mode === "guided") return { status: "correct", next } as const;
  if (lines.length !== 2 || lines[0].code === lines[1].code ||
      lines.some(({ code }) => !realityAccounts.some((account) => account === code) || accountTreatmentPending(code))) {
    return { status: "amount" } as const;
  }
  const result = gradeWorkbench(current, "post", lines);
  if (result === "treatment") return { status: result, hypothetical: projectReality(run.posted, lines) } as const;
  if (result !== "correct") return { status: result } as const;
  if (projectReality(next.posted).measures[current.metric] !== prediction) return { status: "prediction" } as const;
  return { status: result, next } as const;
}
