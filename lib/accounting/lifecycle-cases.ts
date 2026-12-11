import { words } from "./account-content-assurance";
import type { AccountingCase, Line } from "./workbench";

type Entry = [string, number, string];
const entry = ([debit, amount, credit]: Entry): Line[] => [
  { code: debit, side: "debit", amount }, { code: credit, side: "credit", amount },
];

export type Lifecycle = {
  id: string;
  code: string;
  title: AccountingCase["title"];
  opening: Line[];
  stages: AccountingCase[];
};

export function caseEvent(
  id: string, accounts: string[], source: AccountingCase["source"], title: [string, string],
  evidence: [string, string], document: [string, string], reason: [string, string], entries: Entry[],
  choice: AccountingCase["choice"] = "post",
): AccountingCase {
  return { id, accounts, source, title: words(...title), evidence: words(...evidence),
    missing: words(...document), reason: words(...reason), choice, entries: entries.flatMap(entry) };
}
const event = caseEvent;

export const lifecycles: Lifecycle[] = [
  {
    id: "insurance", code: "1141", title: words("Prepaid insurance", "التأمين المدفوع مقدمًا"), opening: entry(["1110", 20000, "3100"]),
    stages: [
      event("insurance-payment", ["1141"], "framework", ["1 Jan · Pay the annual policy", "١ يناير · ادفع الوثيقة السنوية"],
        ["Pay EGP 12,000 from bank on 1 January for coverage through 31 December. Benefits are consumed evenly under this policy.",
          "ادفع ١٢٬٠٠٠ جنيه من البنك في ١ يناير لتغطية حتى ٣١ ديسمبر. منفعة الوثيقة دي تُستهلك بالتساوي."],
        ["Read the coverage schedule and bank debit notice.", "راجع جدول التغطية وإشعار خصم البنك."],
        ["At payment the entity controls the right to future cover. The policy is a prepayment before any cover has been consumed.",
          "وقت الدفع المنشأة لها حق في تغطية مستقبلية. أثبت المدفوع مقدمًا قبل استهلاك التغطية."], [["1141",12000,"1110"]]),
      event("insurance-january", ["1141","5140"], "framework", ["31 Jan · Adjust for one month", "٣١ يناير · سوِّ شهرًا واحدًا"],
        ["January cover has expired. The next eleven months remain enforceable and benefits follow an even monthly pattern.",
          "تغطية يناير انتهت. تغطية الأحد عشر شهرًا التالية سارية والمنفعة موزّعة بالتساوي شهريًا."],
        ["Compare the dates in the policy with the adjustment worksheet.", "قارن تواريخ الوثيقة بورقة التسوية."],
        ["Charge one month of service, EGP 12,000 divided by 12. Another coverage pattern would need a different allocation.",
          "حمّل شهرًا واحدًا، ١٢٬٠٠٠ ÷ ١٢. لو نمط المنفعة مختلف، التوزيع يتغير."], [["5140",1000,"1141"]]),
    ],
  },
  {
    id: "accrued-service", code: "2210", title: words("Accrued maintenance", "صيانة مستحقة"), opening: entry(["1110",10000,"3100"]),
    stages: [
      event("accrue-maintenance", ["2210","5130"], "framework", ["December close · Accrue completed work","إقفال ديسمبر · أثبت الصيانة المستحقة"],
        ["A supplier completed routine December maintenance. The signed job sheet fixes the obligation at EGP 3,750. The invoice is due in January.",
          "المورد نفّذ صيانة ديسمبر العادية. محضر الإنجاز الموقع يثبت التزام ٣٬٧٥٠ جنيه. الفاتورة في يناير."],
        ["Read the signed completion and fixed-price order.", "راجع محضر الإنجاز والأمر محدد السعر."],
        ["The work was consumed in December and the obligation is supported. Invoice approval is a separate control.",
          "الصيانة استُهلكت في ديسمبر والالتزام مؤيد. اعتماد الفاتورة خطوة رقابية مستقلة."], [["5130",3750,"2210"]]),
      event("settle-maintenance", ["2210"], "framework", ["January · Settle the accrual","يناير · سدّد الاستحقاق"],
        ["The approved January invoice matches EGP 3,750 already accrued. This business settles it directly against the accrual by bank.",
          "فاتورة يناير المعتمدة تطابق ٣٬٧٥٠ جنيه المثبتة. المنشأة بتسدد من البنك على حساب الاستحقاق مباشرةً."],
        ["Match the invoice and bank debit to December’s accrual.", "طابق الفاتورة وخصم البنك مع استحقاق ديسمبر."],
        ["Remove the existing liability when paid. December expense remains in December.",
          "أقفل الالتزام القائم عند السداد. مصروف ديسمبر يظل في ديسمبر."], [["2210",3750,"1110"]]),
    ],
  },
  {
    id: "customer", code: "1120", title: words("Trade receivables", "ذمم العملاء"), opening: [],
    stages: [
      event("customer-earned", ["1120","4200"], "revenue", ["Accept the completed service","اقبل الخدمة المكتملة"],
        ["The customer signs acceptance of a point-in-time service and owes EGP 7,500 unconditionally. No VAT in the case.",
          "العميل وقّع قبول خدمة يُعترف بها في نقطة زمنية وبقى عليه ٧٬٥٠٠ جنيه من غير شروط. المثال بدون ضريبة."],
        ["Check the contract and signed acceptance.", "راجع العقد ومحضر القبول الموقع."],
        ["Performance is complete and the right is unconditional. Recognize a receivable and service revenue.",
          "الأداء تم والحق غير مشروط. أثبت رصيد عميل وإيراد خدمة."], [["1120",7500,"4200"]]),
      event("customer-paid", ["1120"], "financial", ["Allocate the customer receipt","خصّص تحصيل العميل"],
        ["The bank credits EGP 7,500 and the remittance references the entire open service invoice.",
          "البنك أضاف ٧٬٥٠٠ جنيه وإشعار التحويل يحدد فاتورة الخدمة المفتوحة بالكامل."],
        ["Compare the remittance to the receivables ledger.", "قارن إشعار التحويل بأستاذ العملاء."],
        ["The receipt settles the open receivable in full. Revenue was recognized when the service transferred.",
          "القبض يقفل رصيد العميل بالكامل. الإيراد اتثبت وقت تقديم الخدمة."], [["1110",7500,"1120"]]),
    ],
  },
  {
    id: "supplier", code: "2100", title: words("Trade payables", "ذمم الموردين"), opening: entry(["1110",18000,"3100"]),
    stages: [
      event("supplier-stock", ["2100","1200"], "inventory", ["Record a matched delivery","أثبت استلام مطابق"],
        ["A supplier delivers resale stock for EGP 6,400. Control passes, the invoice matches and payment is due in 30 days. Perpetual records, tax excluded.",
          "المورد سلّم بضاعة لإعادة البيع بـ٦٬٤٠٠ جنيه. السيطرة انتقلت والفاتورة مطابقة والسداد بعد ٣٠ يوم. جرد مستمر ودون ضريبة."],
        ["Match the goods receipt, order and invoice.", "طابق إذن الاستلام وأمر الشراء والفاتورة."],
        ["Record the controlled inventory and the payable for the same amount.", "أثبت المخزون تحت السيطرة والتزام المورد بنفس القيمة."], [["1200",6400,"2100"]]),
      event("supplier-settlement", ["2100"], "financial", ["Reconcile and settle the supplier","طابق وسدّد حساب المورد"],
        ["The statement lists a second copy of the invoice. The supplier accepts the duplicate and confirms a single EGP 6,400 balance. The bank then pays it.",
          "كشف المورد فيه نسخة تانية من الفاتورة. المورد أكد التكرار وإن المستحق ٦٬٤٠٠ جنيه مرة واحدة. البنك سدّد المبلغ بعدها."],
        ["Match the corrected statement to the ledger and bank debit.", "طابق الكشف المصحح مع الأستاذ وخصم البنك."],
        ["The confirmed remittance releases the existing payable. The duplicate does not establish a second obligation.",
          "السداد المؤيد يقفل الالتزام القائم. النسخة المكررة لا تنشئ التزامًا تاني."], [["2100",6400,"1110"]]),
    ],
  },
  {
    id: "employee", code: "1132", title: words("Employee advances", "سلف العاملين"), opening: entry(["1100",7000,"3100"]),
    stages: [
      event("employee-advance-issue", ["1132"], "financial", ["Issue a documented advance","اصرف سلفة موثقة"],
        ["Pay an employee EGP 2,000 in cash. Their signed agreement requires repayment in full next week. Face value equals initial carrying amount in this case.",
          "اصرف لموظف ٢٬٠٠٠ جنيه من الصندوق. الاتفاق الموقع يلزمه يرد المبلغ كامل الأسبوع الجاي. القيمة الاسمية تساوي الدفترية هنا."],
        ["Read the repayment terms and signed cash voucher.", "راجع شروط الرد وسند الصرف الموقع."],
        ["The enforceable short-term repayment gives the company a receivable.", "حق الاسترداد قصير الأجل ينشئ ذمة مدينة للمنشأة."], [["1132",2000,"1100"]]),
      event("employee-advance-return", ["1132"], "financial", ["Collect the employee balance","حصّل السلفة من الموظف"],
        ["The employee returns the full EGP 2,000 in cash. The receipt identifies the original voucher.",
          "الموظف ردّ ٢٬٠٠٠ جنيه كاملين نقدًا. سند القبض يحدد سند الصرف الأصلي."],
        ["Match the cash count and voucher reference.", "طابق جرد المقبوض مع مرجع السند."],
        ["Replace the employee receivable with cash. There is no wage charge or payroll deduction in this case.",
          "استبدل ذمة الموظف بنقدية. الحالة دي من غير مصروف أجور أو خصم من المرتب."], [["1100",2000,"1132"]]),
    ],
  },
  {
    id: "petty-cash", code: "1101", title: words("Petty cash imprest", "العهدة النقدية المستديمة"), opening: entry(["1110",10000,"3100"]),
    stages: [
      event("petty-establish", ["1101"], "framework", ["Establish the approved float","أسّس العهدة المعتمدة"],
        ["Withdraw EGP 2,500 from bank for an imprest float. The custodian signs the cash handover.",
          "اسحب ٢٬٥٠٠ جنيه من البنك لعهدة مستديمة. أمين العهدة وقّع استلام النقدية."],
        ["Read the authorization and bank withdrawal.", "راجع الاعتماد وإثبات السحب البنكي."],
        ["The transfer changes where cash is held. Both balances form cash in this exercise.",
          "التحويل يغير مكان حفظ النقدية. الرصيدين ضمن النقدية في التمرين."], [["1101",2500,"1110"]]),
      event("petty-replenish", ["1101","5120"], "framework", ["Replenish the same float","استعض نفس قيمة العهدة"],
        ["Count EGP 1,850 plus EGP 650 of receipted office supplies already consumed. Pay EGP 650 from bank to restore the float. Expenses are recorded at replenishment before period close.",
          "الجرد ١٬٨٥٠ جنيه ومعاه إيصالات أدوات مكتبية مستهلكة بـ٦٥٠. ادفع ٦٥٠ من البنك لاستعاضة العهدة. المصروف يُثبت عند الاستعاضة قبل إقفال الفترة."],
        ["Reconcile receipts and cash to the authorized float.", "طابق الإيصالات والنقدية مع قيمة العهدة المعتمدة."],
        ["Charge the supplies and credit bank. The authorized float carrying balance stays EGP 2,500.",
          "حمّل الأدوات مصروفًا واجعل البنك دائنًا. رصيد العهدة الدفتري يفضل ٢٬٥٠٠ جنيه."], [["5120",650,"1110"]]),
    ],
  },
  {
    id: "inventory", code: "1200", title: words("Merchandise inventory", "مخزون البضاعة"), opening: entry(["1200",1000,"3100"]),
    stages: [
      event("inventory-second-lot", ["1200"], "inventory", ["Receive a second lot","استلم دفعة تانية"],
        ["Opening stock is 10 interchangeable units costing EGP 100 each. Receive 10 more at EGP 140 each on credit. Perpetual records; FIFO policy; no VAT.",
          "رصيد أول المدة ١٠ وحدات متماثلة بتكلفة ١٠٠ جنيه للوحدة. استلم ١٠ وحدات تانية بتكلفة ١٤٠ للوحدة بالأجل. جرد مستمر وسياسة الوارد أولًا صادر أولًا ودون ضريبة."],
        ["Check lot quantities and supplier cost on the stock card.", "راجع كميات الدفعات وتكلفة المورد على بطاقة الصنف."],
        ["Add the second lot at its eligible acquisition cost.", "أضف الدفعة التانية بتكلفة الاقتناء المؤهلة."], [["1200",1400,"2100"]]),
      event("fifo-dispatch", ["1200","5010"], "inventory", ["Cost a 12-unit dispatch under FIFO","سعّر صرف ١٢ وحدة بطريقة FIFO"],
        ["Sell and release 12 units for EGP 2,400 on credit. The right to payment is unconditional. Use the earlier opening lot before the second lot.",
          "بِع وسلّم ١٢ وحدة بالأجل بـ٢٬٤٠٠ جنيه. حق السداد غير مشروط. استخدم دفعة أول المدة قبل الدفعة التانية."],
        ["Use the dispatch memo and costed lot card.", "راجع إذن الصرف وبطاقة الدفعات المسعّرة."],
        ["FIFO assigns 10 × EGP 100 and 2 × EGP 140 to cost of sales. The other 8 units carry EGP 1,120.",
          "FIFO يحمل ١٠ × ١٠٠ و٢ × ١٤٠ على تكلفة المبيعات. باقي الـ٨ وحدات قيمتهم ١٬١٢٠ جنيه."], [["1120",2400,"4100"],["5010",1280,"1200"]]),
    ],
  },
  {
    id: "ppe", code: "1390", title: words("Equipment and depreciation", "المعدات ومجمع الإهلاك"), opening: entry(["1110",50000,"3100"]),
    stages: [
      event("equipment-ready", ["1300"], "ppe", ["Acquire ready-to-use office equipment","اشترِ معدات مكتبية جاهزة"],
        ["Pay EGP 36,000 by bank for office equipment available for use today. Future benefits are probable and cost is reliable.",
          "ادفع ٣٦٬٠٠٠ جنيه من البنك لمعدات مكتبية جاهزة للاستخدام النهارده. المنافع المستقبلية مرجحة والتكلفة موثوقة."],
        ["Match invoice, payment and readiness certificate.", "طابق الفاتورة والدفع ومحضر الجاهزية."],
        ["The purchase meets the recognition conditions and enters PPE at cost.", "الشراء مستوفٍ لشروط الاعتراف ويُثبت ضمن الأصول الثابتة بالتكلفة."], [["1300",36000,"1110"]]),
      event("equipment-first-year", ["1390","5300"], "ppe", ["Charge one year of depreciation","حمّل إهلاك سنة"],
        ["A full year has passed since the asset became available for use. Life is four years, residual value EGP 4,000, straight-line reflects consumption.",
          "عدت سنة كاملة من الجاهزية. العمر أربع سنين، القيمة المتبقية ٤٬٠٠٠ جنيه، والقسط الثابت يعكس نمط الاستهلاك."],
        ["Check the asset register and approved depreciation schedule.", "راجع سجل الأصول وجدول الإهلاك المعتمد."],
        ["Allocate EGP 32,000 of depreciable amount over four years. Carrying amount after the charge is EGP 28,000.",
          "وزّع ٣٢٬٠٠٠ جنيه قابلة للإهلاك على أربع سنين. القيمة الدفترية بعد القسط ٢٨٬٠٠٠."], [["5300",8000,"1390"]]),
    ],
  },
  {
    id: "loan", code: "2300", title: words("Bank loan and interest", "قرض البنك والفائدة"), opening: entry(["1110",5000,"3100"]),
    stages: [
      event("loan-draw", ["2300"], "financial", ["Draw a bank loan","اسحب القرض البنكي"],
        ["Receive EGP 20,000 from a bank loan. Proceeds equal initial carrying amount and there are no fees.",
          "استلم ٢٠٬٠٠٠ جنيه من قرض بنكي. الحصيلة تساوي القيمة الدفترية الأولية ولا توجد رسوم."],
        ["Review the agreement and credit advice.", "راجع عقد القرض وإشعار الإضافة."],
        ["The cash inflow is financed by a repayment obligation.", "المقبوض تمويل يقابله التزام سداد."], [["1110",20000,"2300"]]),
      event("loan-instalment", ["2300","5610"], "financial", ["Split principal and current interest","افصل أصل القرض عن فائدة الفترة"],
        ["The first bank instalment is EGP 4,300. The amortized-cost schedule shows EGP 4,000 principal and EGP 300 current-period interest not previously accrued.",
          "القسط الأول ٤٬٣٠٠ جنيه. جدول التكلفة المستهلكة يوضح ٤٬٠٠٠ أصل قرض و٣٠٠ فائدة تخص الفترة الحالية ولم تُثبت قبل كده."],
        ["Match the bank debit to the loan schedule.", "طابق خصم البنك مع جدول القرض."],
        ["Principal reduces the loan to EGP 16,000. Only the EGP 300 current-period interest affects profit.",
          "أصل القرض ينخفض لـ١٦٬٠٠٠ جنيه. اللي يؤثر في الربح هو فائدة الفترة ٣٠٠ جنيه فقط."], [["2300",4000,"1110"],["5610",300,"1110"]]),
    ],
  },
  {
    id: "advance-revenue", code: "2123", title: words("Customer advance and service revenue", "دفعة عميل وإيراد الخدمة"), opening: [],
    stages: [
      event("customer-advance-start", ["2123"], "revenue", ["Receive cash before performance","اقبض قبل تنفيذ الخدمة"],
        ["A qualifying point-in-time service contract requires an EGP 9,600 bank advance. Funds arrive before performance begins.",
          "عقد خدمة مستوفٍ للاعتراف في نقطة زمنية يتطلب دفعة بنكية ٩٬٦٠٠ جنيه. المبلغ وصل قبل بدء التنفيذ."],
        ["Check the signed contract and bank credit.", "راجع العقد الموقع وإضافة البنك."],
        ["Cash received against unfulfilled performance creates a contract liability.", "المقبوض مقابل أداء لم يتم ينشئ التزام عقد."], [["1110",9600,"2123"]]),
      event("customer-advance-earn", ["2123","4200"], "revenue", ["Release the liability at transfer","حوّل الالتزام لإيراد عند التسليم"],
        ["The contracted service is delivered and accepted in full for EGP 9,600. The customer already paid the entire amount.",
          "الخدمة اتسلّمت واتقبلت كاملة بـ٩٬٦٠٠ جنيه. العميل سدد المبلغ كله مقدمًا."],
        ["Match service acceptance to the contract and advance.", "طابق محضر القبول مع العقد والدفعة."],
        ["The satisfied performance obligation releases the liability. No cash moves in this event.",
          "الوفاء بالتزام الأداء يقفل الالتزام. مفيش حركة نقدية في الخطوة دي."], [["2123",9600,"4200"]]),
    ],
  },
];
