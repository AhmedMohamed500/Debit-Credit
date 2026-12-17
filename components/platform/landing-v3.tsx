import {
  ArrowLeft, ArrowRight, BookOpen, Building2, ChartNoAxesCombined, Check, ClipboardList,
  FileCheck2, FileSpreadsheet, FolderOpen, GraduationCap, Landmark, Layers3, ShieldCheck, Trophy,
} from "lucide-react";
import type { Locale } from "@/types";
import type { ReactNode } from "react";

const art = "/landing/v3/";
const captures = "/landing/approved-implementation/";
type Routes = { locale: Locale; route: (path: string) => string; experience: string; start: string; employer: string; career: string; cv: string };

export function Photo({ name, className }: { name: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the standalone output uses the same HTML
    <img className={className} src={art + name + "-720.webp"} srcSet={art + name + "-720.webp 720w, " + art + name + "-1440.webp 1440w"} sizes="(max-width: 560px) 94vw, (max-width: 900px) 48vw, 760px" width="720" height="480" alt="" loading="lazy" decoding="async" />
  );
}

function ProductScreen({ name, locale, caption, kind = "monitor" }: { name: string; locale: Locale; caption: string; kind?: "laptop" | "monitor" }) {
  const excel = name === "excel";
  const source = (excel ? art : captures + "ui-") + name + "-" + locale;
  const small = excel ? 850 : 760;
  const large = excel ? 1700 : 1520;
  return <figure className={"v3-device v3-" + kind}>
    <div className="v3-device-frame">
      {/* eslint-disable-next-line @next/next/no-img-element -- show the complete captured product area */}
      <img src={source + "-" + small + ".webp"} srcSet={source + "-" + small + ".webp " + small + "w, " + source + "-" + large + ".webp " + large + "w"} sizes="(max-width: 760px) 94vw, 730px" alt="" loading="lazy" decoding="async" />
    </div>
    <figcaption>{caption}</figcaption>
  </figure>;
}

export function LandingShowcases({ locale, route, experience, start, employer, career, cv, children }: Routes & { children: ReactNode }) {
  const ar = locale === "ar";
  const t = (a: string, e: string) => ar ? a : e;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const index = [
    [BookOpen, "#features", t("الأكاديمية", "Academy")],
    [ClipboardList, "#practice-preview", t("المحاكاة", "Simulation")],
    [Trophy, "#arena-preview", t("المنافسات", "Arena")],
    [FileSpreadsheet, "#tools-lab", t("معمل الأدوات", "Tools Lab")],
    [FolderOpen, "#career-center", t("المركز المهني", "Career Center")],
    [Building2, "#companies", t("بوابة الشركات", "Employer Portal")],
  ] as const;
  const problems = [
    [t("من الدراسة إلى أول يوم شغل", "From studying to the first day at work"), t("الممارسة مش دايمًا متاحة، والحفظ وحده مملّ ومش بيبيّن تأثير القرار.", "Practical placements can be hard to find, and memorising entries can hide their real effect."), t("راجع مستندات شركة افتراضية، اختار المعالجة، وشوف أثر القيد في الدفاتر.", "Review a fictional company's documents, choose the treatment and see the effects in the books.")],
    [t("مسار واضح بدل المصادر المتفرقة", "An organised path through scattered resources"), t("بعض البرامج غالية، والمصادر كتير، وصعب تعرف نقاط ضعفك أو تبدأ منين.", "Some training is expensive, resources are scattered, and it is hard to know what to work on next."), t("ابدأ بتدريب مجاني، واتّبع المسار أو اختار تمرين لمهارة محتاج تراجعها.", "Start with free practice, follow a path or target a skill you want to revisit.")],
    [t("دليل عملي على مهاراتك", "Practical evidence of your skills"), t("بناء سيرة ومحفظة أعمال صعب، والشركات محتاجة دليل أوضح عند الاختيار.", "A CV and portfolio take work to build, and employers need clearer evidence when selecting candidates."), t("اجمع أعمالك التدريبية المؤهلة واختار إيه اللي تشاركه في ملفك المهني.", "Collect eligible training work and decide what to share from your professional profile.")],
  ] as const;
  const steps = [
    t("استلم المستند وطابق الفاتورة مع إذن الاستلام.", "Receive the invoice and match it to the goods receipt."),
    t("سجّل القيد وراجع التصحيح.", "Post the entry and review the feedback."),
    t("تابع الأثر على المخزون والتزامات الموردين.", "Follow the effect on inventory and the supplier liability."),
    t("راجع أعمالك المؤهلة للتوثيق في ملفك المهني.", "Review work that qualifies as evidence in your career profile."),
  ];
  return <>
    <nav className="v3-index" aria-label={t("أقسام المنتج", "Explore the product")}><div className="v3-shell">
      {index.map(([Icon, href, label]) => <a href={href} key={href}><Icon aria-hidden />{label}</a>)}
    </div></nav>

    <section className="v3-band v3-light v3-mission" id="purpose" aria-labelledby="v3-purpose-title"><div className="v3-shell">
      <div className="v3-split">
        <div><h2 id="v3-purpose-title">{t("المحاسبة أكبر من مجرد قيود وكورسات", "Accounting is bigger than entries and courses")}</h2>
          <p className="v3-lead">{t("Debit & Credit اتعملت علشان تجمع رحلة المحاسب من التعلم والتطبيق إلى تطوير المهارات والاستعداد لسوق العمل داخل تجربة واحدة، بدل التشتت بين مصادر وأدوات تدريب متعددة.", "Debit & Credit brings learning, practice, skill development and preparation for accounting work into one experience.")}</p>
          <a className="v3-link" href="#practice-preview">{t("شوف رحلة القيد", "See how an entry works")}<Arrow aria-hidden /></a>
        </div>
        <Photo name="practice" />
      </div>
      <div className="v3-editorial">{problems.map(([title, issue, response]) => <article key={title}>
        <h3>{title}</h3><p>{issue}</p><p><Check aria-hidden />{response}</p>
      </article>)}</div>
    </div></section>

    <section className="v3-band v3-paper" id="features" aria-labelledby="v3-academy"><div className="v3-shell v3-academy">
      <div><p className="v3-kicker">{t("الأكاديمية المحاسبية", "Learning Academy")}</p><h2 id="v3-academy">{t("ابدأ من اللي محتاج تتعلّمه", "Start with what you need to learn")}</h2>
        <p>{t("دروس قصيرة، أمثلة محلولة وتمارين تربط المفهوم بالقيد. ابدأ من الأساسيات أو راجع موضوع محدد قبل المهمة اللي بتشتغل عليها.", "Short lessons, worked examples and exercises connect each concept to an entry. Start with the basics or look up a topic before a task.")}</p>
        <a className="v3-link" href={route("/academy")}>{t("افتح الأكاديمية", "Open the Academy")}<Arrow aria-hidden /></a>
      </div>
      <ProductScreen name="academy" locale={locale} caption={t("واجهة التدريب الحر في الأكاديمية", "The Academy’s open practice workspace")} />
    </div></section>

    <section className="v3-band v3-dark v3-simulation" id="practice-preview" aria-labelledby="v3-work"><div className="v3-shell">
      <header className="v3-wide-heading"><p className="v3-kicker">{t("محاكاة الشركات", "Accounting Simulation")}</p><h2 id="v3-work">{t("اشتغل كمحاسب قبل ما تدخل سوق العمل", "Practise working as an accountant before your first job")}</h2>
        <p>{t("اتعامل مع مستندات وعمليات محاسبية داخل بيئة تدريب تحاكي طريقة العمل في الشركات.", "Work with documents and transactions in a simulated accounting workplace.")}</p></header>
      <div className="v3-split v3-sim-grid">
        <ProductScreen name="reality" locale={locale} caption={t("واقع المحاسبة · ترحيل استلام الشحنة في الحالة الأصلية", "Accounting Reality · posting the goods receipt in the original exercise")} />
        <div className="v3-work-notes"><ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
          <div className="v3-example">
            <h3>{t("مثال توضيحي · فاتورة مشتريات بالأجل", "Worked example · a credit purchase")}</h3>
            <p>{t("٥٬٠٠٠ جنيه مصري · جرد مستمر · بدون ضريبة قيمة مضافة", "EGP 5,000 · Perpetual inventory · Excluding VAT")}</p>
            <table className="ol-journal"><thead><tr><th scope="col">{t("الحساب", "Account")}</th><th scope="col">{t("مدين", "Debit")}</th><th scope="col">{t("دائن", "Credit")}</th></tr></thead><tbody>
              <tr><th scope="row">{t("المخزون", "Inventory")}</th><td>5,000</td><td>—</td></tr>
              <tr><th scope="row">{t("الموردون", "Accounts payable")}</th><td>—</td><td>5,000</td></tr>
            </tbody></table>
            <p>{t("المخزون والتزامات الموردين بيزيدوا بنفس القيمة. البنك ما بيتغيّرش لحظة الشراء.", "Inventory and supplier liabilities rise equally. The bank balance stays the same at purchase.")}</p>
          </div>
          <a className="ol-gold" href={experience}>{t("جرّب واقع المحاسبة", "Try Accounting Reality")}<Arrow aria-hidden /></a>
        </div>
      </div>
    </div></section>

    <section className="v3-band v3-teal" id="tools-lab" aria-labelledby="v3-tools"><div className="v3-shell">
      <header className="v3-wide-heading"><p className="v3-kicker">Accounting Tools Lab</p><h2 id="v3-tools">{t("اتعلم أدوات المحاسب بالتطبيق، مش بالحفظ", "Learn accounting tools by using them")}</h2>
        <p>{t("في Excel Foundations، بتشتغل على ورقة تدريبية فعلية من إدخال البيانات إلى التحقق من توازن المعادلة المحاسبية.", "In Excel Foundations, work through a real training worksheet, from entering data to checking the accounting equation.")}</p></header>
      <div className="v3-lab-grid">
        <ProductScreen name="excel" locale={locale} kind="laptop" caption={t("لقطة كاملة من ورقة المعمل · تمرين مفتوح ببيانات تدريبية وصيغ محسوبة", "Complete Lab worksheet · open practice with sample figures and evaluated formulas")} />
        <div className="v3-lab-notes">
          <h3>{t("من الخلية إلى الميزانية", "From a cell to a balance sheet")}</h3>
          <ol><li>{t("اتعرّف على الخلايا وصنّف بنود الأصول والالتزامات وحقوق الملكية.", "Identify cells and classify assets, liabilities and equity.")}</li>
          <li>{t("انقل البيانات من المستند لمكانها داخل الورقة.", "Transfer the source figures into the worksheet.")}</li>
          <li>{t("احسب الإجماليات بـ SUM وراجع التوازن. المراحل المفتوحة للتقييم تعرض ملاحظات على إجابتك.", "Calculate totals with SUM and check the balance. Assessed stages give feedback on your answer.")}</li></ol>
          <code dir="ltr">=SUM(B2:B5)</code>
          <a className="ol-gold" href={route("/bootcamp/excel-foundations")}>{t("جرّب معمل الأدوات المحاسبية", "Try the Accounting Tools Lab")}<Arrow aria-hidden /></a>
        </div>
      </div>
    </div></section>

    <section className="v3-band v3-competition" id="arena-preview" aria-labelledby="v3-arena"><div className="v3-shell v3-split">
      <div><p className="v3-kicker">{t("ساحة المنافسات", "Accounting Arena")}</p><h2 id="v3-arena">{t("العب، نافس، وكل تحدٍ يطوّر مهاراتك", "Play, compete and sharpen your skills with each challenge")}</h2>
        <p className="v3-lead">{t("راجع المستندات، اختار قرارك واعرف دقة القيد وسبب التصحيح. تابع نقاط الخبرة والإنجازات في المسارات اللي بتدعمهم.", "Inspect evidence, make a decision and see how accurately you posted. Track XP and achievements in the paths that support them.")}</p>
        <p>{t("التدريب الفردي مفتوح للضيف. المنافسة الرسمية ولوحة المتصدرين تحتاجان حسابًا.", "Guest individual practice is open. Official competition and the leaderboard require an account.")}</p>
        <div className="v3-links"><a className="ol-gold" href={route("/competition?view=practice")}>{t("ابدأ تحديًا فرديًا", "Try a practice challenge")}</a><a className="v3-link" href={route("/competition?view=leaderboard")}>{t("لوحة المتصدرين", "Leaderboard")}</a><a className="v3-link" href={route("/challenges")}>{t("المهام والتحديات", "Missions and challenges")}</a></div>
      </div>
      <ProductScreen name="arena" locale={locale} caption={t("واجهة التحدي بعد مراجعة الإجابة · بيانات تدريب", "Challenge interface after answer review · training data")} />
    </div></section>

    {children}

    <section className="v3-band v3-light v3-audiences" aria-labelledby="v3-audience"><div className="v3-shell">
      <h2 id="v3-audience">{t("مهما كان مستواك، عندك مكان هنا", "A place for every stage of your career")}</h2>
      <div className="v3-audience-grid">
        {([
          ["students", t("طلاب التجارة", "Students"), t("ابدأ صح من أول يوم", "Start well from day one"), t("لو القيد لسه صعب، افهم المدين والدائن من مثال وتدرّب بنفسك.", "If entries still feel unfamiliar, use worked examples and practice to understand debits and credits."), route("/academy")],
          ["graduates", t("حديثو التخرج", "Recent graduates"), t("قرّب المسافة بين الدراسة والشغل", "Bridge study and the workplace"), t("اشتغل على مستندات وتدريبات شركات افتراضية واجمع أعمالك المؤهلة.", "Work through simulated company documents and gather eligible work for your portfolio."), experience],
          ["accountants", t("المحاسبون العاملون", "Working accountants"), t("طوّر نفسك وإنت في شغلك", "Keep developing while you work"), t("راجع معالجة بعينها، جرّب أداة أو حل تحدّي على المهارة اللي محتاجها.", "Review a specific treatment, try a tool or take a challenge on a skill you want to improve."), route("/competition?view=practice")],
          ["companies", t("الشركات وأصحاب العمل", "Employers"), t("اختار على أساس المهارات", "Select on evidence of skills"), t("راجع أعمالًا شاركها المرشحون، واستخدم الفلاتر واطلب التواصل بموافقتهم.", "Review work candidates have shared, use filters and request contact with consent."), employer],
        ] as const).map(([name, label, title, copy, href]) => <article key={name}><Photo name={name} /><div><small>{label}</small><h3>{title}</h3><p>{copy}</p><a className="v3-link" href={href}>{t("استكشف التجربة", "Explore this experience")}<Arrow aria-hidden /></a></div></article>)}
      </div>
    </div></section>

    <section className="v3-band v3-paper" aria-labelledby="v3-access"><div className="v3-shell v3-access">
      <div><h2 id="v3-access">{t("كل اللي تحتاجه لتطوير نفسك، في مكان واحد", "What you need to keep developing, in one place")}</h2>
        <a className="ol-gold" href={start}>{t("ابدأ بتجربة مجانية", "Start with free practice")}<Arrow aria-hidden /></a></div>
      <div className="v3-comparison"><div><h3>{t("تعلّم متفرّق", "Fragmented learning")}</h3><p>{t("مصادر وأدوات منفصلة، مسار محتاج ترتيبه بنفسك، وتقدم ومحفظة أعمال متفرقين.", "Separate resources and tools, a path to organise yourself and progress scattered across different places.")}</p></div>
      <div><h3>Debit &amp; Credit</h3><p>{t("مسار مرتب بالسرعة المناسبة لك، تطبيق ومنافسات وأدوات، ومكان تراجع فيه تقدمك وأعمالك المؤهلة.", "A path at your own pace, practical challenges and tools, plus a place to review progress and eligible work.")}</p></div></div>
    </div></section>
    <CareerCenter locale={locale} career={career} cv={cv} />
    <section className="v3-band v3-light v3-employers" id="companies" aria-labelledby="v3-employer-title"><div className="v3-shell">
      <div className="v3-split"><div><p className="v3-kicker">{t("بوابة الشركات", "Employer Portal")}</p><h2 id="v3-employer-title">{t("اكتشف المهارات، مش مجرد أسماء في السيرة الذاتية", "Discover skills, not just names on a CV")}</h2>
        <p className="v3-lead">{t("راجع المشروعات والأعمال التدريبية والمهارات التي يختار أصحابها مشاركتها. تقدر تستخدم الفلاتر، والتواصل يخضع لإعدادات المشاركة وموافقة المرشح.", "Review training projects and skills candidates choose to share. Use filters, with contact subject to sharing settings and candidate consent.")}</p>
        <a className="ol-gold" href={employer}>{t("استكشف بوابة الشركات", "Explore the employer portal")}<Arrow aria-hidden /></a></div>
      <Photo name="companies" /></div>
      <div className="v3-employer-work"><ProductScreen name="employer" locale={locale} caption={t("واجهة الديمو · مرشحون خياليون وطلبات تواصل تجريبية", "Demo interface · fictional candidates and simulated contact requests")} />
        <aside><SearchList locale={locale} /><a className="v3-link" href={route("/employers/demo")}>{t("افتح الديمو التفاعلي", "Open the interactive demo")}<Arrow aria-hidden /></a></aside></div>
    </div></section>
  </>;
}

function SearchList({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  return <ul className="v3-employer-services">
    <li><Layers3 aria-hidden />{ar ? "فلترة بالاسم أو المهارة والمسار" : "Filter by name, skill and track"}</li>
    <li><FolderOpen aria-hidden />{ar ? "أمثلة أعمال ومشاريع محاسبية" : "Examples of accounting work and projects"}</li>
    <li><ShieldCheck aria-hidden />{ar ? "مشاركة الملف والتواصل بموافقة صاحبه" : "Profile sharing and contact with candidate consent"}</li>
  </ul>;
}

function CareerCenter({ locale, career, cv }: { locale: Locale; career: string; cv: string }) {
  const ar = locale === "ar";
  const t = (a: string, e: string) => ar ? a : e;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  return <section className="v3-band v3-career-center v3-light" id="career-center" aria-labelledby="v3-career-title"><div className="v3-shell">
    <header className="v3-wide-heading"><p className="v3-kicker" lang="en">Your Career Starts Here</p><h2 id="v3-career-title">{t("مهاراتك تستحق أكتر من مجرد سيرة ذاتية", "Your skills deserve more than a résumé")}</h2>
      <p>{t("حوّل تدريباتك ومشاريعك وإنجازاتك داخل المنصة إلى ملف مهني يساعدك على عرض مهاراتك والاستعداد لسوق العمل.", "Turn your training, projects and achievements into a professional profile that demonstrates your skills and helps you prepare for work.")}</p>
      <a className="ol-gold" href={career}>{t("ابنِ ملفك المهني الآن", "Build your career profile")}<Arrow aria-hidden /></a>
    </header>
    <div className="v3-career-devices">
      <figure className="v3-device v3-laptop v3-cv-laptop">
        <div className="v3-device-frame"><article className="v3-sample-cv" lang="en" dir="ltr">
          <p className="v3-cv-sample-label">Sample CV · Fictional contact</p>
          <strong>Nour Hassan</strong><p>nour.hassan@example.com · Cairo, Egypt</p>
          <h3>Professional Summary</h3><p>Accounting graduate with training in journal entries and reconciliation through simulated company exercises.</p>
          <h3>Education</h3><p>Bachelor of Commerce, Accounting</p>
          <h3>Accounting Skills</h3><p>Journal entries, ledger review, trial balance and Excel formulas.</p>
          <h3>Practical Projects</h3><p>Matched a supplier invoice against an order and goods receipt in a training case. Reconciled a simulated bank statement.</p>
        </article></div>
        <figcaption><a className="v3-link" href={cv}>{t("افتح أداة السيرة الذاتية", "Open the CV builder")}<Arrow aria-hidden /></a></figcaption>
      </figure>
      <figure className="v3-phone">
        <div lang="en" dir="ltr" className="v3-phone-body">
          <span className="v3-phone-caption">Demo professional profile</span>
          <strong>Nour Hassan</strong>
          <span>Accounting learner</span>
          <section><h3>Learning progress</h3><label>Journal entry practice <progress value={3} max={4} /></label><label>Excel practice <progress value={2} max={4} /></label></section>
          <section><h3>Practice evidence</h3><p><FolderOpen aria-hidden /> 2 completed projects</p><p><FileCheck2 aria-hidden /> 1 training achievement</p></section>
          <section><h3>My CV</h3><p className="v3-exports"><b>PDF</b><b>DOCX</b><b>TXT</b></p></section>
        </div>
      </figure>
    </div>
    <div className="v3-portfolio">
      <Photo name="portfolio" />
      <div><p className="v3-kicker">{t("معاينة محفظة أعمال · بيانات توضيحية", "Portfolio preview · sample data")}</p><h3>{t("اعرض الشغل اللي اتدرّبت عليه", "Show the work you’ve practised")}</h3>
        <ul><li><ClipboardList aria-hidden />{t("مراجعة فاتورة مورد ومطابقة المستندات", "Supplier invoice review and document match")}</li>
          <li><Landmark aria-hidden />{t("تسوية كشف بنك لشركة افتراضية", "Bank reconciliation for a fictional company")}</li>
          <li><GraduationCap aria-hidden />{t("راجع أدلة المهارات واستعد لمناقشتها في المقابلة", "Review your evidence and prepare to discuss it in an interview")}</li></ul>
        <p>{t("البروفايل يجمع الأعمال المؤهلة وأدلة تقدمك. إنت اللي بتحدد إيه اللي تشاركه.", "The profile gathers eligible work and evidence of your progress. You choose what you share.")}</p>
        <a className="v3-link" href={career}>{t("افتح ملفك المهني", "Open your career profile")}<Arrow aria-hidden /></a></div>
    </div>
  </div></section>;
}

export const roadmapIcons = [BookOpen, ClipboardList, ChartNoAxesCombined, Landmark];
