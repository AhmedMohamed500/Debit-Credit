import { words, type Bilingual } from "@/lib/accounting/account-content-assurance";

type AccountWorkedCase = {
  steps: readonly [Bilingual, Bilingual, Bilingual];
  prompt: Bilingual;
  answer: number;
  explanation: Bilingual;
};

export const accountWorkedCases: Record<string, AccountWorkedCase> = {
  "1100": {
    steps: [words("Cashbook · EGP 5,000", "دفتر الصندوق · ٥٬٠٠٠ جنيه"), words("Physical count · EGP 4,850", "الجرد الفعلي · ٤٬٨٥٠ جنيه"), words("Compare the two totals", "قارن الإجماليين")],
    prompt: words("How large is the apparent shortage before investigation?", "كم يبلغ العجز الظاهري قبل التحقيق؟"),
    answer: 150,
    explanation: words("5,000 − 4,850 = 150. Recount and review receipts and vouchers before deciding how to record it.", "اطرح ٤٬٨٥٠ من ٥٬٠٠٠. الفرق ١٥٠ جنيهًا. أعد العدّ وراجع سندات القبض والصرف قبل تحديد المعالجة."),
  },
  "1101": {
    steps: [words("Authorized imprest · EGP 2,000", "العهدة المعتمدة · ٢٬٠٠٠ جنيه"), words("Cash remaining · EGP 650", "النقد المتبقي · ٦٥٠ جنيهًا"), words("Approved vouchers · EGP 1,350", "السندات المعتمدة · ١٬٣٥٠ جنيهًا")],
    prompt: words("How much cash replenishes the imprest if all vouchers are valid?", "كم تضيف للعهدة إذا كانت كل السندات سليمة؟"),
    answer: 1350,
    explanation: words("Replenish 1,350. The cash and approved spending already reconcile to the authorized 2,000.", "التغذية ١٬٣٥٠ جنيهًا. النقد المتبقي مع الصرف المعتمد يساويان أصل العهدة ٢٬٠٠٠."),
  },
  "1110": {
    steps: [words("Book balance · EGP 18,200", "رصيد الدفتر · ١٨٬٢٠٠ جنيه"), words("Statement balance · EGP 18,050", "رصيد الكشف · ١٨٬٠٥٠ جنيهًا"), words("Unrecorded bank fee · EGP 150", "رسم بنكي غير مسجل · ١٥٠ جنيهًا")],
    prompt: words("What is the book balance after recording the fee?", "كام رصيد الدفتر بعد تسجيل الرسم؟"),
    answer: 18050,
    explanation: words("The fee reduces the book balance by 150. In this example, that is the only difference.", "الرسم يخفض رصيد الدفتر ١٥٠ جنيهًا. الرسم هو الفرق الوحيد في المثال."),
  },
  "1120": {
    steps: [words("Invoice accepted · EGP 20,000", "فاتورة معتمدة · ٢٠٬٠٠٠ جنيه"), words("Receipt allocated · EGP 8,000", "تحصيل مخصص للفاتورة · ٨٬٠٠٠ جنيه"), words("Open amount on this invoice", "المتبقي على الفاتورة نفسها")],
    prompt: words("How much does the customer still owe on this invoice?", "كام المتبقي على العميل في الفاتورة دي؟"),
    answer: 12000,
    explanation: words("20,000 − 8,000 = 12,000. Collection settles part of the receivable already created by the sale.", "اطرح التحصيل ٨٬٠٠٠ من الفاتورة ٢٠٬٠٠٠. المتبقي على العميل ١٢٬٠٠٠ جنيه."),
  },
  "1141": {
    steps: [words("January 1 · annual premium EGP 12,000", "١ يناير · قسط سنة ١٢٬٠٠٠ جنيه"), words("January 31 · EGP 1,000 coverage used", "٣١ يناير · تغطية مستهلكة ١٬٠٠٠ جنيه"), words("Coverage still available", "التغطية المتبقية")],
    prompt: words("What is the remaining prepaid balance at January close?", "كام رصيد التأمين المقدم في نهاية يناير؟"),
    answer: 11000,
    explanation: words("11,000 remains prepaid. Only January's 1,000 is charged to expense in this case.", "يتبقى ١١٬٠٠٠ جنيه مدفوع مقدمًا. مصروف يناير في الحالة ١٬٠٠٠ فقط."),
  },
  "1390": {
    steps: [words("Asset cost · EGP 100,000", "تكلفة الأصل · ١٠٠٬٠٠٠ جنيه"), words("Accumulated depreciation · EGP 20,000", "مجمع الإهلاك · ٢٠٬٠٠٠ جنيه"), words("Net carrying amount", "صافي القيمة الدفترية")],
    prompt: words("What is the carrying amount, assuming no other adjustments?", "كام صافي القيمة الدفترية لو مافيش تسويات أخرى؟"),
    answer: 80000,
    explanation: words("The carrying amount is 80,000. The historical cost remains 100,000 in the asset account.", "صافي القيمة ٨٠٬٠٠٠ جنيه. التكلفة الأصلية تفضل ١٠٠٬٠٠٠ في حساب الأصل."),
  },
  "2100": {
    steps: [words("Supplier invoice · EGP 15,000", "فاتورة مورد · ١٥٬٠٠٠ جنيه"), words("Credit note for a verified return · EGP 2,000", "إشعار دائن عن مردود مؤيد · ٢٬٠٠٠ جنيه"), words("Amount still owed", "المتبقي للمورد")],
    prompt: words("What is owed on this invoice after the credit note?", "كام المتبقي للمورد بعد إشعار الخصم؟"),
    answer: 13000,
    explanation: words("15,000 − 2,000 = 13,000. The approved return reduces the amount payable.", "اخصم المردود المعتمد ٢٬٠٠٠ من الفاتورة ١٥٬٠٠٠. المتبقي للمورد ١٣٬٠٠٠ جنيه."),
  },
  "2210": {
    steps: [words("January · maintenance completed", "يناير · الصيانة اكتملت"), words("Approved contract charge · EGP 3,750", "قيمة الخدمة المؤيدة · ٣٬٧٥٠ جنيهًا"), words("February · invoice received", "فبراير · الفاتورة وصلت")],
    prompt: words("How much should be accrued in January if none was paid or booked?", "كام يُستحق في يناير لو مافيش مبلغ مدفوع أو مثبت من قبل؟"),
    answer: 3750,
    explanation: words("Accrue 3,750 in January. Match the later invoice to the existing accrual before posting anything further.", "أثبت ٣٬٧٥٠ في يناير. طابق فاتورة فبراير مع الاستحقاق القائم قبل أي تسجيل إضافي."),
  },
  "2300": {
    steps: [words("Opening principal · EGP 60,000", "أصل القرض قبل السداد · ٦٠٬٠٠٠ جنيه"), words("Payment · EGP 12,000 including 2,000 interest", "الدفعة · ١٢٬٠٠٠ جنيه منها ٢٬٠٠٠ فائدة"), words("Remaining principal", "أصل القرض بعد السداد")],
    prompt: words("What principal remains after the payment?", "كام يتبقى من أصل القرض بعد الدفعة؟"),
    answer: 50000,
    explanation: words("Only 10,000 of the payment reduces principal. The other 2,000 is the separate interest component.", "١٠٬٠٠٠ من الدفعة خفّضت أصل القرض. الـ٢٬٠٠٠ التانية هي جزء الفائدة."),
  },
  "3100": {
    steps: [words("Opening capital · EGP 80,000", "رأس المال الافتتاحي · ٨٠٬٠٠٠ جنيه"), words("Permanent owner contribution · EGP 25,000", "مساهمة دائمة من المالك · ٢٥٬٠٠٠ جنيه"), words("Loan from a lender · EGP 15,000", "قرض واجب الرد من ممول · ١٥٬٠٠٠ جنيه")],
    prompt: words("What is the capital balance after the two cash receipts?", "كام رصيد رأس المال بعد القبضتين؟"),
    answer: 105000,
    explanation: words("Only the 25,000 contribution increases capital. The 15,000 is repayable funding.", "الزيادة في رأس المال ٢٥٬٠٠٠ من مساهمة المالك. مبلغ القرض ١٥٬٠٠٠ تمويل واجب الرد."),
  },
  "3150": {
    steps: [words("Opening retained earnings · EGP 10,000", "أرباح محتجزة أول المدة · ١٠٬٠٠٠ جنيه"), words("Final profit transferred · EGP 20,000", "صافي ربح محوّل · ٢٠٬٠٠٠ جنيه"), words("Approved distribution · EGP 6,000", "توزيع معتمد · ٦٬٠٠٠ جنيه")],
    prompt: words("What is the closing retained earnings balance in this example?", "كام الأرباح المحتجزة آخر المدة في المثال؟"),
    answer: 24000,
    explanation: words("10,000 + 20,000 − 6,000 = 24,000. The distribution reduces retained earnings under the stated facts.", "أضف ربح الفترة ٢٠٬٠٠٠ لرصيد البداية ١٠٬٠٠٠، ثم اخصم التوزيع ٦٬٠٠٠. الرصيد الختامي ٢٤٬٠٠٠ جنيه."),
  },
  "5010": {
    steps: [words("20 units are in stock", "في المخزون ٢٠ وحدة"), words("8 units sold at EGP 90 each", "اتباعت ٨ وحدات بسعر ٩٠ جنيهًا للوحدة"), words("Book cost · EGP 55 per unit", "التكلفة الدفترية · ٥٥ جنيهًا للوحدة")],
    prompt: words("What is the cost of the units sold?", "كام تكلفة الوحدات المباعة؟"),
    answer: 440,
    explanation: words("8 × 55 = 440. Sale price determines revenue and the remaining units stay in inventory.", "٨ × ٥٥ = ٤٤٠. سعر البيع يحدد الإيراد، والوحدات غير المباعة تفضل في المخزون."),
  },
};
