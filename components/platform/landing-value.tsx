import { ArrowLeft, ArrowRight, BookOpen, Building2, CheckCircle2, ClipboardCheck, FileSpreadsheet, FileText, GraduationCap, ListChecks, Route, Search, TrendingUp, Trophy, Users } from "lucide-react";
import type { Locale } from "@/types";

const path = "/landing/approved-implementation/";

export function LandingPreview({ name, locale, label, href }: {name: string; locale: Locale; label: string; href: string}) {
  const base = path + "ui-" + name + "-" + locale;
  return <a className="ol-product-preview" href={href}>
    <span><span className="ol-preview-dot" />{label}</span>
    {/* eslint-disable-next-line @next/next/no-img-element -- shared with the static export */}
    <img src={base + "-760.webp"} srcSet={base + "-760.webp 760w, " + base + "-1520.webp 1520w"} sizes="(max-width: 760px) 94vw, 44vw" alt="" width="760" height="538" loading="lazy" decoding="async" />
  </a>;
}

export function LandingNarrative({ locale, route, experience }: { locale: Locale; route: (path: string) => string; experience: string }) {
  const ar = locale === "ar";
  const t = (a: string, e: string) => ar ? a : e;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const practice = route("/competition?view=practice");
  const problems = [
    [BookOpen, t("الدراسة لوحدها ما بتجهزش لمواقف الشغل", "Studying alone leaves a gap before work"), t("صعب تلاقي تدريب عملي، والحفظ ممكن يبقى مملّ من غير ما تفهم أثر القيد.", "Practical placements can be hard to find, and memorising entries hides their effect."), t("اشتغل على مستندات شركة افتراضية، سجّل القيد وشوف أثره في الدفاتر.", "Work with simulated company documents, post an entry and see its effect in the books.")],
    [Route, t("التعلّم متفرّق وتقييم مستواك مش سهل", "Learning is fragmented and progress is hard to judge"), t("المصادر كتير، بعض البرامج مرتفعة التكلفة، ومراجعة المهارات أثناء الشغل محتاجة وقت.", "Resources are scattered, some courses are costly, and brushing up while working takes time."), t("ابدأ بتجربة مجانية، واتّبع مسارًا واضحًا أو اختار تمرينًا على مهارة محددة وراجع التغذية الراجعة.", "Start with a free practice exercise, follow a structured path or target one skill and review the feedback.")],
    [FileText, t("إثبات المهارة أصعب من ذكرها في السيرة", "Evidence matters more than a list of skills"), t("المتعلم محتاج ملف عملي، والشركة محتاجة تشوف المهارات وراء السيرة.", "Learners need a practical portfolio and employers need to see the skills behind a CV."), t("اجمع أعمالك التدريبية المؤهلة، واعرضها في ملف مهني تختار أنت ما تشاركه منه.", "Collect eligible training work in a career profile and choose what you share.")],
  ] as const;
  const walk = [
    t("استلم فاتورة شراء بضاعة بالأجل.", "Receive an invoice for goods bought on credit."),
    t("طابق الفاتورة مع مستند الاستلام.", "Match the invoice to the goods receipt."),
    t("سجّل القيد في دفتر اليومية.", "Post the journal entry."),
    t("راجع الإجابة وافهم سبب المعالجة.", "Review the answer and why it works."),
    t("تابع الزيادة في المخزون والتزام المورد.", "Track the increase in inventory and supplier liability."),
  ];
  return <>
    <section className="ol-purpose ol-shell" id="purpose" aria-labelledby="ol-purpose-title">
      <h2 id="ol-purpose-title">{t("ليه Debit & Credit اتعملت؟", "Why we built Debit & Credit")}</h2>
      <p>{t("دراسة المحاسبة بداية الطريق. في الشغل، المحاسب محتاج يفهم المستند، يختار المعالجة، ويقدر يفسّر النتيجة.", "Accounting study is the starting point. At work you need to understand the document, choose the treatment and explain the result.")}</p>
    </section>
    <section className="ol-problems ol-shell" aria-label={t("تحديات وحلول", "Challenges and practical responses")}>
      <div className="ol-problem-head"><span>{t("التحدي", "The challenge")}</span><span>{t("إزاي المنصة بتساعدك", "How the platform helps")}</span></div>
      {problems.map(([Icon, name, issue, answer]) => <article key={name}><div><Icon aria-hidden /><h3>{name}</h3><p>{issue}</p></div><p><CheckCircle2 aria-hidden />{answer}</p></article>)}
    </section>
    <section className="ol-product-section ol-shell" id="practice-preview" aria-labelledby="ol-work-title">
      <div className="ol-product-copy">
        <h2 id="ol-work-title">{t("اشتغل كمحاسب قبل ما تدخل سوق العمل", "Practise working as an accountant before your first job")}</h2>
        <p>{t("عيش تجربة العمل المحاسبي من خلال مستندات ومهام وشركات افتراضية وتحديات عملية.", "Work through company documents and practical tasks in a simulated workplace.")}</p>
        <ol className="ol-steps">{walk.map(step => <li key={step}>{step}</li>)}</ol>
        <a className="ol-gold" href={experience}>{t("جرّب واقع المحاسبة", "Try Accounting Reality")}<Arrow aria-hidden /></a>
        <div className="ol-journal">
          <h3><FileText aria-hidden />{t("مثال توضيحي · شراء بضاعة بالأجل", "Worked example · Goods bought on credit")}</h3>
          <p>{t("٥٬٠٠٠ جنيه مصري · جرد مستمر · بدون ضريبة قيمة مضافة", "EGP 5,000 · Perpetual inventory · Excluding VAT")}</p>
          <table>
            <thead><tr><th scope="col">{t("الحساب", "Account")}</th><th scope="col">{t("مدين", "Debit")}</th><th scope="col">{t("دائن", "Credit")}</th></tr></thead>
            <tbody><tr><th scope="row">{t("المخزون", "Inventory")}</th><td>5,000</td><td>—</td></tr><tr><th scope="row">{t("الموردون", "Accounts payable")}</th><td>—</td><td>5,000</td></tr></tbody>
          </table>
          <p>{t("المخزون والتزامات الموردين يزيدوا بنفس القيمة. رصيد البنك لا يتغيّر لحظة الشراء.", "Inventory and supplier liabilities rise by the same amount. The bank balance stays the same at purchase.")}</p>
        </div>
      </div>
      <LandingPreview locale={locale} name="reality" label={t("واقع المحاسبة · حالة منفصلة من التطبيق", "Accounting Reality · a separate case from the app")} href={experience} />
    </section>
    <section className="ol-product-section ol-arena-story ol-shell" id="arena-preview" aria-labelledby="ol-arena-title">
      <div className="ol-product-copy">
        <h2 id="ol-arena-title">{t("المحاسبة مش لازم تكون مملة", "Accounting doesn't have to be boring")}</h2>
        <p>{t("حل تحديات محاسبية وراجع دقة القيد والقرار. بعض المسارات تستخدم نقاط الخبرة والإنجازات لتوضيح التقدم. المنافسة الرسمية ولوحة المتصدرين تتطلبان حسابًا.", "Solve accounting challenges and review your journal accuracy and judgement. Some tracks use XP and achievements to show progress. Official competition and leaderboard access require an account.")}</p>
        <dl className="ol-challenge-flow">
          <div><dt>{t("التحدي", "Challenge")}</dt><dd>{t("هل المبلغ المدفوع لمورد مقابل التزام قائم يُسجل مصروفًا جديدًا؟", "Is a payment against an existing supplier balance a new expense?")}</dd></div>
          <div><dt>{t("إجابة نموذجية", "Sample answer")}</dt><dd>{t("السداد يقلّل رصيد الموردين ورصيد البنك.", "The payment reduces accounts payable and the bank balance.")}</dd></div>
          <div><dt>{t("التغذية الراجعة", "Feedback")}</dt><dd>{t("الشراء والسداد عمليتان. راجع أثر كل واحدة، ثم جرّب تحديًا آخر أو ارجع للمهام اليومية.", "Purchase and payment are separate events. Review each impact, then try another case or a daily mission.")}</dd></div>
        </dl>
        <div className="ol-inline-links"><a href={practice}>{t("ابدأ تحديًا فرديًا", "Try an individual challenge")}<Arrow aria-hidden /></a><a href={route("/competition?view=leaderboard")}>{t("لوحة المتصدرين", "Leaderboard")}<Arrow aria-hidden /></a><a href={route("/challenges")}>{t("المهام والتحديات", "Missions and challenges")}<Arrow aria-hidden /></a></div>
      </div>
      <LandingPreview name="arena" locale={locale} label={t("من التدريب الفردي · حالة تدريبية", "From individual practice · training case")} href={practice} />
    </section>
  </>;
}

export function LandingValue({ locale, route, experience, start, employer, cv }: {locale: Locale; route: (path: string) => string; experience: string; start: string; employer: string; cv: string}) {
  const ar = locale === "ar";
  const t = (a: string, e: string) => ar ? a : e;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const pillars = [
    [BookOpen, "academy", t("الأكاديمية المحاسبية", "Learning Academy"), t("ابدأ من درس صغير بدل البحث عن نقطة البداية. اقرأ مثالًا وراجع فهمك بتمرين ضمن مسار واضح.", "Start with a short lesson, work through an example and check your understanding within a structured path."), t("دروس وتمارين متاحة", "Lessons and exercises available"), route("/academy")],
    [ClipboardCheck, "reality", t("محاكاة العمل المحاسبي", "Accounting Simulation"), t("جرّب التعامل مع مستندات ودفاتر شركة افتراضية. افهم كيف ينتقل القرار من المستند إلى أثر مالي.", "Handle documents and books for a fictional company. See how a decision carries through to the accounts."), t("تجربة عملية مجانية", "Free practice experience"), experience],
    [Trophy, "arena", t("ساحة المنافسات", "Accounting Arena"), t("اعرف أين أخطأت من خلال حالات فردية وتغذية راجعة. المنافسة الرسمية والترتيب متاحان بتسجيل الدخول.", "Find where you went wrong with individual cases and feedback. Sign in for official competition and rankings."), t("تدريب فردي متاح للضيف", "Guest practice available"), route("/competition")],
    [FileSpreadsheet, "excel", t("معمل الأدوات المحاسبية", "Accounting Tools Lab"), t("طبّق المعادلات والصيغ على أوراق Excel تدريبية بدل الاكتفاء بقراءة الصيغة.", "Build confidence with formulas and checks in hands-on Excel workpapers."), t("يتضمّن Excel Foundations", "Includes Excel Foundations"), route("/bootcamp/excel-foundations")],
    [FileText, "career", t("المركز المهني", "Career Center"), t("حوّل الأعمال المؤهلة والمهارات إلى ملف مهني وسيرة إنجليزية قابلة للتعديل والتصدير.", "Turn eligible work and skills into a career profile and editable English CV."), t("ملف مهني وسيرة ذاتية متاحان", "Career profile and CV available"), cv],
    [Building2, "employer", t("بوابة أصحاب العمل", "Employer Portal"), t("ابحث عن مهارات وراجع مشروعات تدريبية شاركها أصحابها. جرّب الفلاتر وطلبات التواصل في الديمو.", "Review shared training projects and skills. Try filters and contact requests in the demo."), t("ديمو بمرشحين خياليين", "Demo with fictional candidates"), employer],
  ] as const;
  const audiences = [
    [GraduationCap, t("طلاب التجارة", "Students"), t("ابدأ من الأساسيات وافهم المحاسبة بطريقة عملية.", "Start with the fundamentals and learn with practical examples."), route("/academy")],
    [FileText, t("حديثو التخرج", "Recent graduates"), t("تدرّب على مواقف العمل وابنِ ملفك المهني.", "Practise workplace scenarios and build your career profile."), experience],
    [TrendingUp, t("المحاسبون العاملون", "Working accountants"), t("راجع المفاهيم وجرّب تحديات على مهارات محتاج تطوّرها.", "Review concepts and practise the skills you want to strengthen."), route("/competition?view=practice")],
    [Users, t("الشركات وأصحاب العمل", "Employers"), t("راجع أعمال ومهارات المرشحين اللي اختاروا مشاركتها.", "Review work and skills candidates have chosen to share."), employer],
  ] as const;
  return <>
    <section className="ol-capabilities ol-shell" id="features" aria-labelledby="ol-capabilities-title">
      <h2 id="ol-capabilities-title">{t("من التعلّم إلى ملف مهني تقدر تعرضه", "From learning to work you can show")}</h2>
      {pillars.map(([Icon, visual, title, detail, availability, href]) => <article key={visual} className={"ol-capability ol-cap-" + visual}>
        <div><Icon aria-hidden /><h3>{title}</h3><p>{detail}</p><small>{availability}</small><a className="ol-link" href={href}>{t("افتح القسم", "Explore this area")}<Arrow aria-hidden /></a></div>
        {visual === "career" ? <div className="ol-career-preview"><FileText aria-hidden /><strong>ATS CV</strong><span>Professional Summary</span><span>Skills · Projects</span><small>{t("معاينة توضيحية · PDF · DOCX · TXT", "Sample preview · PDF · DOCX · TXT")}</small></div>
          : <LandingPreview name={visual} locale={locale} label={t("لقطة من المنصة", "Product screenshot")} href={href} />}
      </article>)}
    </section>
    <section className="ol-audience-list ol-shell" aria-labelledby="ol-audience-title">
      <h2 id="ol-audience-title">{t("مهما كان مستواك، عندك مكان هنا", "There's room for you at every level")}</h2>
      <div>{audiences.map(([Icon, title, detail, href]) => <a key={title} href={href}><Icon aria-hidden /><h3>{title}</h3><p>{detail}</p><Arrow aria-hidden /></a>)}</div>
    </section>
    <section className="ol-cost ol-shell" aria-labelledby="ol-cost-title">
      <h2 id="ol-cost-title">{t("بدل ما تتشتت بين عشرات المصادر، ابدأ من مكان واحد", "Start in one place instead of searching across dozens of sources")}</h2>
      <div>
        <article><Search aria-hidden /><h3>{t("رحلة متفرقة", "Fragmented learning")}</h3><p>{t("مصدر للشرح، مكان منفصل للتطبيق، وملف تتابع فيه إنجازاتك بنفسك.", "One resource for explanations, another for practice and a separate place to track what you did.")}</p></article>
        <article><ListChecks aria-hidden /><h3>Debit & Credit</h3><p>{t("اتعلّم وطبّق بالسرعة المناسبة لك. اتبع مسارًا مرتبًا، راجع تقدمك، وابنِ محفظة من أعمالك المؤهلة.", "Learn and practise at your own pace. Follow a structured path, track your progress and build a portfolio from eligible work.")}</p><a className="ol-link" href={start}>{t("ابدأ بتجربة مجانية", "Start with free practice")}<Arrow aria-hidden /></a></article>
      </div>
    </section>
  </>;
}

export function LandingQuestions({ locale, route, experience, start, employer, cv }: {locale: Locale; route: (path: string) => string; experience: string; start: string; employer: string; cv: string}) {
  const t = (a: string, e: string) => locale === "ar" ? a : e;
  const questions = [
    [t("هل المنصة مناسبة للمبتدئين؟", "Can beginners use the platform?"), t("أيوه. تقدر تبدأ بأساسيات الحسابات والمدين والدائن والقيود، بأمثلة وتمارين.", "Yes. Start with account fundamentals, debits and credits, and journal entries with worked examples."), route("/journey")],
    [t("هل المنصة مناسبة للمحاسبين العاملين؟", "Is it useful for working accountants?"), t("تقدر تراجع حسابًا محددًا أو تختار تحديًا فرديًا على مهارة زي التسوية البنكية.", "You can review a specific account or try an individual challenge such as bank reconciliation."), route("/game/bank-reconciliation")],
    [t("هل التدريب عملي أم نظري؟", "Is the learning practical or theoretical?"), t("فيه شرح وتمارين. تجربة واقع المحاسبة تستخدم مستندات وقيودًا لشركة افتراضية.", "It includes lessons and exercises. Accounting Reality uses documents and entries from a simulated company."), experience],
    [t("ما هي مدينة الحسابات؟", "What is Accounting City?"), t("دليل تفاعلي لفهم الحسابات وطبيعتها واستخدامها، مع روابط للتدريبات المرتبطة بها.", "An interactive guide to accounts, their purpose and related practice."), route("/account-guide")],
    [t("كيف يعمل نظام التحديات؟", "How do challenges work?"), t("حل حالة وراجع النتيجة والتغذية الراجعة. الترتيب والمنافسة الرسمية يحتاجان حسابًا.", "Solve a case and review the feedback. Official competition and standings require an account."), route("/competition")],
    [t("كيف أنشئ سيرتي الذاتية؟", "How do I create a CV?"), t("افتح أداة السيرة، أضف بياناتك وراجع النسخة الإنجليزية، ثم اختر صيغة التصدير المتاحة.", "Open the CV tool, enter your details, review the English CV and choose an available export format."), cv],
    [t("هل يمكن للشركات مراجعة ملفي المهني؟", "Can employers review my career profile?"), t("المراجعة تعتمد على خيارات المشاركة وموافقتك. ديمو الشركات يستخدم شخصيات خيالية.", "Review depends on your sharing settings and consent. The employer demo uses fictional candidates."), employer],
    [t("هل يمكن تجربة المنصة مجانًا؟", "Can I try the platform for free?"), t("فيه تدريب مجاني تقدر تبدأه من غير تسجيل.", "You can open a free practice exercise without registering."), start],
  ] as const;
  return <section className="ol-faq ol-shell" id="faq" aria-labelledby="ol-faq-title">
    <h2 id="ol-faq-title">{t("الأسئلة الشائعة", "Frequently asked questions")}</h2>
    <div>{questions.map(([question, answer, href]) => <details key={question}><summary>{question}</summary><p>{answer} <a href={href}>{t("افتح القسم", "Open the relevant area")}</a></p></details>)}</div>
  </section>;
}
