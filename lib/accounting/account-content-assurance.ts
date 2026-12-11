export type Bilingual = { en: string; ar: string };
export const words = (en: string, ar: string): Bilingual => ({ en, ar });

export const references = {
  framework: { label: "IFRS Conceptual Framework · accrual basis", url: "https://www.ifrs.org/issued-standards/list-of-standards/conceptual-framework/" },
  inventory: { label: "IAS 2 · EAS 2", url: "https://www.ifrs.org/issued-standards/list-of-standards/ias-2-inventories/" },
  errors: { label: "IAS 8 ¶36, 42–43, 49 · EAS 5 ¶42–43", url: "https://www.ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2022/issued/part-a/ias-8-accounting-policies-changes-in-accounting-estimates-and-errors.pdf" },
  ppe: { label: "IAS 16 ¶7, 15–16, 51, 53, 55", url: "https://www.ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2022/issued/part-a/ias-16-property-plant-and-equipment.pdf" },
  revenue: { label: "IFRS 15 ¶31, 106 · EAS 48", url: "https://www.ifrs.org/issued-standards/list-of-standards/ifrs-15-revenue-from-contracts-with-customers/" },
  leases: { label: "IFRS 16 ¶22, 26", url: "https://www.ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2022/issued/part-a/ifrs-16-leases.pdf" },
  financial: { label: "IFRS 9 · EAS 47", url: "https://www.ifrs.org/issued-standards/list-of-standards/ifrs-9-financial-instruments/" },
  staff: { label: "IAS 19 ¶11", url: "https://www.ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2021/issued/part-a/ias-19-employee-benefits.pdf#page=10" },
} as const;
export type Source = keyof typeof references;

// Keep codes searchable for saved links, and keep draft treatments out of all
// public versions of the manual. These IDs are not removed from the chart.
const pending = new Set([
  "1144", "1150", "1151", "1152", "1470", "2131", "2132", "2133", "2134",
  "2201", "2202", "2203", "2204", "2213", "2330", "2360", "5221", "5800", "5810", "5820",
  "4190", "4910", "4920", "4340", "5620", "1430", "1129", "5640", "5700",
  "4192", "2370", "5660",
]);
export const accountTreatmentPending = (code: string) => pending.has(code);
export const treatmentPending = words(
  "Treatment under review. Confirm the reporting period, applicable rules and evidence before posting.",
  "المعالجة قيد المراجعة. تحقّق من الفترة والقواعد السارية والمستندات قبل الترحيل.",
);

export const treatments: Record<string, { source: Source; recognition: Bilingual; control: Bilingual }> = {
  "1141": {
    source: "framework",
    recognition: words("An enforceable paid insurance policy creates an asset for unused coverage. Measure the remaining right from the allocation of the premium to coverage still available.", "وثيقة التأمين المدفوعة والسارية تنشئ أصلًا عن التغطية غير المستهلكة. قِس الحق المتبقي من نصيب التغطية المتاحة في القسط."),
    control: words("Tie the schedule to policy dates, cancellations and endorsements. Debit insurance expense and credit the prepaid asset as coverage is consumed. Use straight-line allocation only when it reflects the coverage pattern.", "اربط جدول التسوية بتواريخ الوثيقة والإلغاءات والملاحق. حمّل مصروف التأمين وخفّض الأصل عند استهلاك التغطية، واستخدم التوزيع المتساوي لو بيعكس نمط التغطية."),
  },
  "2210": {
    source: "framework",
    recognition: words("A completed service may create an ordinary accrual even before invoicing. Recognize the supported unpaid amount in the period the service was consumed.", "الخدمة المكتملة ممكن تنشئ استحقاقًا عاديًا قبل الفاتورة. أثبت المبلغ المؤيد غير المدفوع في الفترة اللي استُهلكت فيها الخدمة."),
    control: words("Use completion evidence and contract pricing. Reconcile later invoices against existing accruals. Review separately when there is material uncertainty about the amount or timing.", "استخدم مستند الإنجاز والسعر التعاقدي. طابق الفواتير اللاحقة مع الاستحقاق القائم. راجع بشكل مستقل أي عدم تأكد جوهري في المبلغ أو التوقيت."),
  },
  "5000": {
    source: "inventory",
    recognition: words("In a periodic system, use the Purchases control account for goods bought for resale. Determine cost of sales at period end from opening inventory, net acquisition costs and verified closing inventory.", "في الجرد الدوري، سجّل البضاعة المشتراة لإعادة البيع في حساب المشتريات. احسب تكلفة المبيعات آخر الفترة من مخزون أول المدة وصافي تكلفة الاقتناء ومخزون آخر المدة المؤيد بالجرد."),
    control: words("In a perpetual system, post eligible acquisition costs to Inventory and recognize the carrying cost with the related sale.", "في الجرد المستمر، حمّل تكاليف الاقتناء المؤهلة على المخزون وأثبت التكلفة الدفترية مع البيع المرتبط."),
  },
  "5001": {
    source: "inventory",
    recognition: words("Supplier returns and allowances reduce acquisition cost. Use a contra-Purchases account in the stated periodic system. In a perpetual system reduce Inventory for returned units still held before the return.", "مردودات ومسموحات المورد تخفض تكلفة الاقتناء. استخدم حسابًا مقابلًا للمشتريات في الجرد الدوري المفترض. في المستمر خفّض المخزون بالوحدات المرتجعة التي كانت ضمن المخزون قبل الرد."),
    control: words("Match the credit note and dispatch evidence. Separate the tax adjustment from the cost adjustment where applicable.", "طابق إشعار الخصم وإذن رد البضاعة. افصل التسوية الضريبية عن تعديل التكلفة إذا انطبقت."),
  },
  "5020": {
    source: "inventory",
    recognition: words("Direct inbound freight and handling incurred to bring stock to its present location and condition enter acquisition cost. Freight for delivery to a customer is generally a selling cost.", "يُحمّل النقل والمناولة الواردان المباشران على تكلفة المخزون لوصوله إلى موقعه وحالته الحاليين. نقل التسليم للعميل في العادة تكلفة بيع."),
    control: words("Match the carrier invoice to the receipt. Allocate shared freight consistently across the eligible units. Use Inventory under perpetual records, or the acquisition clearing account closed into inventory/cost of sales under periodic records.", "طابق فاتورة الناقل مع الاستلام. وزّع تكلفة الشحنة المشتركة على الوحدات المؤهلة بأساس ثابت. استخدم المخزون في الجرد المستمر أو حساب تجميع تكلفة يُقفل في المخزون وتكلفة المبيعات في الدوري."),
  },
  "5030": {
    source: "inventory",
    recognition: words("Non-recoverable import duties and directly attributable non-recoverable purchase taxes enter stock cost. An amount supported as recoverable is accounted for separately.", "تدخل رسوم الاستيراد والضرائب المباشرة غير القابلة للاسترداد في تكلفة المخزون. يُثبت المبلغ المؤيد كقابل للاسترداد بشكل مستقل."),
    control: words("Inspect the customs declaration and evidence of recoverability. Hold the cost allocation if eligibility documentation is missing.", "افحص البيان الجمركي وأدلة الاسترداد. أوقف توزيع التكلفة إذا كانت مستندات تحديد حق الاسترداد ناقصة."),
  },
  "5910": {
    source: "errors",
    recognition: words("When a material error is found in issued prior-period statements, restate comparatives or the opening balances of the earliest period presented as applicable, subject to impracticability. Explain the nature and amounts of the correction.", "عند اكتشاف خطأ جوهري في قوائم فترة سابقة صادرة، أعد عرض المقارنات أو الأرصدة الافتتاحية لأقدم فترة معروضة بحسب الحالة، مع مراعاة التعذر العملي والإفصاح عن طبيعة التصحيح ومبالغه."),
    control: words("Compare information available when those statements were authorised with new information. A genuine change in estimate is applied prospectively as appropriate. The reference code is retained for legacy records.", "قارن المعلومات المتاحة عند اعتماد القوائم السابقة بالمعلومات الجديدة. طبّق تغير التقدير الحقيقي بأثر مستقبلي بحسب الحالة. الكود محفوظ للسجلات القديمة."),
  },
  "5040": { source: "inventory", recognition: words("Allocate direct manufacturing labour to conversion costs of inventory produced.", "حمّل العمالة الصناعية المباشرة على تكاليف تحويل الوحدات المنتجة."), control: words("Reconcile approved hours to work orders and separate abnormal idle costs.", "طابق الساعات المعتمدة مع أوامر التشغيل وافصل تكلفة التوقف غير العادي.") },
  "5050": { source: "inventory", recognition: words("Allocate fixed production overhead using normal capacity. Expense unallocated overhead from unusually low production.", "وزّع التكاليف الصناعية الثابتة على أساس الطاقة العادية. حمّل الجزء غير الموزع بسبب انخفاض الإنتاج غير العادي على الفترة."), control: words("Reconcile budgeted capacity, actual production and the overhead allocation workpaper.", "طابق الطاقة المعتمدة والإنتاج الفعلي وورقة توزيع التكاليف.") },
  "5060": { source: "inventory", recognition: words("Exclude abnormal waste of materials, labour or production costs from inventory. Review normal loss within the costing policy.", "استبعد الفاقد غير العادي في المواد أو العمالة أو الإنتاج من المخزون. راجع الفاقد الطبيعي وفق سياسة التكلفة."), control: words("Match production logs to standard yield and obtain approval for exceptions.", "قارن سجلات الإنتاج بالعائد المعياري واعتمد الانحرافات.") },
  "1220": { source: "inventory", recognition: words("Recognize goods in transit when the entity controls the goods under the purchase terms.", "أثبت بضاعة الطريق عند انتقال السيطرة عليها للمنشأة وفق شروط الشراء."), control: words("Compare the contract, transport documents and subsequent receipt before deciding cut-off.", "طابق العقد ومستندات الشحن والاستلام اللاحق قبل تحديد القطع.") },
  "1214": { source: "ppe", recognition: words("Treat ordinary consumable spares as inventory. Classify major or standby spares as PPE when they meet its definition and recognition criteria.", "صنّف قطع الغيار العادية المستهلكة كمخزون. صنّف قطع الغيار الرئيسية أو الاحتياطية كأصول ثابتة عند تحقق التعريف وشروط الاعتراف."), control: words("Check intended use, expected life and connection to the related equipment.", "راجع غرض الاستخدام والعمر المتوقع وعلاقتها بالمعدات.") },
  "1128": { source: "revenue", recognition: words("Recognize a contract asset where the entity has performed but its right to consideration is conditional on more than the passage of time.", "أثبت أصل عقد عند الوفاء بالأداء إذا كان الحق في المقابل مشروطًا بأمر يتجاوز مرور الوقت."), control: words("Reclassify to receivables when the right becomes unconditional. Review impairment separately.", "أعد التصنيف إلى العملاء عندما يصبح الحق غير مشروط. راجع الاضمحلال بصورة مستقلة.") },
  "2121": { source: "revenue", recognition: words("For a qualifying customer contract, an advance before transfer creates a contract liability. Assess a genuinely refundable security deposit under its separate terms.", "القبض قبل نقل السلعة أو الخدمة في عقد عميل مستوفٍ ينشئ التزام عقد. افحص التأمين القابل للرد وفق شروطه المستقلة."), control: words("Read the contract and link the bank credit to the obligation or refundable deposit.", "اقرأ العقد واربط التحصيل البنكي بالتزام الأداء أو التأمين القابل للرد.") },
  "5200": { source: "staff", recognition: words("Recognize short-term compensation as staff render service. A training payroll bridge may use confirmed gross, deductions, net pay and employer costs supplied as case facts.", "أثبت التعويضات قصيرة الأجل عند تقديم العاملين الخدمة. يمكن استخدام الإجمالي والاستقطاعات والصافي وتكلفة صاحب العمل كمبالغ معطاة في التمرين."), control: words("Reconcile the approved payroll register. Employee deductions settle amounts withheld, and employer contributions are a separate employer cost. Use the applicable law for any calculation.", "طابق مسير الرواتب المعتمد. استقطاعات العامل مبالغ محتجزة للتسوية، ومساهمات صاحب العمل تكلفة مستقلة. استخدم القانون الساري لأي احتساب.") },
  "1440": { source: "leases", recognition: words("At commencement recognize a right-of-use asset for leases in scope, subject to applicable recognition exemptions.", "أثبت أصل حق الاستخدام في تاريخ بدء عقد الإيجار الواقع ضمن النطاق، مع مراعاة إعفاءات الاعتراف المنطبقة."), control: words("Check the underlying asset, commencement, lease term and policy elections using the signed agreement.", "تحقّق من الأصل وتاريخ البدء والمدة والإعفاءات المختارة من العقد الموقع.") },
  "2310": { source: "leases", recognition: words("At commencement measure lease payments not yet paid at present value for leases within the recognition model. Separate principal and finance cost after commencement.", "في تاريخ البدء قِس مدفوعات الإيجار غير المسددة بالقيمة الحالية للعقود الخاضعة لنموذج الاعتراف. افصل أصل الالتزام عن تكلفة التمويل لاحقًا."), control: words("Reconcile the discount rate and payment schedule. Consider modifications and current/non-current classification separately.", "طابق معدل الخصم وجدول السداد. افحص التعديلات والتصنيف المتداول وغير المتداول بصورة مستقلة.") },
};
