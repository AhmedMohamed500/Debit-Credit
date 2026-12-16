import { accountTreatmentPending, words, type Bilingual } from "./account-content-assurance";
import { caseEvent, lifecycles, type Lifecycle } from "./lifecycle-cases";
import { supplierOpening, supplierTransactions, supplierVariation } from "./account-city-supplier";
import { ledgerImpact, workbenchCases, type AccountingCase, type Line } from "./workbench";

const lifecycle = (id: string) => lifecycles.find((item) => item.id === id)!;
const work = (id: string) => workbenchCases.find((item) => item.id === id)!;
const cash = caseEvent("cash-customer", ["1100","1120"], "framework",
  ["Receive a customer payment in cash", "حصّل من عميل في الصندوق"],
  ["The customer pays EGP 2,000 against a recorded invoice. The cashier counts the notes in front of the customer.", "عميل دفع ٢٬٠٠٠ جنيه مقابل فاتورة مثبتة. أمين الصندوق عدّ النقدية أمامه."],
  ["Match the signed receipt to the open item in the customer ledger.", "طابق سند القبض الموقع مع البند المفتوح في أستاذ العميل."],
  ["The cash drawer increases and the receivable is settled. There is no second sale.", "الصندوق يزيد ورصيد العميل يتقفل. لا يوجد بيع ثانٍ."], [["1100",2000,"1120"]]);
const payCash = caseEvent("cash-supplies", ["1100","5120"], "framework",
  ["Pay for supplies already used", "سدّد أدوات مكتبية استُهلكت"],
  ["Pay EGP 650 from the drawer for supplies used this period. There is an approved voucher and no prior accrual.", "ادفع ٦٥٠ جنيه من الصندوق لأدوات استُهلكت خلال الفترة. يوجد سند معتمد ولا يوجد استحقاق سابق."],
  ["Check the original receipt and cash payment approval.", "راجع الإيصال الأصلي واعتماد سند الصرف."],
  ["Credit the cash drawer. Debit expenses for the supplies already consumed.", "اجعل الصندوق دائنًا وحمّل الأدوات المستهلكة على المصروف."], [["5120",650,"1100"]]);
const capital = caseEvent("owner-contribution", ["1110","3100"], "framework",
  ["Record permanent owner funding", "أثبت تمويل المالك الدائم"],
  ["The owner transfers EGP 20,000 as a permanent contribution with no repayment obligation.", "المالك حوّل ٢٠٬٠٠٠ جنيه مساهمة دائمة دون التزام بردها."],
  ["Read the capital resolution and match it to the bank credit.", "راجع قرار رأس المال وطابقه مع إضافة البنك."],
  ["Debit bank and credit capital. Owner contributions are outside profit.", "البنك مدين ورأس المال دائن. مساهمة المالك خارج الربح."], [["1110",20000,"3100"]]);
const employeeSettlement = caseEvent("employee-travel-settlement", ["1132","1100","5120"], "framework",
  ["Settle an office-buying advance", "سوِّ سلفة شراء أدوات مكتبية"],
  ["A separate EGP 2,000 staff advance under an approved purchasing mandate is settled with EGP 1,500 of documented consumed office supplies and EGP 500 cash returned.", "سلفة شراء منفصلة بـ٢٬٠٠٠ جنيه سُوّيت بمستندات أدوات مكتبية مستهلكة بـ١٬٥٠٠ ورد ٥٠٠ نقدًا."],
  ["Match expensed supplies and returned notes to the signed advance settlement.", "طابق الأدوات المستهلكة والنقد المرتد مع كشف تسوية السلفة الموقع."],
  ["The two debits together clear the employee advance. The cash return is only EGP 500.", "الطرفان المدينان يقفلان السلفة بالكامل. النقدية المرتدة ٥٠٠ جنيه فقط."], [["5120",1500,"1132"],["1100",500,"1132"]]);
const arReturn = caseEvent("customer-service-credit", ["1120","4200"], "revenue",
  ["Correct a service overbilling", "صحّح مبلغًا زائدًا في فاتورة خدمة"],
  ["A signed same-period credit note reduces a recorded EGP 7,500 service invoice by EGP 1,500. Nothing has been collected. No tax.", "إشعار دائن موقع في نفس الفترة يخفض فاتورة خدمة مثبتة بـ٧٬٥٠٠ بقيمة ١٬٥٠٠ جنيه. لم يُحصّل شيء. المثال دون ضريبة."],
  ["Match the credit note to the contract price and original invoice.", "طابق الإشعار الدائن مع سعر العقد والفاتورة الأصلية."],
  ["Reduce this period’s revenue and the open trade receivable. The customer still owes EGP 6,000.", "خفّض إيراد الفترة ورصيد العميل المفتوح. العميل ما زال عليه ٦٬٠٠٠ جنيه."], [["4200",1500,"1120"]]);
const insuranceDue = caseEvent("insurance-february", ["1141","5140"], "framework",
  ["Close two months before the first adjustment", "أقفل شهرين قبل أول تسوية"],
  ["The EGP 12,000 annual policy is effective 1 January. It is now 28 February and no adjustment has been posted. Coverage is even.", "الوثيقة السنوية بـ١٢٬٠٠٠ تبدأ في ١ يناير. اليوم ٢٨ فبراير ولم تُثبت تسوية. التغطية موزعة بالتساوي."],
  ["Use the policy dates and check for prior adjustments.", "راجع تواريخ الوثيقة وتحقق من التسويات السابقة."],
  ["Recognize two months of cover, leaving ten months prepaid.", "حمّل شهرين مصروفًا، وتظل عشرة أشهر مدفوعة مقدمًا."], [["5140",2000,"1141"]]);
const cost = work("moving-average");
const creditSale = work("perpetual-sale");
const loss = work("dispose-equipment-loss");

const balancedOpening = (debit: string, amount: number, credit = "3100"): Line[] =>
  [{ code: debit, side: "debit", amount }, { code: credit, side: "credit", amount }];
const cashOpening = [...balancedOpening("1100",3000),...balancedOpening("1120",2000)];
const saleOpening = balancedOpening("1200",6000);
const supplier: Lifecycle = { id:"supplier-sequence", code:"2100", title:words("Suppliers","الموردون"), opening:supplierOpening, stages:[...supplierTransactions] };

type Prediction = { prompt: Bilingual; answer: number; feedback: Bilingual };
const quiz = (en: string, ar: string, answer: number, why: string, explanation: string): Prediction =>
  ({prompt:words(en,ar),answer,feedback:words(why,explanation)});

export type AccountSimulation = {
  cycle: Lifecycle;
  change: AccountingCase;
  check: Prediction;
  variationOpening?: Line[];
  skill: Bilingual;
};
const sim = (cycle: Lifecycle, change: AccountingCase, check: Prediction, en: string, ar: string, variationOpening?: Line[]): AccountSimulation =>
  ({cycle,change,check,skill:words(en,ar),variationOpening});

const inventory = lifecycle("inventory");
const equipment = lifecycle("ppe");
const customers = lifecycle("customer");
const loans = lifecycle("loan");
const bankMove = work("current-bank-transfer");
const loanAdvance = loans.stages[0];
const inventoryVariation = { ...cost, opening: balancedOpening("1200",2400) };
const damagedStock = work("nrv-item");
const receipt = { ...customers.stages[1], opening: balancedOpening("1120",7500,"4200") };
const customerCredit = { ...arReturn, opening: balancedOpening("1120",7500,"4200") };
const paidMaintenance = caseEvent("maintenance-paid-in-period", ["5130","1110"], "framework",
  ["Pay for routine maintenance this period","سدّد الصيانة في نفس الفترة"],
  ["A supplier completes routine maintenance this month and is paid EGP 3,750 by bank before closing. The liability was not previously accrued.", "المورد نفّذ صيانة عادية الشهر ده واستلم ٣٬٧٥٠ من البنك قبل الإقفال. مفيش استحقاق سابق."],
  ["Match the signed completion sheet with the same-period debit advice.", "طابق محضر الإنجاز مع إشعار الخصم في نفس الفترة."],
  ["Recognize the expense now and credit Bank. There is no unpaid liability at this reporting date.", "أثبت المصروف واجعل البنك دائنًا. لا يوجد التزام غير مدفوع في تاريخ التقرير."], [["5130",3750,"1110"]]);

const batch: Record<string, AccountSimulation> = {
  "1100": sim({id:"cash-drawer",code:"1100",title:words("Cash drawer","الصندوق"),opening:cashOpening,stages:[cash,payCash]}, work("count-variance"),
    quiz("Ledger cash is EGP 4,350. Two independent counts confirm EGP 4,200. What shortage needs investigation?", "رصيد الدفتر ٤٬٣٥٠ جنيه والجرد المستقل مرتين أكد ٤٬٢٠٠. كام فرق العجز المطلوب التحقيق فيه؟",150,"Subtract counted cash from the cash ledger, then investigate timing and vouchers.","اطرح الجرد من الرصيد الدفتري ثم افحص القطع والسندات."),"Match vouchers to the till","طابق السندات مع الخزينة"),
  "1110": sim({id:"bank-transfer",code:"1110",title:words("Bank records","البنك"),opening:balancedOpening("1110",10000),stages:[bankMove]}, receipt,
    quiz("Statement balance EGP 9,000; deposit in transit EGP 1,500; outstanding cheque EGP 700. What is the adjusted statement?", "رصيد الكشف ٩٬٠٠٠ وإيداع بالطريق ١٬٥٠٠ وشيك لم يُصرف ٧٠٠. كام رصيد الكشف المعدّل؟",9800,"Add the deposit and deduct the unpresented cheque. These timing items are not new book entries.","أضف الإيداع واطرح الشيك. فروق التوقيت هنا لا تنشئ قيدًا جديدًا."),"Match the two bank records","طابق كشفَي البنك"),
  "1101": sim(lifecycle("petty-cash"),work("count-variance"),
    quiz("Authorized float EGP 2,500. Valid vouchers EGP 780. What cash should the custodian count before replenishment?", "العهدة المعتمدة ٢٬٥٠٠ وسندات المصروف الصحيحة ٧٨٠. المتوقع كام نقد قبل الاستعاضة؟",1720,"The vouchers plus physical cash should equal the authorized float.","مجموع السندات والنقد الفعلي يساوي العهدة المعتمدة."),"Reconcile the imprest","طابق العهدة المستديمة"),
  "1132": sim(lifecycle("employee"),employeeSettlement,
    quiz("An employee owes EGP 3,000 on an advance. Approved expense vouchers settle EGP 1,800 and EGP 400 is returned. How much remains?", "موظف عليه سلفة ٣٬٠٠٠. مستندات معتمدة سوّت ١٬٨٠٠ ورد ٤٠٠. كام الباقي؟",800,"Both approved settlement and returned cash reduce the receivable.","المستندات المعتمدة والنقد المرتجع يخفضان رصيد السلفة."),"Track advances by employee","تابع السلفة باسم الموظف",balancedOpening("1132",2000)),
  "1120": sim(customers,customerCredit,
    quiz("Open invoices are EGP 9,000 and EGP 3,500. A payment of EGP 5,000 is allocated to the first invoice. What remains on both?", "فاتورتان مفتوحتان ٩٬٠٠٠ و٣٬٥٠٠. وصل ٥٬٠٠٠ مخصص للأولى. كام إجمالي المفتوح؟",7500,"The first invoice still has EGP 4,000 and the second remains fully open.","الأولى باقي فيها ٤٬٠٠٠ والثانية مفتوحة بالكامل."),"Allocate receipts to invoices","خصّص التحصيل على الفواتير"),
  "2100": sim(supplier,supplierVariation,
    quiz("A supplier quotes EGP 7,000 but the second invoice copy was already posted. How much additional liability is recognized?", "المورد أرسل نسخة ثانية من فاتورة ٧٬٠٠٠ مُثبتة بالفعل. كام الالتزام الإضافي؟",0,"A repeated document does not create a new obligation.","تكرار المستند لا ينشئ التزامًا جديدًا."),"Check invoice, receipt and payment","طابق الفاتورة والاستلام والسداد",supplierOpening),
  "1200": sim(inventory,inventoryVariation,
    quiz("FIFO. Opening 5 units at EGP 80, then 5 at EGP 110. You issue 7 units. What cost remains?", "FIFO. أول المدة ٥ وحدات بـ٨٠ ثم ٥ بـ١١٠. صُرفت ٧ وحدات. كام تكلفة الباقي؟",330,"The three units remaining are from the later lot at EGP 110 each.","الثلاث وحدات الباقية من الدفعة الأحدث بسعر ١١٠ للوحدة."),"Read the quantity and cost card","اقرأ بطاقة الصنف والدفعات"),
  "4100": sim({id:"sales-control",code:"4100",title:words("Sales revenue","إيراد المبيعات"),opening:saleOpening,stages:[creditSale]}, work("advance-before-service"),
    quiz("On the final day, EGP 14,000 of goods are invoiced but control will transfer next month. What sales revenue is earned now?", "آخر يوم صدرت فاتورة ١٤٬٠٠٠ لكن السيطرة ستنتقل الشهر القادم. كام إيراد البيع الآن؟",0,"An invoice alone does not show transfer of control.","الفاتورة وحدها لا تثبت انتقال السيطرة."),"Verify when title and control transfer","تحقق من تاريخ انتقال السيطرة"),
  "4200": sim(lifecycle("advance-revenue"),{...customers.stages[0],opening:[]},
    quiz("A qualifying point-in-time service is accepted for EGP 9,600. EGP 3,000 was collected before completion. What revenue is recognized on acceptance?", "خدمة تُثبت في نقطة زمنية اتقبلت بـ٩٬٦٠٠ وكان ٣٬٠٠٠ اتحصل قبل التنفيذ. كام الإيراد عند القبول؟",9600,"Revenue follows acceptance of the whole service. The advance settles only part of the price.","القبول يثبت إيراد كامل الخدمة. الدفعة كانت جزءًا من الثمن."),"Relate revenue to service acceptance","اربط الإيراد بمحضر قبول الخدمة"),
  "5010": sim({...inventory,id:"cost-of-sales",title:words("Cost of sales","تكلفة المبيعات")},damagedStock,
    quiz("You deliver 15 units from a single lot costing EGP 90 per unit. What cost belongs to the sale?", "سلّمت ١٥ وحدة من دفعة واحدة بتكلفة ٩٠ للوحدة. كام تكلفة البيع؟",1350,"Use carrying cost of units sold, independent of the amount invoiced.","استخدم التكلفة الدفترية للوحدات المباعة بغض النظر عن قيمة الفاتورة."),"Separate selling price from cost","افصل سعر البيع عن التكلفة"),
  "1300": sim({...equipment,id:"equipment",title:words("Office equipment","المعدات المكتبية")},loss,
    quiz("An asset cost EGP 50,000. Depreciation to disposal is EGP 40,000. Bank proceeds are EGP 6,000. What loss is recognized?", "أصل تكلفته ٥٠٬٠٠٠ وإهلاكه حتى الاستبعاد ٤٠٬٠٠٠. حصيلة البنك ٦٬٠٠٠. كام خسارة البيع؟",4000,"Compare the proceeds with the EGP 10,000 carrying amount.","قارن الحصيلة مع القيمة الدفترية ١٠٬٠٠٠."),"Follow capitalization, use and disposal","تابع الرسملة والاستخدام والاستبعاد"),
  "1390": sim(equipment,work("depreciation-estimate"),
    quiz("Equipment cost EGP 36,000 and carries EGP 8,000 of prior depreciation. Another EGP 8,000 is posted. What is net carrying amount?", "معدات تكلفتها ٣٦٬٠٠٠ ومجمع الإهلاك السابق ٨٬٠٠٠ ثم أُضيف ٨٬٠٠٠. كام القيمة الدفترية؟",20000,"Both charges form accumulated depreciation. Deduct EGP 16,000 from cost.","القسطان يكوّنان مجمع إهلاك ١٦٬٠٠٠ يُطرح من التكلفة."),"Compare asset cost with its accumulated depreciation","قارن تكلفة الأصل بمجـمع الإهلاك"),
  "1141": sim(lifecycle("insurance"),insuranceDue,
    quiz("A new EGP 18,000 policy covers 12 equal months. Three months have elapsed. What amount stays prepaid?", "وثيقة جديدة بـ١٨٬٠٠٠ تغطي ١٢ شهرًا بالتساوي. مرّت ٣ شهور. كام المدفوع مقدمًا المتبقي؟",13500,"Nine unexpired months remain at EGP 1,500 each.","تبقى تسعة شهور لم تنقضِ بقيمة ١٬٥٠٠ للشهر."),"Review the coverage calendar","راجع تقويم التغطية",balancedOpening("1141",12000)),
  "2210": sim(lifecycle("accrued-service"),paidMaintenance,
    quiz("Opening accrual EGP 3,750 is paid this month. Another EGP 1,600 service was performed this month but is unpaid. How much is the current period expense?", "استحقاق افتتاحي ٣٬٧٥٠ اتدفع الشهر ده. خدمة تانية بـ١٬٦٠٠ اتنفذت الشهر ده ولم تدفع. كام مصروف الفترة الحالية؟",1600,"Current expense follows consumption. Settlement of the opening liability is a separate movement.","مصروف الفترة يتبع استهلاك الخدمة. سداد الالتزام الافتتاحي حركة مستقلة."),"Separate recognition from settlement","افصل إثبات المصروف عن سداده"),
  "2300": sim(loans,bankMove,
    quiz("Opening principal EGP 16,000. A payment of EGP 4,300 includes EGP 300 current interest. What principal remains?", "أصل القرض الافتتاحي ١٦٬٠٠٠. قسط ٤٬٣٠٠ يتضمن ٣٠٠ فائدة حالية. كام أصل القرض المتبقي؟",12000,"Only the EGP 4,000 principal component reduces the liability.","٤٬٠٠٠ أصل القسط فقط هي اللي تخفّض الالتزام."),"Read the principal and interest schedule","اقرأ جدول أصل القرض والفائدة"),
  "3100": sim({id:"owner-capital",code:"3100",title:words("Owner capital","رأس المال"),opening:[],stages:[capital]},loanAdvance,
    quiz("The owner invests EGP 12,000 irrevocably and separately lends EGP 8,000 under a repayment contract. How much increases capital?", "المالك ساهم نهائيًا بـ١٢٬٠٠٠ وأقرض المنشأة ٨٬٠٠٠ بعقد سداد مستقل. كام زيادة رأس المال؟",12000,"Capital increases only for the non-repayable owner contribution.","رأس المال يزيد بالمساهمة غير واجبة الرد فقط."),"Distinguish permanent funding from borrowing","فرّق بين التمويل الدائم والقرض"),
};

export function availableAccountingCase(scenario: AccountingCase) {
  return scenario && ![...scenario.accounts, ...scenario.entries.map(({code})=>code),
    ...(scenario.opening ?? []).map(({code})=>code), ...(scenario.alternatives ?? []).flat().map(({code})=>code)].some(accountTreatmentPending);
}
export const accountSimulations = new Map(Object.entries(batch).filter(([code,{cycle,change}]) =>
  !accountTreatmentPending(code) && !cycle.opening.some(({code})=>accountTreatmentPending(code)) &&
  cycle.stages.every(availableAccountingCase) && availableAccountingCase(change)));

export function projectAccountSimulation(opening: Line[], events: readonly AccountingCase[], posted: number) {
  const result = ledgerImpact(opening, events.slice(0, posted).flatMap(({entries})=>entries));
  const start = ledgerImpact([],opening).totals;
  return { ...result, closing:{ assets:start.assets+result.totals.assets, liabilities:start.liabilities+result.totals.liabilities, equity:start.equity+result.totals.equity } };
}
