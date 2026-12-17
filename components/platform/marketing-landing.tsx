import {
  ArrowLeft, Award, BarChart3, BookOpen, BriefcaseBusiness, Building2, Calculator,
  CirclePlay, Coins, FileText, FolderOpen, Gamepad2,
  Landmark, Layers3, Menu, Package, Route, Search, ShieldCheck, Target, Trophy, Users,
} from "lucide-react";
import type { Locale } from "@/types";
import { LandingNarrative, LandingPreview, LandingQuestions, LandingValue } from "./landing-value";

const official = "https://debit-credit-nine.vercel.app";
const firstMission = "/bootcamp?mission=business-world&practice=free";
const demo = "/bootcamp/accounting-reality";

export function MarketingLanding({ locale, standalone = false }: { locale: Locale; standalone?: boolean }) {
  const ar = locale === "ar";
  const t = (arabic: string, english: string) => ar ? arabic : english;
  const route = (path: string) => `${standalone ? official : ""}/${locale}${path}`;
  const start = standalone ? `/${locale}${demo}/` : route(firstMission);
  const experience = standalone ? start : route(demo);
  const career = route("/career-profile");
  const cv = route("/career-profile/cv");
  const employer = route(standalone ? "/employers" : "/employers/demo");
  const competition = route("/competition");
  const academy = route("/academy");
  const journey = route("/journey");
  const city = route("/account-guide");
  const evidence = route("/career-profile/skills");
  const switchLanguage = standalone ? `/landing/${ar ? "en" : "ar"}/` : ar ? "/en" : "/ar";

  const nav = [
    ["#home", t("الرئيسية", "Home")],
    ["#features", t("مميزات المنصة", "Features")],
    ["#tracks", t("مدينة الحسابات", "Accounting City")],
    ["#career", t("مسارك المهني", "Your career")],
    ["#companies", t("للشركات", "For employers")],
  ];
  const pillars = [
    [Route, t("مسارات تعلم", "Learning paths"), t("من الأساسيات إلى التطبيق", "From fundamentals to practice"), journey],
    [Layers3, t("تطبيق عملي", "Practical work"), t("على بيانات شركات افتراضية", "With simulated company data"), start],
    [Gamepad2, t("مهام وتحديات", "Missions and challenges"), t("محاسبية مستوحاة من العمل", "Inspired by accounting work"), competition],
    [Award, t("إنجازات المهارات", "Skills and achievements"), t("مدعومة بأدلة التدريب", "Backed by training evidence"), evidence],
    [BarChart3, t("متابعة التقدم", "Track your progress"), t("وقياس المهارات", "And review your skills"), journey],
    [Users, t("بوابة الشركات", "Employer portal"), t("مع خيارات مشاركة للمتدربين", "With sharing controls for learners"), employer],
    [BriefcaseBusiness, t("بناء ملف مهني", "Build a career profile"), "ATS CV + Portfolio", career],
  ] as const;
  const districts = [
    ["ledgers", BookOpen, t("القيود اليومية والدفاتر", "Journal entries and ledgers"), t("سجّل معاملة وراجع طرفي القيد.", "Post a transaction and review both sides of the entry."), route("/game/student?focus=journal-service&practice=free")],
    ["banks", Landmark, t("البنوك والتسويات", "Banking and reconciliation"), t("طابق كشف البنك مع الدفاتر.", "Match a bank statement to the books."), route("/game/bank-reconciliation")],
    ["collections", Coins, t("العملاء والتحصيل", "Customers and collections"), t("راجع سند قبض وتسوية مديونية.", "Review a receipt and a customer settlement."), route("/game/customers")],
    ["vat", Calculator, t("الضرائب (VAT)", "Tax (VAT)"), t("قيد المراجعة", "Under review"), null],
    ["inventory", Package, t("المخزون والتكاليف", "Inventory and costs"), t("راجع طبيعة المخزون وقيد التكلفة.", "Review inventory recognition and the cost entry."), route("/account-guide?account=1200")],
    ["reports", BarChart3, t("القوائم المالية", "Financial statements"), t("صنّف الأرصدة وحدّد مكان عرضها.", "Classify balances for the statements."), route(standalone ? "/financial-statements" : "/bootcamp/financial-statements?mission=classify-balances&practice=free")],
  ] as const;
  const stages = [
    [t("مبتدئ", "Beginner"), t("تدريب متاح", "Training available"), t("أساسيات المحاسبة · المدين والدائن · دليل الحسابات · القيود اليومية", "Fundamentals · Debits and credits · Account guide · Journal entries"), academy],
    [t("محاسب", "Accountant"), t("تطبيقات متاحة", "Practice available"), t("الدورة المحاسبية · العملاء والموردون · التسويات · ميزان المراجعة", "Accounting cycle · Customers and suppliers · Reconciliation · Trial balance"), route("/trial-balance")],
    [t("محاسب أول", "Senior accountant"), t("تدريبات متاحة وتوسّع مخطَّط", "Practice available, with planned expansion"), t("مراجعة وتسويات وقوائم مالية متاحة. تدريب الإقفال الدوري داخل الشركة ما زال مقفولًا، وتحليل النتائج ضمن خارطة التوسّع.", "Review, reconciliation and statement practice are available. The company close is locked and results analysis is on the expansion roadmap."), route("/game/bank-reconciliation")],
    [t("مسار المدير المالي", "CFO learning track"), t("على خارطة التطوير", "On the roadmap"), t("التحليل المالي · إدارة السيولة · قراءة المؤشرات · دعم القرارات المالية", "Financial analysis · Liquidity · Financial indicators · Decision support"), null],
  ] as const;
  const cvBenefits = [
    [FileText, t("سيرة إنجليزية بتنسيق مناسب لـ ATS", "English CV in an ATS-friendly format")],
    [FolderOpen, t("محفظة مشاريع ومشاركة بموافقتك", "Project portfolio and consent-based sharing")],
    [BarChart3, t("توثيق المهارات والإنجازات ومتابعة التقدم", "Evidence of skills, achievements and progress")],
    [Users, t("الاستعداد لمقابلات العمل", "Prepare for job interviews")],
  ] as const;
  const companyBenefits = [
    [Users, t("البحث عن المواهب المحاسبية", "Find accounting talent")],
    [FolderOpen, t("مراجعة الملفات والمشاريع", "Review profiles and projects")],
    [Search, t("تصفية المرشحين حسب المهارات", "Filter candidates by skill")],
    [ShieldCheck, t("طلبات تواصل وفق موافقة المرشح", "Request contact with candidate consent")],
  ] as const;
  const reasons = [
    [Target, t("تعلم عملي وتفاعلي", "Practical, interactive learning")],
    [BarChart3, t("مسارات مهنية متدرجة", "Structured career learning")],
    [Trophy, t("منافسات وتحديات", "Competitions and challenges")],
    [BriefcaseBusiness, t("ملف مهني احترافي", "Professional career profile")],
    [CirclePlay, t("تجربة مجانية بدون تسجيل", "Free practice without an account")],
  ] as const;

  return <div className="owner-landing" id="home" dir={ar ? "rtl" : "ltr"} lang={locale}>
    <header className="ol-header">
      <a className="ol-identity" href="#home" aria-label="Money Coder · Debit & Credit">
        <Art name="money-coder" />
        <Art name="debit-credit" />
      </a>
      <nav className="ol-desktop" aria-label={t("روابط الصفحة", "Page navigation")}>
        {nav.map(([href, label]) => <a key={href} href={href} aria-current={href === "#home" ? "location" : undefined}>{label}</a>)}
      </nav>
      <details className="ol-menu">
        <summary aria-label={t("القائمة", "Menu")}><Menu aria-hidden /></summary>
        <nav aria-label={t("روابط الموبايل", "Mobile navigation")}>
          {nav.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          <a href={route("/login")}>{t("تسجيل الدخول", "Sign in")}</a>
        </nav>
      </details>
      <a className="ol-language" href={switchLanguage} lang={ar ? "en" : "ar"} aria-label={ar ? "Switch to English" : "التحويل إلى العربية"}>{ar ? "EN" : "ع"}</a>
      <a className="ol-gold ol-start" href={start}><Gamepad2 aria-hidden />{t("ابدأ مجانًا الآن", "Start free now")}</a>
    </header>

    <main>
      <section className="ol-hero" aria-labelledby="ol-title">
        <Art name="arena" className="ol-arena" priority />
        <div className="ol-hero-copy">
          <Art name="debit-credit-hero" className="ol-hero-brand" priority />
          <h1 id="ol-title">{t("من أول قيد يومية", "From your first journal entry")}<span>{t("إلى أول قرار مالي", "to your first financial decision")}</span></h1>
          <p>{t("اتعلّم وطبّق ونافس، وابنِ ملفك المهني داخل تجربة واحدة للطلاب والخريجين والمحاسبين العاملين.", "Learn, practise, compete and build a career profile in one place, whether you study accounting or already work in it.")}</p>
          <div className="ol-hero-buttons">
            <a className="ol-gold" href={start}><Gamepad2 aria-hidden />{t("ابدأ اللعب الآن", "Start playing")}</a>
            <a className="ol-secondary" href={experience}><CirclePlay aria-hidden />{t("شاهد تجربة المنصة", "Try the platform")}</a>
          </div>
        </div>
        <div className="ol-versus" aria-label={t("عرض توضيحي لتحدي فردي", "Illustrative one-on-one challenge")}>
          <Player side="left" name={t("المحاسب المتدرّب", "Trainee accountant")} level={t("المستوى 7", "Level 7")} progress={72} />
          <div className="ol-shield">
            <Art name="shield" priority />
            <a href={competition}><Gamepad2 aria-hidden />{t("تحدّي 1 ضد 1", "1 vs 1 challenge")}</a>
            <small>{t("عرض توضيحي", "Demo match")}</small>
          </div>
          <Player side="right" name={t("المحاسبة المتقدّمة", "Advanced learner")} level={t("المستوى 8", "Level 8")} progress={78} />
        </div>
      </section>

      <nav className="ol-pillars ol-shell" aria-label={t("أقسام المنصة", "Platform shortcuts")}>
        {pillars.map(([Icon, title, detail, href]) => <a key={title} href={href}><Icon aria-hidden /><strong>{title}</strong><small>{detail}</small></a>)}
      </nav>

      <LandingNarrative locale={locale} route={route} experience={experience} />

      <section className="ol-city ol-shell" id="tracks" aria-labelledby="ol-city-title">
        <div className="ol-city-copy">
          <Gamepad2 aria-hidden /><h2 id="ol-city-title">{t("مدينة الحسابات", "Accounting City")}</h2>
          <p>{t("عالم تفاعلي لتطبيق المحاسبة عمليًا من خلال وحدات تحاكي بيئة العمل داخل الشركات.", "Practise accounting through interactive districts that simulate how companies work.")}</p>
          <a className="ol-gold" href={city}><ArrowLeft aria-hidden />{t("اكتشف المدينة الآن", "Explore the city")}</a>
        </div>
        <div className="ol-map">
          <Art name="city" />
          <ul className="ol-districts">
            {districts.map(([id, Icon, label, description, href]) => <li key={id} className={`ol-district ol-${id}`}>
              {href ? <a href={href} title={description}><Icon aria-hidden />{label}</a>
                : <span><Icon aria-hidden />{label}<small>{description}</small></span>}
            </li>)}
          </ul>
        </div>
        <ul className="ol-city-guide">
          {districts.filter(([, , , , href]) => href).map(([id, Icon, label, description, href]) =>
            <li key={id}><Icon aria-hidden /><a href={href!}>{label}</a><p>{description}</p></li>)}
          <li><BookOpen aria-hidden /><a href={city}>{t("دليل الحسابات", "Account guide")}</a><p>{t("ابحث بالاسم والكود وافهم طبيعة الحساب.", "Search by name or code and understand what an account does.")}</p></li>
          <li><FileText aria-hidden /><a href={route("/game/suppliers")}>{t("الموردون والمدفوعات", "Suppliers and payments")}</a><p>{t("راجع فاتورة مورد. جرّب السداد في واقع المحاسبة.", "Review a supplier invoice. Practise payment in Accounting Reality.")} <a href={experience}>{t("واقع المحاسبة", "Accounting Reality")}</a></p></li>
          <li><ShieldCheck aria-hidden /><a href={route("/game/month-end")}>{t("الإقفال الدوري · مقفول", "Month-end close · locked")}</a><p>{t("التسويات والتقارير متاحة كتدريب منفصل.", "Reconciliation and reporting are available as separate practice.")}</p></li>
        </ul>
      </section>

      <section className="ol-career ol-shell" id="career" aria-labelledby="ol-career-title">
        <div className="ol-career-copy">
          <h2 id="ol-career-title"><BarChart3 aria-hidden />{t("رحلتك المهنية", "Your career journey")}</h2>
          <p>{t("طوّر مهاراتك بالتدريب من الأساسيات إلى مهام القيادة المالية.", "Develop your skills through training, from the fundamentals to financial leadership tasks.")}</p>
          <small>{t("مراحل تدريبية داخل المنصة", "Training stages within the platform")}</small>
        </div>
        <ol className="ol-roadmap">{stages.map(([title, status, detail, href], index) =>
          <li key={title}><span aria-hidden>{String(index + 1).padStart(2, "0")}</span><div><small>{status}</small><h3>{title}</h3><p>{detail}</p>
            {href && <a className="ol-link" href={href}>{t("افتح التدريب المرتبط", "Open related practice")}</a>}</div></li>)}</ol>
      </section>

      <LandingValue locale={locale} route={route} experience={experience} start={start} employer={employer} cv={cv} />

      <section className="ol-showcase ol-cv ol-shell" aria-labelledby="ol-cv-title">
        <div className="ol-showcase-copy">
          <h2 id="ol-cv-title"><BriefcaseBusiness aria-hidden />{t("مش بس هتتعلم… هتبني ملفك المهني كمان", "Build a professional profile as you learn")}</h2>
          <strong className="ol-cv-subtitle" lang="en">ATS CV + Professional Portfolio</strong>
          <p>{t("حوّل تدريباتك ومشاريعك وإنجازاتك إلى ملف مهني يعكس مهاراتك العملية ويساعدك على الاستعداد لسوق العمل.", "Turn your training, projects and achievements into a professional profile that demonstrates your practical skills and helps you prepare for work.")}</p>
          <ul>{cvBenefits.map(([Icon, label]) => <li key={label}><Icon aria-hidden />{label}</li>)}</ul>
          <a className="ol-gold" href={career}><ArrowLeft aria-hidden />{t("أنشئ ملفك المهني الآن", "Create your career profile")}</a>
        </div>
        <a className="ol-device-scene" href={cv} aria-label={t("افتح أداة السيرة الذاتية", "Open the CV builder")}>
          <Art name="devices-review" />
          <div className="ol-laptop-screen" lang="en" dir="ltr">
            <div className="ol-cv-name"><b>Nour Hassan<small>Accounting trainee</small></b><small>Sample CV</small></div>
            <p><b>Professional Summary</b>Accounting graduate with practical training in a simulated company.</p>
            <p><b>Education</b>Bachelor of Commerce · Accounting</p>
            <p><b>Skills</b>Journal entries · Ledger posting · Excel</p>
            <p><b>Practical Projects</b>Reviewed invoices and reconciled a training ledger.</p>
          </div>
          <div className="ol-phone-screen" lang="en" dir="ltr">
            <div className="ol-phone-head"><b>My Profile</b><small>Sample</small></div>
            <div className="ol-phone-skill"><b>Skills progress</b><span>Journal entries</span><progress value={3} max={4} aria-label="Sample journal entries progress, 3 of 4" /><span>Excel practice</span><progress value={2} max={4} aria-label="Sample Excel practice progress, 2 of 4" /></div>
            <div className="ol-phone-evidence"><FolderOpen aria-hidden /><span>Portfolio</span><small>2 projects</small></div>
            <div className="ol-phone-evidence"><Award aria-hidden /><span>Achievements</span><small>1 badge</small></div>
            <div className="ol-phone-export"><b>My CV</b><small>PDF · DOCX · TXT</small></div>
          </div>
        </a>
        <div className="ol-portfolio-strip"><FolderOpen aria-hidden /><div><strong>{t("من التدريب إلى محفظة أعمال", "From practice to portfolio")}</strong><p>{t("مثال توضيحي: مراجعة فاتورة مورد ومطابقتها مع أمر الشراء وإذن الاستلام.", "Sample project: review a supplier invoice against the purchase order and goods receipt.")}</p></div><a className="ol-link" href={career}>{t("افتح ملفك المهني", "Open your profile")}</a></div>
      </section>

      <section className="ol-showcase ol-companies ol-shell" id="companies" aria-labelledby="ol-companies-title">
        <div className="ol-showcase-copy">
          <h2 id="ol-companies-title"><Building2 aria-hidden />{t("اكتشف المهارات قبل ما تختار المرشح", "See the skills before choosing a candidate")}</h2>
          <p>{t("راجع الأعمال والمهارات والإنجازات التي يختار المرشحون مشاركتها، لتكوين صورة أوضح عن قدراتهم العملية.", "Review the work, skills and achievements candidates choose to share for a clearer picture of what they can do.")}</p>
          <ul>{companyBenefits.map(([Icon, label]) => <li key={label}><Icon aria-hidden />{label}</li>)}</ul>
        </div>
        <div className="ol-employer-scene">
          <Art name="employers" />
          <a className="ol-gold" href={employer}><Users aria-hidden />{t("استكشف بوابة الشركات", "Explore the employer portal")}</a>
        </div>
        <div className="ol-employer-preview">
          <div><h3>{t("جرّب البحث والفلترة", "Try candidate search and filters")}</h3><p>{t("لقطة من الديمو بمرشحين خياليين. طلبات التواصل فيه محاكاة. في البوابة الفعلية، العرض والتواصل حسب إعدادات المشاركة وموافقة صاحب الملف.", "Screenshot from the demo with fictional candidates and simulated requests. In the live portal, visibility and contact follow the candidate’s sharing and consent settings.")}</p><a className="ol-link" href={route("/employers/demo")}>{t("افتح الديمو", "Open the demo")}</a></div>
          <LandingPreview name="employer" locale={locale} label={t("لقطة من الديمو · بيانات خيالية", "Demo screenshot · fictional data")} href={route("/employers/demo")} />
        </div>
      </section>

      <LandingQuestions locale={locale} route={route} experience={experience} start={start} employer={employer} cv={cv} />

      <section className="ol-closing" aria-labelledby="ol-closing-title">
        <div className="ol-reasons ol-shell">
          <h2 id="ol-closing-title">{t("لماذا Debit & Credit؟", "Why Debit & Credit?")}</h2>
          <ul>{reasons.map(([Icon, label]) => <li key={label}><Icon aria-hidden />{label}</li>)}</ul>
        </div>
        <a className="ol-gold" href={start}><Gamepad2 aria-hidden />{t("ابدأ تجربتك مجانًا الآن", "Try it free now")}</a>
        <p>{t("تعلّم، طبّق، نافس، وطوّر مسارك المهني.", "Learn, practise, compete and develop your career.")}</p>
        <a className="ol-footer-login" href={route("/login")}>{t("تسجيل الدخول", "Sign in")}</a>
      </section>
    </main>
    <footer className="ol-site-footer ol-shell">
      <div><strong>Debit &amp; Credit by Money Coder</strong><p>{t("تعلّم المحاسبة بالممارسة وطوّر مهاراتك خطوة بخطوة.", "Learn accounting by doing and build your skills step by step.")}</p></div>
      <nav aria-label={t("روابط أسفل الصفحة", "Footer links")}><a href="#purpose">{t("عن المنصة", "About")}</a><a href="#faq">{t("الأسئلة الشائعة", "FAQs")}</a><a href={route("/login")}>{t("تسجيل الدخول", "Sign in")}</a><a href={switchLanguage}>{t("English", "العربية")}</a></nav>
    </footer>
  </div>;
}

function Player({ side, name, level, progress }: { side: "left" | "right"; name: string; level: string; progress: number }) {
  return <div className={`ol-player ol-player-${side}`}>
    <Art name={side === "left" ? "player-student" : "player-accountant"} priority />
    <div><strong>{name}</strong><span>{level}</span>
      <div className="ol-player-progress" dir="ltr"><progress value={progress} max={100} aria-label={name} /><b>{progress}%</b></div>
    </div>
  </div>;
}

const imageWidths: Record<string, readonly [number, number, string]> = {
  arena: [1086, 2172, "100vw"],
  city: [1086, 2172, "(max-width: 700px) 100vw, 75vw"],
  "devices-review": [840, 1683, "(max-width: 700px) 100vw, 53vw"],
  employers: [800, 1600, "(max-width: 700px) 100vw, 45vw"],
  shield: [255, 510, "(max-width: 700px) 24vw, 15vw"],
};

function Art({ name, className, priority }: { name: string; className?: string; priority?: boolean }) {
  const path = "/landing/approved-implementation/" + name;
  const variants = imageWidths[name];
  const src = variants ? path + "-v2-" + variants[1] + ".webp" : path + ".webp";
  const srcSet = variants?.slice(0, 2).map(width => path + "-v2-" + width + ".webp " + width + "w").join(", ");
  return (
    // eslint-disable-next-line @next/next/no-img-element -- shared with the static export
    <img src={src} srcSet={srcSet} sizes={variants?.[2]} className={className} alt="" loading={priority ? "eager" : "lazy"} decoding="async" />
  );
}
