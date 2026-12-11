import { accountByCode } from "./account-city-pilot";
import { words, type Bilingual, type Source } from "./account-content-assurance";
import { extraDecisionCases } from "./decision-cases";

export type Line = { code: string; side: "debit" | "credit"; amount: number };
export type Decision = "post" | "hold" | "correct" | "review-estimate" | "reject" | "escalate";
export type AccountingCase = {
  id: string;
  accounts: string[];
  focus?: string[];
  reverse?: { choices: Bilingual[]; correct: number };
  title: Bilingual;
  evidence: Bilingual;
  missing: Bilingual;
  reason: Bilingual;
  choice: Decision;
  source: Source;
  entries: Line[];
  alternatives?: Line[][];
  opening?: Line[];
};

const debit = (code: string, amount: number): Line => ({ code, amount, side: "debit" });
const credit = (code: string, amount: number): Line => ({ code, amount, side: "credit" });
export const originalWorkbenchCases: AccountingCase[] = [
  {
    id: "landed-cost", accounts: ["1200", "2100", "5020", "5030"],
    title: words("Receive an imported batch", "استلام شحنة مستوردة"),
    evidence: words("100 units received and controlled. Invoice EGP 20,000 less a 2,000 trade discount. Import duty 1,500 is non-recoverable. Inbound freight 500 is directly attributable. Customs confirms a separate recoverable tax amount of 2,400. Supplier is unpaid. All other amounts were paid together by bank. Perpetual inventory.", "استُلمت ١٠٠ وحدة وانتقلت السيطرة. فاتورة ٢٠٬٠٠٠ جنيه ناقص خصم تجاري ٢٬٠٠٠. رسوم استيراد غير مستردة ١٬٥٠٠ ونقل مباشر وارد ٥٠٠. المستند يؤكد ضريبة منفصلة قابلة للاسترداد ٢٬٤٠٠. لم يُدفع للمورد، وباقي المبالغ دُفعت معًا من البنك. الجرد مستمر."),
    missing: words("Purchase order, receipt, customs and payment evidence are complete.", "أمر الشراء والاستلام والبيان الجمركي وإثبات الدفع مكتملة."),
    reason: words("Inventory includes net consideration, duty and direct inbound freight. The recoverable tax is a separate asset. No statutory rate was calculated.", "التكلفة تشمل صافي ثمن البضاعة والرسوم والنقل الوارد. الضريبة القابلة للاسترداد أصل مستقل. مبلغ الضريبة معطى تدريبي."),
    choice: "post", source: "inventory", entries: [debit("1200", 20000), debit("1151", 2400), credit("2100", 18000), credit("1110", 4400)],
    opening: [debit("1110", 25000), credit("3100", 25000)],
  },
  {
    id: "buy-periodic", accounts: ["1200", "2100", "5000", "5020", "5030"],
    title: words("Record a domestic batch under periodic inventory", "سجّل دفعة محلية في الجرد الدوري"),
    evidence: words("An approved local resale batch was received on credit for EGP 9,000. Use the Purchases control account until period end. The case excludes tax.", "استُلمت دفعة بضاعة محلية لإعادة البيع بالأجل بمبلغ ٩٬٠٠٠ جنيه. استخدم حساب المشتريات حتى نهاية الفترة. الحالة لا تشمل ضريبة."),
    missing: words("Purchase order, goods receipt and invoice agree.", "أمر الشراء وإذن الاستلام والفاتورة متطابقة."),
    reason: words("Purchases collects the cost pending period-end measurement. The payable is recognized at receipt.", "المشتريات تجمّع التكلفة حتى قياسها في نهاية الفترة. الالتزام يُثبت عند الاستلام."),
    choice: "post", source: "inventory", entries: [debit("5000", 9000), credit("2100", 9000)],
  },
  {
    id: "unsupported-invoice", accounts: ["2100", "1200", "5020", "5030"],
    title: words("Investigate a supplier invoice", "حقّق في فاتورة مورد"),
    evidence: words("An EGP 18,000 invoice matches an approved order. The contract passes control at warehouse acceptance and payment is not yet due. Receiving cannot confirm delivery.", "فاتورة بـ١٨٬٠٠٠ جنيه تطابق أمرًا معتمدًا. السيطرة تنتقل عند قبول المخزن والسداد لسه غير مستحق. المخزن لم يؤكد التسليم."),
    missing: words("A signed receiving report, or independent evidence confirming warehouse acceptance, is missing.", "إذن استلام موقع أو دليل مستقل على قبول المخزن غير متاح."),
    reason: words("The invoice alone does not establish control or an obligation under these facts. Request dated receiving evidence and investigate cut-off.", "الفاتورة وحدها لا تثبت السيطرة أو الالتزام في الحالة دي. اطلب دليل استلام مؤرخ وراجع القطع."),
    choice: "hold", source: "inventory", entries: [],
  },
  {
    id: "return-before-payment", accounts: ["1200", "2100", "5001"],
    title: words("Return unopened stock to a supplier", "رد بضاعة غير مفتوحة إلى المورد"),
    evidence: words("Ten of 100 units from a single lot are returned at carrying cost of EGP 90 each. The supplier issues a matching credit note. Initial payable was EGP 9,000 and remains unpaid. Perpetual inventory, no tax in this exercise.", "رُدت ١٠ وحدات من ١٠٠ وحدة من دفعة واحدة بتكلفة دفترية ٩٠ جنيه للوحدة. أصدر المورد إشعار خصم مطابق. الرصيد الأصلي ٩٬٠٠٠ جنيه ولم يُسدد. الجرد مستمر والحالة دون ضريبة."),
    missing: words("The dispatch record and supplier credit note agree.", "إذن الرد وإشعار خصم المورد متطابقان."),
    reason: words("The supplier obligation and carrying amount both decrease by ten units times EGP 90. There is no cash or sales revenue movement.", "ينخفض التزام المورد والمخزون بقيمة ١٠ وحدات × ٩٠ جنيهًا. لا توجد حركة نقدية أو إيراد مبيعات."),
    choice: "post", source: "inventory", entries: [debit("2100", 900), credit("1200", 900)],
    opening: [debit("1200", 9000), credit("2100", 9000)],
  },
  {
    id: "supplier-advance", accounts: ["2100", "1131", "1110"],
    title: words("Pay before delivery", "ادفع قبل استلام البضاعة"),
    evidence: words("Pay EGP 5,000 under a purchase contract giving the company a right to future delivery. No goods have been received and no supplier payable exists. No tax in the exercise.", "ادفع ٥٬٠٠٠ جنيه بموجب عقد شراء يعطي المنشأة حقًا في توريد لاحق. لا توجد بضاعة مستلمة أو مديونية مُثبتة للمورد. الحالة دون ضريبة."),
    missing: words("The bank receipt and signed advance terms are in the file.", "إثبات البنك وشروط الدفعة المقدمة الموقعة في الملف."),
    reason: words("The payment acquires a right to future goods. Record an advance asset until goods are received or the right is otherwise settled.", "الدفع بيكوّن حقًا في بضاعة لاحقة. أثبت دفعة مقدمة كأصل حتى الاستلام أو تسوية الحق."),
    choice: "post", source: "inventory", entries: [debit("1131", 5000), credit("1110", 5000)],
    opening: [debit("1110", 20000), credit("3100", 20000)],
  },
  {
    id: "receipt-without-invoice", accounts: ["2100", "1200", "2210"],
    title: words("Recognize goods received before the invoice", "أثبت بضاعة مستلمة قبل الفاتورة"),
    evidence: words("The signed receiving report confirms 40 units accepted today, control transferred and the contract fixes the price at EGP 200 per unit, payable later. The invoice will arrive next month. This company uses Inventory and its accrued-expenses control account for uninvoiced receipts. No tax.", "إذن الاستلام الموقع يؤكد قبول ٤٠ وحدة النهارده وانتقال السيطرة. السعر المثبت بالعقد ٢٠٠ جنيه للوحدة، والدفع لاحقًا. الفاتورة ستصل الشهر القادم. سياسة الحالة تسجل البضاعة المستلمة غير المفوترة في المخزون ومراقبة المستحقات. الحالة دون ضريبة."),
    missing: words("The supplier invoice is pending. Acceptance and contracted pricing are already supported.", "الفاتورة لسه ما وصلتش، لكن القبول والسعر التعاقدي مؤيدان."),
    reason: words("Recognition follows receipt and the supported obligation. Accrue EGP 8,000 and match the invoice later without posting the purchase twice.", "الاعتراف يتبع الاستلام والالتزام المؤيد. أثبت ٨٬٠٠٠ مستحقات وطابق الفاتورة لاحقًا من غير تكرار الشراء."),
    choice: "post", source: "inventory", entries: [debit("1200", 8000), credit("2210", 8000)],
  },
  {
    id: "supplier-partial-payment", accounts: ["2100", "1110"],
    title: words("Allocate a part payment to the supplier", "خصّص سدادًا جزئيًا للمورد"),
    evidence: words("The bank paid EGP 3,000 against one posted supplier invoice of EGP 9,000. The remittance specifies that invoice and no discount was granted.", "البنك دفع ٣٬٠٠٠ جنيه على فاتورة مورد مسجلة بـ٩٬٠٠٠. إشعار السداد يحدد الفاتورة ولا يوجد خصم."),
    missing: words("The payable subledger and bank remittance agree.", "أستاذ المورد وإشعار السداد متطابقان."),
    reason: words("Settle part of the existing payable. EGP 6,000 remains open and there is no new expense or stock movement.", "خفّض الالتزام المثبت جزئيًا. يظل ٦٬٠٠٠ جنيه مستحقًا بدون مصروف جديد أو حركة مخزون."),
    choice: "post", source: "financial", entries: [debit("2100", 3000), credit("1110", 3000)],
    opening: [debit("1110", 10000), debit("1200", 9000), credit("2100", 9000), credit("3100", 10000)],
  },
  {
    id: "duplicate-invoice", accounts: ["2100", "1200"],
    title: words("Investigate a duplicate import", "حقّق في فاتورة اتسجلت من مصدرين"),
    evidence: words("The same supplier invoice, reference and amount are already posted against the only goods receipt. The emailed copy arrives in a second intake batch.", "فاتورة المورد بنفس المرجع والمبلغ مُثبتة بالفعل على إذن الاستلام الوحيد. نسخة الإيميل وصلت في دفعة مستندات تانية."),
    missing: words("The ledger posting and single receipt are available. Confirm an independent second delivery before adding any liability.", "القيد وإذن الاستلام الوحيد متاحان. تحقّق من وجود توريد مستقل تاني قبل أي التزام إضافي."),
    reason: words("Hold the duplicate from posting and link it to the original. Matching document numbers and a single receipt support one liability.", "أوقف ترحيل النسخة واربطها بالأصل. نفس أرقام المستندات وإذن واحد تدعم التزامًا واحدًا."),
    choice: "hold", source: "inventory", entries: [],
  },
  {
    id: "perpetual-sale", accounts: ["1200", "4100", "5010", "1120"],
    title: words("Post the sale and release the stock", "سجّل البيع وخروج المخزون"),
    evidence: words("Control over 25 units transfers today. The customer owes EGP 10,000 unconditionally. The stock card shows EGP 240 per unit. Use perpetual inventory. No tax in this case.", "انتقلت السيطرة على ٢٥ وحدة النهارده. للمنشأة حق غير مشروط في ١٠٬٠٠٠ جنيه على العميل. بطاقة الصنف تبين ٢٤٠ جنيهًا للوحدة. الجرد مستمر. الحالة دون ضريبة."),
    missing: words("Signed delivery and the costed stock card are present.", "إثبات التسليم الموقع وبطاقة الصنف المسعّرة موجودان."),
    reason: words("Recognize the unconditional receivable and sales revenue. At the same time charge EGP 6,000 to cost of sales and remove it from inventory.", "أثبت حق العملاء وإيراد البيع. حمّل ٦٬٠٠٠ على تكلفة المبيعات وأخرجها من المخزون في نفس الفترة."),
    choice: "post", source: "inventory", entries: [debit("1120", 10000), credit("4100", 10000), debit("5010", 6000), credit("1200", 6000)],
    opening: [debit("1200", 12000), credit("2100", 12000)],
  },
  {
    id: "advance-before-service", accounts: ["1110", "1120", "2121", "2123", "4200"],
    title: words("Identify a customer advance", "حدّد معالجة دفعة العميل"),
    evidence: words("Bank received EGP 10,000 today for future installation. A qualifying service contract is in effect and no work has started.", "البنك قبض ١٠٬٠٠٠ جنيه النهارده مقابل تركيب سيتم مستقبلًا. العقد مستوفٍ لشروط الاعتراف ولم يبدأ العمل."),
    missing: words("Bank advice and executed contract are available. Service acceptance is not yet expected.", "إشعار البنك والعقد النافذ متاحان. قبول الخدمة لم يحن بعد."),
    reason: words("The company owes performance under the contract. The bank receipt creates a contract liability until the service is transferred.", "على المنشأة التزام أداء. المقبوض يكوّن التزام عقد حتى تقديم الخدمة."),
    choice: "post", source: "revenue", entries: [debit("1110", 10000), credit("2123", 10000)],
  },
  {
    id: "service-completed", accounts: ["1120", "1128", "2121", "2123", "4200"],
    title: words("Transfer a prepaid service", "أثبت خدمة كانت مدفوعة مقدمًا"),
    evidence: words("A previously prepaid EGP 10,000 service, recognized at a point in time, has now been performed and accepted in full. No additional amount is due.", "خدمة بـ١٠٬٠٠٠ جنيه مدفوعة مقدمًا ويُعترف بها في نقطة زمنية، اتنفّذت واتقبلت بالكامل. لا يوجد مبلغ إضافي مستحق."),
    missing: words("Acceptance report and the original advance are in the file.", "محضر القبول وحركة الدفعة الأصلية موجودان."),
    reason: words("The performance obligation is satisfied. Release the existing liability to revenue. Cash was received earlier.", "تم الوفاء بالتزام الأداء. حوّل الالتزام القائم إلى إيراد. النقدية اتقبضت من قبل."),
    choice: "post", source: "revenue", entries: [debit("2123", 10000), credit("4200", 10000)],
    opening: [debit("1110", 10000), credit("2123", 10000)],
  },
  {
    id: "asset-installation", accounts: ["1300", "1380", "1390", "5300", "1110"],
    title: words("Separate installation and staff training", "افصل التركيب عن تدريب العاملين"),
    evidence: words("The company controls new machinery with probable future benefits and reliable costs. It transfers EGP 48,000 for the machinery, 2,000 for necessary installation and 3,000 for staff training from its bank account. The machinery is still being installed.", "المنشأة تسيطر على آلة جديدة ذات منافع محتملة وتكاليف موثوقة. دفعت من الحساب البنكي ٤٨٬٠٠٠ للآلة و٢٬٠٠٠ للتركيب اللازم و٣٬٠٠٠ لتدريب العاملين. الآلة ما زالت قيد التركيب."),
    missing: words("Invoice, installation contract and training invoice are available. The ready-for-use certificate has not been issued.", "فاتورة الآلة وعقد التركيب وفاتورة التدريب موجودة. محضر الجاهزية لم يصدر."),
    reason: words("Machinery and necessary installation cost EGP 50,000. Training is a period expense. Depreciation starts when available for use.", "تكلفة الآلة والتركيب اللازم ٥٠٬٠٠٠. التدريب مصروف فترة. الإهلاك يبدأ عند الجاهزية للاستخدام."),
    choice: "post", source: "ppe", entries: [debit("1380", 50000), debit("5231", 3000), credit("1110", 53000)],
    opening: [debit("1110", 60000), credit("3100", 60000)],
  },
  {
    id: "depreciation-estimate", accounts: ["1300", "1390", "5300", "5910"],
    title: words("Reassess useful life", "راجع العمر الإنتاجي"),
    evidence: words("A new condition report supports an estimated remaining life of three years instead of four. Opening cost is EGP 50,000, accumulated depreciation 20,000, revised residual value zero. Straight line, full year, no impairment indicator.", "تقرير حالة جديد يدعم عمرًا متبقيًا ٣ سنين بدل ٤. التكلفة الافتتاحية ٥٠٬٠٠٠ ومجمع الإهلاك ٢٠٬٠٠٠ والقيمة التخريدية المعدلة صفر. القسط الثابت لسنة كاملة ولا توجد علامة اضمحلال."),
    missing: words("The signed condition report is new evidence. The original estimate used the information available at the time.", "تقرير الحالة الموقع دليل جديد. التقدير الأصلي استخدم المعلومات المتاحة وقتها."),
    reason: words("Apply the new remaining life prospectively. EGP 30,000 carrying amount over three years yields EGP 10,000 for this year.", "طبّق العمر المتبقي الجديد مستقبلًا. ٣٠٬٠٠٠ قيمة دفترية على ٣ سنوات ينتج ١٠٬٠٠٠ إهلاك السنة."),
    choice: "review-estimate", source: "errors", entries: [debit("5300", 10000), credit("1390", 10000)],
    opening: [debit("1300", 50000), credit("1390", 20000), credit("3100", 30000)],
  },
  {
    id: "prior-year-omission", accounts: ["5910", "3150", "2210", "2100"],
    title: words("Find a material omission in issued statements", "اكتشف إغفالًا جوهريًا في قوائم صادرة"),
    evidence: words("Before last year's statements were authorised, an invoice for consumed utilities of EGP 12,000 was available and omitted. It is unpaid. The company can restate the comparative period. Ignore tax effects in this exercise. Enter the current opening-ledger adjustment.", "فاتورة مرافق مستهلكة بقيمة ١٢٬٠٠٠ كانت متاحة قبل اعتماد قوائم السنة السابقة ولم تُثبت. المبلغ ما زال غير مدفوع وإعادة عرض المقارنة ممكنة. تجاهل الأثر الضريبي في التمرين. أدخل تسوية افتتاح الدفاتر الحالية."),
    missing: words("The dated invoice and prior approval date are confirmed.", "تاريخ الفاتورة واعتماد القوائم السابق مؤكدان."),
    reason: words("Restate comparative prior-year expense and the payable. In current opening books adjust retained earnings and the outstanding payable. Disclose the correction. This is not a current-year expense.", "أعد عرض مصروف السنة السابقة والالتزام في المقارنة. في افتتاح الدفاتر الحالية عدّل الأرباح المحتجزة والمبلغ المستحق. أفصح عن التصحيح."),
    choice: "correct", source: "errors", entries: [debit("3150", 12000), credit("2100", 12000)],
    opening: [debit("1110", 40000), credit("3150", 40000)],
  },
  {
    id: "payroll-accrual", accounts: ["5200", "2211"],
    title: words("Reconcile an approved payroll", "طابق مسير رواتب معتمد"),
    evidence: words("This fictional payroll register already shows gross wages EGP 20,000, income tax withheld 1,000, employee social insurance withheld 1,500 and employer social insurance 2,000. Staff provided the service this month. Nothing has been paid. Use the given amounts and record both employee and employer costs.", "مسير الرواتب الافتراضي المعتمد يبيّن إجمالي أجور ٢٠٬٠٠٠، وضريبة محتجزة ١٬٠٠٠، وحصة عامل في التأمينات محتجزة ١٬٥٠٠، وحصة صاحب عمل ٢٬٠٠٠. العاملون قدموا الخدمة الشهر ده، ولم يُدفع شيء. استخدم المبالغ المعطاة وأثبت تكلفة العامل وصاحب العمل."),
    missing: words("The signed payroll bridge supplies all amounts. The exercise does not calculate Egyptian statutory amounts.", "المسير الموقع يحدد كل المبالغ. التمرين لا يحسب الالتزامات القانونية المصرية."),
    reason: words("Recognize gross wages and employer contributions separately. Net wages payable are EGP 17,500. Tax payable is EGP 1,000 and insurance payable includes both shares, EGP 3,500.", "أثبت إجمالي الأجور وحصة صاحب العمل كتكلفتين مستقلتين. صافي الأجور المستحقة ١٧٬٥٠٠. الضريبة المحتجزة ١٬٠٠٠ والتأمينات المستحقة تضم الحصتين بإجمالي ٣٬٥٠٠."),
    choice: "post", source: "staff",
    entries: [debit("5200", 20000), debit("5221", 2000), credit("2211", 17500), credit("2203", 1000), credit("2204", 3500)],
  },
];
export const workbenchCases = [...originalWorkbenchCases, ...extraDecisionCases];

export function casesForAccount(code: string) {
  return workbenchCases.filter((item) => item.accounts.includes(code));
}

function entryKey(line: Line) {
  return `${line.code}:${line.side}`;
}

export function needsJournal(choice: Decision | "") {
  return choice === "post" || choice === "correct" || choice === "review-estimate";
}

function totalsBySide(lines: Line[]) {
  const amounts = new Map<string, number>();
  for (const line of lines) {
    const key = entryKey(line);
    amounts.set(key, (amounts.get(key) ?? 0) + line.amount);
  }
  return amounts;
}

export function gradeWorkbench(scenario: AccountingCase, choice: Decision | "", entries: Line[]) {
  if (choice !== scenario.choice) return "decision";
  if (entries.length > 8 || entries.some((entry) => !accountByCode.has(entry.code) ||
      (entry.side !== "debit" && entry.side !== "credit") || !Number.isSafeInteger(entry.amount) ||
      entry.amount <= 0 || entry.amount > 999999999))
    return "amount";
  const balance = entries.reduce((sum, entry) => sum + (entry.side === "debit" ? entry.amount : -entry.amount), 0);
  if (balance !== 0) return "unbalanced";
  const actual = totalsBySide(entries);
  const matches = [scenario.entries, ...(scenario.alternatives ?? [])].some((lines) => {
    const expected = totalsBySide(lines);
    return actual.size === expected.size && [...actual].every(([key, amount]) => expected.get(key) === amount);
  });
  return matches ? "correct" : "treatment";
}

const purchases = new Set(["5000", "5001", "5020", "5030"]);
export function ledgerImpact(opening: Line[], entries: Line[]) {
  const totals = { assets: 0, liabilities: 0, equity: 0, revenue: 0, expenses: 0, cash: 0, profit: 0, purchases: 0 };
  const posted = new Map<string, { code: string; opening: number; debit: number; credit: number; closing: number }>();
  for (const [isOpening, lines] of [[true, opening], [false, entries]] as const) {
    for (const { code, side, amount } of lines) {
      const account = accountByCode.get(code)!;
      const signed = side === "debit" ? amount : -amount;
      const normalized = account.normalEn === "Debit" ? signed : -signed;
      const row = posted.get(code) ?? { code, opening: 0, debit: 0, credit: 0, closing: 0 };
      if (isOpening) row.opening += signed;
      else {
        row[side] += amount;
        const category = code === "1390" ? "assets" : account.category;
        if (purchases.has(code)) totals.purchases += signed;
        else if (category !== "contra") totals[category] += code === "1390" ? -normalized : normalized;
        if (["1100", "1101", "1110", "1111"].includes(code)) totals.cash += signed;
      }
      row.closing += signed;
      posted.set(code, row);
    }
  }
  totals.profit = totals.revenue - totals.expenses;
  totals.equity += totals.profit;
  return { totals, rows: [...posted.values()] };
}
