import { caseEvent, lifecycles } from "./lifecycle-cases";
import type { AccountingCase } from "./workbench";

const independentCases: AccountingCase[] = [
  caseEvent("count-variance", ["1100","1101"], "framework", ["Investigate a shortage report","حقّق في فرق جرد الخزنة"],
    ["A single count sheet suggests a EGP 500 shortage. No independent count or cash cut-off has been performed. The custodian has not admitted liability.",
      "محضر جرد واحد يشير لعجز ٥٠٠ جنيه. مفيش جرد مستقل أو مراجعة قطع نقدية. أمين العهدة لم يقرّ بمسؤولية."],
    ["Secure the float, recount and trace vouchers at cut-off.", "أمّن العهدة وأعد الجرد وطابق السندات عند القطع."],
    ["Escalate the discrepancy immediately for recount and assessment. Do not invent a receivable. An established cash loss needs recognition in the applicable period even if recovery is unresolved.",
      "صعّد الفرق فورًا لإعادة الجرد والتقييم. ما تفترضش ذمة على الموظف. لو العجز اتأكد لازم يثبت في فترته حتى لو الاسترداد ما اتحسمش."], [], "escalate"),
  caseEvent("current-bank-transfer", ["1111","1110"], "framework", ["Match a transfer between company accounts","طابق تحويل بين حسابات الشركة"],
    ["Bank A and Bank B are both demand deposit accounts owned by the company. On the same date their statements show EGP 4,200 out and in. A is coded 1110 and B is coded 1111. No charge.",
      "البنكان أ وب حسابات تحت الطلب لنفس المنشأة. الكشفان يظهران خروج ودخول ٤٬٢٠٠ جنيه بنفس اليوم. أ كود ١١١٠ وب ١١١١. دون رسوم."],
    ["Trace both sides using the same transfer reference.", "طابق الجانبين بنفس مرجع التحويل."],
    ["Debit Bank B and credit Bank A. Combined cash, total assets and profit do not change.",
      "اجعل بنك ب مدينًا وبنك أ دائنًا. إجمالي النقدية والأصول والربح لا يتغير."], [["1111",4200,"1110"]]),
  caseEvent("returned-check", ["1130","1120"], "financial", ["Reinstate a receivable after a returned cheque","أعد إثبات رصيد العميل بعد ارتداد الشيك"],
    ["A cheque for EGP 4,000 was moved from Trade Receivables to Notes Receivable (1130) when received. The bank rejected it before any credit. The original invoice remains legally collectible; no fees or impairment measurement in this exercise.",
      "شيك ٤٬٠٠٠ جنيه كان اتنقل من العملاء لأوراق القبض ١١٣٠ وقت الاستلام. البنك رفضه قبل أي إضافة. حق الفاتورة قائم. الحالة دون رسوم أو قياس اضمحلال."],
    ["Check the return notification and original transfer entry.", "راجع إشعار الارتداد والقيد الأصلي."],
    ["Move the claim back to Trade Receivables. No cash was credited and there is no second sale.",
      "أعد تصنيف الحق للعملاء. النقدية ما اتضافتش ومفيش بيع تاني."], [["1120",4000,"1130"]], "post"),
  caseEvent("duplicate-remittance", ["1120"], "financial", ["Reconcile duplicate customer advice","طابق إشعار تحصيل عميل مكرر"],
    ["The customer sends a copy of a remittance that matches EGP 7,500 already credited by the bank and allocated in full in the ledger. No second bank movement exists.",
      "العميل أرسل نسخة من تحويل ٧٬٥٠٠ جنيه مثبت بالكامل بالبنك وأستاذ العميل. مفيش حركة بنك تانية."],
    ["Trace the bank reference and allocation.", "تتبّع مرجع البنك وتخصيص الدفعة."],
    ["Reject the duplicate posting, retain the document and reconcile the open-items list.",
      "ارفض ترحيل نسخة تانية، واحتفظ بالمستند وطابق كشف البنود المفتوحة."], [], "reject"),
  caseEvent("moving-average", ["1200","5010"], "inventory", ["Cost an issue using moving weighted average","سعّر الصرف بالمتوسط المرجح المتحرك"],
    ["A single interchangeable item has 10 units at EGP 100 and a subsequent receipt of 10 at EGP 140 before dispatch. Both lots are posted. Issue 12 units after the receipt. The sale is posted separately. The stated perpetual policy uses moving weighted average.",
      "صنف متماثل فيه ١٠ وحدات بـ١٠٠ وبعدها استلام ١٠ وحدات بـ١٤٠ قبل الصرف. الدفعتين مثبتتين. اصرف ١٢ وحدة بعد الاستلام. البيع مثبت منفصل. سياسة الجرد المستمر تستخدم المتوسط المرجح المتحرك."],
    ["Check the stock card sequence and adopted cost policy.", "راجع ترتيب بطاقة الصنف وسياسة التكلفة المعتمدة."],
    ["The EGP 2,400 balance across 20 units gives EGP 120 per unit. Charge EGP 1,440 and retain EGP 960 in inventory.",
      "إجمالي ٢٬٤٠٠ على ٢٠ وحدة يدي ١٢٠ جنيه للوحدة. حمّل ١٬٤٤٠ ويظل ٩٦٠ في المخزون."], [["5010",1440,"1200"]]),
  caseEvent("nrv-item", ["1200","5010"], "inventory", ["Measure a damaged item at closing","قِس صنفًا متضررًا عند الإقفال"],
    ["A single inventory item cost EGP 5,000. Estimated ordinary selling price is EGP 4,900, completion costs EGP 500 and necessary selling costs EGP 400. Post this write-down in the cost-of-sales line under the stated chart policy.",
      "صنف واحد تكلفته ٥٬٠٠٠. سعر البيع العادي المقدر ٤٬٩٠٠، والإكمال ٥٠٠ وتكاليف البيع اللازمة ٤٠٠. سياسة دليل الحالة تحمل التخفيض على بند تكلفة المبيعات."],
    ["Check the stock card and dated sales and repair estimates.", "راجع بطاقة الصنف وتقديرات البيع والإصلاح المؤرخة."],
    ["Net realizable value is EGP 4,000. The lower measurement requires a EGP 1,000 write-down in this period.",
      "صافي القيمة القابلة للتحقق ٤٬٠٠٠. القياس بالأقل يتطلب تخفيض ١٬٠٠٠ في الفترة."], [["5010",1000,"1200"]]),
  caseEvent("confirmed-stock-shortage", ["1200","5190"], "inventory", ["Record a confirmed stock shortage","أثبت عجز مخزون مؤكد"],
    ["After recount and cut-off checks, six units carried at EGP 75 each are missing and no recovery right has been established. The case chart allocates this abnormal loss to Other operating expenses.",
      "بعد إعادة الجرد وفحص القطع، ست وحدات بتكلفة ٧٥ للوحدة مفقودة ومفيش حق استرداد ثابت. دليل الحالة يحمل الخسارة غير العادية على المصروفات التشغيلية الأخرى."],
    ["Check both counts and reconcile recorded stock movements.", "راجع محضري الجرد وطابق حركات المخزون المثبتة."],
    ["Recognize a EGP 450 inventory loss in the period confirmed by the evidence. There is no cash movement.",
      "أثبت خسارة مخزون ٤٥٠ جنيه في الفترة المؤيدة بالأدلة. مفيش حركة نقدية."], [["5190",450,"1200"]]),
  caseEvent("net-payroll-only", ["2211"], "staff", ["Settle net payroll already accrued","سدّد صافي الرواتب المثبت"],
    ["The authorized net-pay liability is EGP 17,500. The bank transfer pays exactly that balance. Any statutory obligations are handled separately and outside this case.",
      "صافي الرواتب المستحق المعتمد ١٧٬٥٠٠ جنيه. التحويل البنكي بيسدد الرصيد ده بالضبط. الالتزامات القانونية مستقلة وخارج الحالة."],
    ["Match the approved payroll payable to the bank file.", "طابق صافي المستحق المعتمد مع ملف البنك."],
    ["Debit the payroll liability. The payment has no new expense component.",
      "اجعل مستحق الرواتب مدينًا. السداد لا ينشئ مصروفًا جديدًا."], [["2211",17500,"1110"]]),
  caseEvent("dispose-equipment-loss", ["1300","1390","5650"], "ppe", ["Derecognize equipment sold at a loss","استبعد معدات مباعة بخسارة"],
    ["The company sells equipment for EGP 6,000 paid to bank. Original cost is EGP 50,000 and accumulated depreciation through disposal is EGP 40,000. Control transfers today. No disposal costs or taxes.",
      "المنشأة باعت معدات بـ٦٬٠٠٠ جنيه بالبنك. التكلفة ٥٠٬٠٠٠ ومجمع الإهلاك حتى البيع ٤٠٬٠٠٠. السيطرة انتقلت النهارده. دون تكاليف بيع أو ضرائب."],
    ["Match the asset register, disposal approval and bank receipt.", "طابق سجل الأصول واعتماد الاستبعاد وإشعار البنك."],
    ["Remove gross cost and accumulated depreciation. Proceeds of EGP 6,000 against a carrying amount of EGP 10,000 create a EGP 4,000 loss.",
      "استبعد التكلفة والمجمع. حصيلة ٦٬٠٠٠ مقابل قيمة دفترية ١٠٬٠٠٠ تعني خسارة ٤٬٠٠٠."], []),
];

const openingBalances: Record<string, [string, number, string]> = {
  "current-bank-transfer": ["1110", 4200, "3100"], "returned-check": ["1130", 4000, "3100"],
  "moving-average": ["1200", 2400, "3100"], "nrv-item": ["1200", 5000, "3100"],
  "confirmed-stock-shortage": ["1200", 450, "3100"], "net-payroll-only": ["1110", 17500, "2211"],
};

export const extraDecisionCases = [
  ...independentCases.map((scenario): AccountingCase => {
    const initial = openingBalances[scenario.id];
    const reverse = scenario.id === "returned-check" ? {
      choices: [
        { en: "A previously received cheque was returned before clearing.", ar: "شيك اترد قبل تحصيله وكان اتثبت عند استلامه." },
        { en: "A new service was sold on credit.", ar: "خدمة جديدة اتباعت بالأجل." },
        { en: "The original invoice was paid into Bank.", ar: "الفاتورة الأصلية اتدفعت في البنك." },
      ], correct: 0,
    } : undefined;
    if (scenario.id === "dispose-equipment-loss") return {
      ...scenario, focus: ["5650"],
      opening: [amountLine("1300","debit",50000), amountLine("1390","credit",40000), amountLine("3100","credit",10000)],
      entries: [amountLine("1110","debit",6000), amountLine("1390","debit",40000), amountLine("5650","debit",4000), amountLine("1300","credit",50000)],
    };
    if (!initial) return scenario;
    const [debit, amount, credit] = initial;
    return { ...scenario, reverse, opening: [{ code: debit, amount, side: "debit" }, { code: credit, amount, side: "credit" }] };
  }),
  ...lifecycles.flatMap(({ code, opening, stages }) => stages.map((stage, index) => ({
    ...stage, focus: [code], opening: runningOpening(opening, stages.slice(0, index)),
  }))),
];

function amountLine(code: string, side: "debit" | "credit", amount: number) {
  return { code, side, amount };
}

function runningOpening(opening: NonNullable<AccountingCase["opening"]>, prior: AccountingCase[]) {
  return [...opening, ...prior.flatMap((stage) => stage.entries)];
}
