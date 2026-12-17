import {
  ArrowLeft, Award, BarChart3, BookOpen, BriefcaseBusiness, Building2, Calculator,
  ChevronLeft, CirclePlay, Coins, Crown, FileText, FolderOpen, Gamepad2,
  Landmark, Layers3, Menu, Package, Route, Search, ShieldCheck, Star, Target, Trophy, Users,
} from "lucide-react";
import type { Locale } from "@/types";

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
  const shift = route("/game/first-shift");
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
    ["ledgers", BookOpen, t("القيود اليومية والدفاتر", "Journal entries and ledgers"), route("/game/student?focus=journal-service&practice=free")],
    ["banks", Landmark, t("الخزينة والبنوك والتسويات", "Cash, banking and reconciliation"), route("/game/bank-reconciliation")],
    ["collections", Coins, t("التحصيل والإيرادات", "Collections and revenue"), route("/game/customers")],
    ["vat", Calculator, t("الضرائب (VAT)", "Tax (VAT)"), null],
    ["inventory", Package, t("التكاليف والمخزون", "Costs and inventory"), route("/account-guide?account=1200")],
    ["reports", BarChart3, t("التقارير المالية", "Financial reporting"), route(standalone ? "/financial-statements" : "/bootcamp/financial-statements?mission=classify-balances&practice=free")],
  ] as const;
  const stages = [
    [1, Calculator, t("مبتدئ", "Beginner"), "Beginner"],
    [2, Calculator, t("محاسب", "Accountant"), "Accountant"],
    [3, BarChart3, t("محاسب أول", "Senior"), "Senior Accountant"],
    [4, Crown, t("المدير المالي", "CFO"), "CFO"],
  ] as const;
  const features = [
    ["icon-path", t("مسارات تعلم متكاملة", "Structured learning"), t("من الأساسيات إلى الموضوعات المتقدمة", "From fundamentals to advanced topics"), journey],
    ["icon-interactive", t("مهام محاسبية يومية", "Daily accounting missions"), t("تحديات مستوحاة من مواقف العمل", "Challenges drawn from everyday accounting"), route("/missions/daily")],
    ["icon-employers", t("محاكاة بيئة الشركات", "Company simulation"), t("تعامل مع مستندات وعمليات افتراضية", "Work with simulated documents and transactions"), shift],
    ["icon-portfolio", t("مشاريع عملية ومحفظة أعمال", "Projects and portfolio"), t("اعرض أعمال التدريب المؤهلة", "Showcase eligible training work"), career],
    ["icon-progress", t("أدوات المحاسب الاحترافية", "Professional tools"), t("تطبيق محاسبي في معمل Excel", "Accounting practice in Excel Lab"), route("/bootcamp/excel-foundations")],
    ["icon-employers", t("بوابة الشركات والتوظيف", "Employer portal"), t("استكشف الملفات التي يشاركها أصحابها", "Explore profiles shared by their owners"), employer],
    ["icon-practice", t("مدينة الحسابات التفاعلية", "Interactive Accounting City"), t("افهم الحسابات وتدرّب على استخدامها", "Understand accounts and practise using them"), city],
    ["icon-skills", t("الإنجازات والمكافآت", "Achievements and rewards"), t("راجع الإنجازات المدعومة بأدلة", "Review achievements backed by evidence"), evidence],
    ["icon-competition", t("مسابقات وترتيب المتنافسين", "Competition and rankings"), t("تحديات وتقييم لأدائك", "Challenges and performance feedback"), competition],
    ["icon-progress", t("متابعة الأداء والمهارات", "Performance and skills"), t("اعرف تقدمك والخطوة التالية", "See your progress and next step"), journey],
    ["icon-cv", t("تطوير السيرة الذاتية", "Develop your CV"), t("سيرة ذاتية إنجليزية قابلة للتحرير", "Build an editable English CV"), cv],
    ["icon-interactive", t("التعلم المستمر", "Ongoing learning"), t("للطلاب والخريجين والمحاسبين العاملين", "For students, graduates and working accountants"), academy],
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
          <Art name="debit-credit" className="ol-hero-brand" priority />
          <h1 id="ol-title">{t("تعلّم المحاسبة عمليًا", "Learn accounting by doing")}<span>{t("من خلال اللعب والتحدي", "Play and challenge yourself")}</span></h1>
          <p>{t("منصة تفاعلية تجمع بين التعلم والتطبيق والمنافسة، لبناء محاسب جاهز لسوق العمل.", "Learn, practise and compete on an interactive platform to prepare for accounting work.")}</p>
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

      <section className="ol-city ol-shell" id="tracks" aria-labelledby="ol-city-title">
        <div className="ol-city-copy">
          <Gamepad2 aria-hidden /><h2 id="ol-city-title">{t("مدينة الحسابات", "Accounting City")}</h2>
          <p>{t("عالم تفاعلي لتطبيق المحاسبة عمليًا من خلال وحدات تحاكي بيئة العمل داخل الشركات.", "Practise accounting through interactive districts that simulate how companies work.")}</p>
          <a className="ol-gold" href={city}><ArrowLeft aria-hidden />{t("اكتشف المدينة الآن", "Explore the city")}</a>
        </div>
        <div className="ol-map">
          <Art name="city" />
          <ul className="ol-districts">
            {districts.map(([id, Icon, label, href]) => <li key={id} className={`ol-district ol-${id}`}>
              {href ? <a href={href}><Icon aria-hidden />{label}</a>
                : <span><Icon aria-hidden />{label}<small>{t("قيد المراجعة", "Under review")}</small></span>}
            </li>)}
          </ul>
        </div>
      </section>

      <section className="ol-career ol-shell" id="career" aria-labelledby="ol-career-title">
        <div className="ol-career-copy">
          <h2 id="ol-career-title"><BarChart3 aria-hidden />{t("رحلتك المهنية", "Your career journey")}</h2>
          <p>{t("طوّر مهاراتك بالتدريب من الأساسيات إلى مهام القيادة المالية.", "Develop your skills through training, from the fundamentals to financial leadership tasks.")}</p>
          <small>{t("مراحل تدريبية داخل المنصة", "Training stages within the platform")}</small>
        </div>
        <ol className="ol-stages">
          {stages.map(([number, Icon, name, english]) => <li key={name}>
            <span className="ol-stars" aria-hidden>{Array.from({ length: Math.min(number, 3) }, (_, i) => <Star key={i} />)}</span>
            <strong>{name}{ar && <small lang="en">{english}</small>}</strong>
            <span className="ol-stage-base"><Icon aria-hidden /></span>
            {number < 4 && <ChevronLeft className="ol-stage-next" aria-hidden />}
          </li>)}
        </ol>
      </section>

      <section className="ol-features ol-shell" id="features" aria-labelledby="ol-features-title">
        <h2 id="ol-features-title">{t("مميزات المنصة", "Platform features")}</h2>
        <div className="ol-feature-grid">{features.map(([icon, title, detail, href]) =>
          <a href={href} key={title}><Art name={icon} collection="owner-approved" /><span><strong>{title}</strong><small>{detail}</small></span></a>)}</div>
        <p className="ol-audiences">{t("للطلاب وحديثي التخرج والمحاسبين العاملين والراغبين في تطوير مهاراتهم، وللشركات وأصحاب العمل.", "For students, graduates, practising accountants, learners developing their skills, and employers.")}</p>
      </section>

      <section className="ol-showcase ol-cv ol-shell" aria-labelledby="ol-cv-title">
        <div className="ol-showcase-copy">
          <h2 id="ol-cv-title"><BriefcaseBusiness aria-hidden />{t("ابنِ ملفك المهني واستعد لسوق العمل", "Build your career profile and prepare for work")}</h2>
          <strong className="ol-cv-subtitle" lang="en">ATS CV + Professional Portfolio</strong>
          <p>{t("حوّل تعلمك وتطبيقاتك العملية وإنجازاتك داخل المنصة إلى ملف مهني يوضح مهاراتك.", "Turn your learning, practical projects and achievements into a professional profile that shows your skills.")}</p>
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
      </section>

      <section className="ol-showcase ol-companies ol-shell" id="companies" aria-labelledby="ol-companies-title">
        <div className="ol-showcase-copy">
          <h2 id="ol-companies-title"><Building2 aria-hidden />{t("بوابة الشركات وأصحاب العمل", "Companies and employers portal")}</h2>
          <p>{t("اكتشف المواهب المحاسبية وراجع مهارات المرشحين وأعمالهم التدريبية التي اختاروا مشاركتها.", "Find accounting talent and review the skills and training projects candidates choose to share.")}</p>
          <ul>{companyBenefits.map(([Icon, label]) => <li key={label}><Icon aria-hidden />{label}</li>)}</ul>
        </div>
        <div className="ol-employer-scene">
          <Art name="employers" />
          <a className="ol-gold" href={employer}><Users aria-hidden />{t("دخول بوابة الشركات", "Open employer portal")}</a>
        </div>
      </section>

      <footer className="ol-closing" aria-labelledby="ol-closing-title">
        <div className="ol-reasons ol-shell">
          <h2 id="ol-closing-title">{t("لماذا Debit & Credit؟", "Why Debit & Credit?")}</h2>
          <ul>{reasons.map(([Icon, label]) => <li key={label}><Icon aria-hidden />{label}</li>)}</ul>
        </div>
        <a className="ol-gold" href={start}><Gamepad2 aria-hidden />{t("ابدأ تجربتك مجانًا الآن", "Try it free now")}</a>
        <p>{t("تعلّم، طبّق، نافس، وطوّر مسارك المهني.", "Learn, practise, compete and develop your career.")}</p>
        <a className="ol-footer-login" href={route("/login")}>{t("تسجيل الدخول", "Sign in")}</a>
      </footer>
    </main>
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

function Art({ name, className, priority, collection = "approved-implementation" }: { name: string; className?: string; priority?: boolean; collection?: "approved-implementation" | "owner-approved" }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- used by the shared standalone HTML export
    <img src={`/landing/${collection}/${name}.webp`} className={className} alt="" loading={priority ? "eager" : "lazy"} decoding="async" />
  );
}
