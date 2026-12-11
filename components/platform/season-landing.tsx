import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Building2, CalendarDays, ChartNoAxesCombined, Check,
  CircleHelp, ClipboardCheck, FileCheck2, FileSpreadsheet, FileText, Gamepad2, GraduationCap,
  Landmark, Layers3, NotebookPen, Search, Target, Trophy,
} from "lucide-react";
import { adjustedBalances, projectStatements } from "@/lib/student/financial-statements";
import type { Locale } from "@/types";

const scenes = "/landing/season-01";
type Copy = readonly [string, string];
const flow = [
  [ClipboardCheck, "استلام مهمة محاسبية", "Receive an accounting assignment"],
  [FileText, "تحليل المستندات", "Analyse source documents"],
  [NotebookPen, "تسجيل القيود", "Record entries"],
  [ChartNoAxesCombined, "مراجعة النتائج", "Review results"],
  [Gamepad2, "التقدم في الرحلة", "Advance through the journey"],
] as const;
const evidence = [
  [ClipboardCheck, "إتمام مهمة تدريبية", "Complete a training mission"],
  [FileCheck2, "قبول النتيجة بعد التقييم", "Pass the assessment"],
  [Layers3, "إضافة دليل عند استيفاء الشروط", "Record eligible training evidence"],
  [FileText, "عرضه في الملف والسيرة", "Show it in your profile and CV"],
] as const;

export function AccountingWork({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  return (
    <section className="season-work" id="features" aria-labelledby="season-work-title">
      <Image src={`${scenes}/workspace.webp`} alt="" fill sizes="(max-width: 1500px) 100vw, 1480px" />
      <div>
        <h2 id="season-work-title">{ar ? "العب وكأنك في شغل المحاسب" : "Play through the work of an accountant"}</h2>
        <p>{ar ? "كل مهمة في اللعبة مسؤولية محاسبية تتعلمها بالممارسة داخل بيئة عمل افتراضية." : "Every mission is an accounting responsibility you learn by doing in a simulated workplace."}</p>
        <ol className="season-flow">
          {flow.map(([Icon, a, en], index) => (
            <li key={en}><Icon aria-hidden="true" /><span>{ar ? a : en}</span>{index < flow.length - 1 && <Arrow className="season-flow-arrow" aria-hidden="true" />}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SeasonTraining({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const say = (a: string, en: string) => ar ? a : en;
  const href = (path: string) => `/${locale}${path}`;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const cards = [
    { title: ["عيش أول يوم عمل ليك كمحاسب", "Experience your first day as an accountant"], icon: Gamepad2, image: `${scenes}/first-shift.webp`, route: "/game/first-shift", cta: ["اكتشف تجربة First Shift", "Explore First Shift"], points: [["مراجعة فاتورة مورد", "Review a supplier invoice"], ["تسجيل تحصيل من عميل", "Record a customer collection"], ["تسجيل مصروف مكتب", "Record an office expense"], ["مراجعة القيود اليومية", "Review journal entries"], ["مراجعة دفتر الأستاذ", "Review the general ledger"]] },
    { title: ["التحقيق المحاسبي", "Accounting investigation"], icon: Search, image: `${scenes}/investigation.webp`, route: "/game/student?focus=classification-error", cta: ["راجع حالة محاسبية", "Review an accounting case"], points: [["اكتشاف الأخطاء", "Identify errors"], ["تحديد سبب الخطأ", "Find the cause"], ["تصحيح المعالجة المحاسبية", "Correct the accounting"], ["التعلم من النتيجة", "Learn from the outcome"]] },
    { title: ["معمل Excel المحاسبي", "Excel Accounting Lab"], icon: FileSpreadsheet, route: "/bootcamp/excel-foundations", cta: ["اكتشف معمل Excel", "Explore Excel Lab"], points: [["أوراق عمل تفاعلية", "Interactive worksheets"], ["خمس مراحل تدريبية", "Five practice stages"], ["صيغ حسابية مدعومة", "Supported formulas"], ["التحقق من التوازن", "Balance checks"], ["حفظ المسودة والتقدم", "Saved drafts and progress"]] },
    { title: ["مدينة الحسابات", "Account City"], icon: Landmark, image: `${scenes}/account-city.webp`, route: "/account-guide", cta: ["افهم كل حساب قبل ما تستخدمه", "Explore the account guide"], points: [["الأصول والالتزامات وحقوق الملكية", "Assets, liabilities and equity"], ["الإيرادات والمصروفات", "Revenue and expenses"], ["طبيعة الحساب والمدين والدائن", "Normal balances, debits and credits"], ["الزيادة والنقص وأمثلة عملية", "Increases, decreases and examples"]] },
    { title: ["أكاديمية المحاسبة", "Accounting Academy"], icon: GraduationCap, image: `${scenes}/academy.webp`, route: "/academy", cta: ["افتح الأكاديمية", "Open the academy"], points: [["شرح مبسط وأمثلة محلولة", "Clear explanations and worked examples"], ["تمارين تفاعلية", "Interactive practice"], ["تغذية راجعة", "Feedback"], ["إعادة المحاولة", "Try again"]] },
  ] satisfies Array<{title:Copy;icon:typeof Target;image?:string;route:string;cta:Copy;points:Copy[]}>;
  const [first, investigation, ...modules] = cards;
  const renderCard = ({ title, icon: Icon, image, route, cta, points }: typeof cards[number]) => (
    <article className={`season-training-card${image ? " season-training-photo" : " season-excel"}`} key={route}>
      {image ? (
        <div className="season-card-media"><Image src={image} alt="" fill sizes="(max-width: 400px) 92vw, (max-width: 620px) 38vw, 245px" /></div>
      ) : <ExcelPreview locale={locale} />}
      <div className="season-training-copy">
        <h3><Icon aria-hidden="true" />{say(...title)}</h3>
        <ul>{points.map(([a, en]) => <li key={en}>{say(a, en)}</li>)}</ul>
        <Link href={href(route)}>{say(...cta)}<Arrow aria-hidden="true" /></Link>
      </div>
    </article>
  );
  return (
    <>
      <section className="season-training" aria-labelledby="season-practice-title">
        <h2 id="season-practice-title">{say("مهام تحاكي شغل المحاسب", "Practise the work of an accountant")}</h2>
        <div className="season-training-grid">
          {renderCard(first)}
          {renderCard(investigation)}
          <StatementsPreview locale={locale} />
        </div>
      </section>
      <section className="season-training" aria-labelledby="season-resources-title">
        <h2 id="season-resources-title">{say("أدوات ومراجع تساعدك في التدريب", "Tools and references for your training")}</h2>
        <div className="season-training-grid">
          {modules.map(renderCard)}
        </div>
      </section>
      <div className="season-outcomes">
        <aside className="lf-arena" id="competition" aria-labelledby="season-arena-title">
          <Image src={`${scenes}/arena.webp`} alt="" fill sizes="(max-width: 680px) 90vw, 600px" />
          <div>
            <h2 id="season-arena-title"><Trophy aria-hidden="true" />{say("ساحة التحدي والمنافسات", "Accounting Arena")}</h2>
            <p>{say("المحاسبة مش مجرد مذاكرة... دي كمان تحدّي.", "Put your accounting skills to the test.")}</p>
            <p>{say("تحديات ومنافسات اختيارية بنتائج وترتيب حسب قواعد المنصة.", "Optional challenges and competitions with results and rankings under platform rules.")}</p>
            <Link href={href("/competition")}>{say("ادخل المنافسة", "Enter competition")}<Arrow aria-hidden="true" /></Link>
          </div>
        </aside>
        <section className="season-evidence" aria-labelledby="season-evidence-title">
          <h2 id="season-evidence-title">{say("من المهمة إلى المهارة ثم لملفك المهني", "From the mission to your professional profile")}</h2>
          <ol className="season-flow">
            {evidence.map(([Icon, a, en], i) => <li key={en}><Icon aria-hidden="true" /><span>{say(a, en)}</span>{i < evidence.length - 1 && <Arrow className="season-flow-arrow" aria-hidden="true" />}</li>)}
          </ol>
        </section>
      </div>
    </>
  );
}

function StatementsPreview({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const balances = projectStatements(adjustedBalances);
  const money = new Intl.NumberFormat(ar ? "ar-EG" : "en-EG", { style:"currency", currency:"EGP", maximumFractionDigits:0 });
  const income = [
    [ar ? "الإيرادات" : "Revenue", balances.revenue],
    [ar ? "تكلفة المبيعات" : "Cost of sales", balances.costOfSales],
    [ar ? "مجمل الربح" : "Gross profit", balances.grossProfit],
    [ar ? "الربح التشغيلي" : "Operating profit", balances.operatingProfit],
    [ar ? "صافي الربح" : "Net profit", balances.netProfit],
  ] as const;
  const position = [
    [ar ? "إجمالي الأصول" : "Total assets", balances.assets],
    [ar ? "إجمالي الالتزامات" : "Total liabilities", balances.currentLiabilities + balances.nonCurrentLiabilities],
    [ar ? "حقوق الملكية" : "Total equity", balances.equity],
    [ar ? "ميزان المراجعة لكل طرف" : "Trial balance per side", balances.debit],
  ] as const;
  const tables = [[ar ? "قائمة الدخل" : "Income statement", income], [ar ? "المركز المالي" : "Financial position", position]] as const;
  return (
    <article className="season-training-card season-statements">
      <h3><ChartNoAxesCombined aria-hidden="true" />{ar ? "من ميزان المراجعة إلى القوائم المالية" : "From trial balance to financial statements"}</h3>
      <p>{ar ? "شركة ميزان للتجارة · حالة تدريبية" : "Mizan Trading · Training case"}</p>
      <div className="season-tables">
        {tables.map(([label, rows]) => (
          <table key={label}><caption>{label}</caption><tbody>
            {rows.map(([name, amount]) => <tr key={name}><th scope="row">{name}</th><td><bdi>{money.format(amount)}</bdi></td></tr>)}
          </tbody></table>
        ))}
      </div>
      <Link href={`/${locale}/bootcamp/financial-statements?mission=classify-balances`}>{ar ? "افتح تدريب القوائم المالية" : "Open financial statements training"}<Arrow aria-hidden="true" /></Link>
    </article>
  );
}

function ExcelPreview({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  return (
    <div className="season-excel-preview">
      <table dir="ltr" lang="en">
        <caption lang={locale}>{ar ? "مثال من حالة ميزان" : "Mizan case example"}</caption>
        <thead><tr><th scope="col">Account</th><th scope="col">Debit</th><th scope="col">Credit</th></tr></thead>
        <tbody>
          {adjustedBalances.slice(0, 3).map((row) => (
            <tr key={row.id}><th scope="row">{row.label.en}</th><td>{row.debit.toLocaleString("en")}</td><td>{row.credit.toLocaleString("en")}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SeasonClosing({ locale, levels, missions }: { locale: Locale; levels: number; missions: number }) {
  const ar = locale === "ar";
  const say = (a: string, en: string) => ar ? a : en;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const audiences = [
    ["persona-student-v1.webp", "طالب تجارة", "Commerce student"],
    ["persona-graduate-v1.webp", "حديث التخرج", "Recent graduate"],
    ["persona-working-v1.webp", "محاسب مبتدئ", "Beginning accountant"],
    ["persona-experienced-v1.webp", "عايز تتعلم المحاسبة", "New to accounting"],
    ["employer-demo-accountant-v1.png", "صاحب عمل", "Employer"],
  ];
  const future = [
    ["02", "تجربة الشركة", "The Company Experience"], ["03", "إتقان Excel", "Excel Mastery"],
    ["04", "مهمة الإقفال", "The Closing Mission"], ["05", "المحاسبة الصناعية", "Industrial Accounting"],
    ["06", "عالم ERP", "ERP World"], ["07", "الطريق إلى الإدارة المالية", "Road to CFO"],
  ];
  const faq = [
    ["هل أحتاج إلى خبرة محاسبية سابقة؟", "Do I need accounting experience?", "تقدر تبدأ من الأساسيات بأمثلة وتمارين موجهة.", "You can start with the foundations and work through guided examples and exercises."],
    ["هل التدريب داخل شركات حقيقية أم افتراضية؟", "Are the companies real or fictional?", "هتتدرب داخل شركات افتراضية على مهام تحاكي مسؤوليات المحاسب.", "You practise accounting responsibilities in fictional companies."],
    ["هل أقدر أستخدم المنصة من الموبايل؟", "Can I use the platform on my phone?", "تقدر تتصفح المنصة وتبدأ التدريب من الموبايل. شاشة أكبر تساعدك في أوراق العمل الواسعة.", "You can browse and start training on a phone. Wider worksheets are easier on a larger screen."],
    ["هل يمكن تحميل السيرة الذاتية؟", "Can I download my CV?", "بعد تحديث بياناتك المؤهلة تقدر تنزّل السيرة الإنجليزية بصيغ PDF وDOCX وTXT.", "After updating your eligible details, you can download the English CV as PDF, DOCX or TXT."],
    ["هل تستطيع الشركات رؤية بياناتي؟", "Can companies see my data?", "الشركات تشوف الحقول والأعمال اللي تسمح بعرضها وفق إعدادات المشاركة والخصوصية.", "Companies can see the fields and training work you allow under your sharing and privacy settings."],
    ["هل المنصة تضمن التوظيف؟", "Does the platform guarantee employment?", "قرار التوظيف يرجع لصاحب العمل. المنصة توفر تدريبًا ووسائل لعرض الأعمال المؤهلة.", "Hiring decisions are made by employers. The platform provides training and ways to present eligible work."],
    ["هل التدريب مجاني؟", "Is training free?", "التدريب في الموسم الأول مجاني. تقدر تبدأ كزائر وتحفظ الممارسة في متصفحك.", "Season 01 training is free. Start as a guest and keep practice in this browser."],
    ["هل ستتم إضافة مهام ومراحل جديدة؟", "Will you add more missions and levels?", "التوسعات الموضّحة في الخريطة تعتمد على التطوير والتحقق من المحتوى وتجربته.", "The roadmap depends on development, content validation and testing."],
  ];
  return (
    <>
      <div className="season-discovery">
        <section className="season-audience" aria-labelledby="season-audience-title">
          <h2 id="season-audience-title">{say("لمن هذه المنصة؟", "Who is it for?")}</h2>
          <ul>{audiences.map(([image, a, en]) => <li key={en}><Image src={`/landing/${image}`} alt="" width={90} height={90} /><b>{say(a, en)}</b></li>)}</ul>
        </section>
        <aside className="season-current" aria-labelledby="current-season-title">
          <Image src="/game/first-shift-city-v2.png" alt="" fill sizes="180px" />
          <h2 id="current-season-title">{say("الموسم الأول — البداية", "Season 01 — The Beginning")}</h2>
          {ar && <b lang="en" dir="ltr">SEASON 01 — THE BEGINNING</b>}
          <ul>
            <li><Check aria-hidden="true" />{say(`${levels} مستويات تدريبية و${missions} مهمة بتقييم على الخادم`, `${levels} levels and ${missions} server-assessed missions`)}</li>
            <li><Check aria-hidden="true" />{say("خمس محطات ممارسة في First Shift", "Five First Shift practice checkpoints")}</li>
            <li><Check aria-hidden="true" />{say("معمل Excel التأسيسي ومدينة الحسابات والأكاديمية", "Foundational Excel Lab, Account City and Academy")}</li>
            <li><Check aria-hidden="true" />{say("المنافسة، الملف المهني، السيرة وبوابة الشركات", "Competition, profile, CV and employer portal")}</li>
          </ul>
        </aside>
        <section className="season-future" aria-labelledby="season-future-title">
          <div>
            <p lang="en" dir="ltr">THE WORLD KEEPS GROWING</p>
            <h2 id="season-future-title">{say("رحلتك مش بتنتهي هنا.", "Your journey continues.")}</h2>
            <p>{say("عالم محاسبي بيتوسع، بتحديات وشركات افتراضية ومهام مهنية أكثر تطورًا.", "An accounting world with plans for more challenges, virtual companies and professional missions.")}</p>
            <ul className="season-future-concepts">
              <li><CalendarDays aria-hidden="true" />{say("مهام متجددة", "Live missions")}</li>
              <li><Building2 aria-hidden="true" />{say("شركات جديدة", "New companies")}</li>
              <li><Trophy aria-hidden="true" />{say("مواسم وتحديات", "Seasons and challenges")}</li>
            </ul>
          </div>
          <div className="season-roadmap">
            <h3>{say("خارطة التطوير المستقبلية", "Future development roadmap")}</h3>
            <ol>{future.map(([number, a, en]) => <li key={number}><bdi>{number}</bdi>{say(a, en)}</li>)}</ol>
          </div>
        </section>
        <section className="season-faq" aria-labelledby="season-faq-title">
          <h2 id="season-faq-title"><CircleHelp aria-hidden="true" />{say("الأسئلة الشائعة", "Frequently asked questions")}</h2>
          <div>{faq.map(([a, en, answerAr, answerEn]) => <details key={en}><summary>{say(a, en)}</summary><p>{say(answerAr, answerEn)}</p></details>)}</div>
        </section>
      </div>
      <section className="season-final" aria-labelledby="season-final-title">
        <Image src={`${scenes}/closing.webp`} alt="" fill sizes="(max-width: 1500px) 96vw, 1480px" />
        <div>
          <h2 id="season-final-title">{say("ابدأ أول مهمة محاسبية وابنِ مسارك المهني", "Start your first accounting mission and build your career")}</h2>
          <p>{say("تعلم المحاسبة، طبّق ما تعلمته، نافس، وطوّر مهاراتك خطوة بخطوة.", "Learn accounting, put it into practice, compete and build your skills step by step.")}</p>
          <Link className="lf-gold" href={`/${locale}/journey`}>{say("ابدأ التدريب الآن — بدون تسجيل", "Start training without signing up")}<Arrow aria-hidden="true" /></Link>
        </div>
      </section>
    </>
  );
}
