import {
  ArrowLeft, BarChart3, BookOpen, Calculator,
  CirclePlay, Coins, FileText, Gamepad2,
  Landmark, Menu, Package, ShieldCheck,
} from "lucide-react";
import type { Locale } from "@/types";
import { LandingQuestions } from "./landing-value";
import { LandingShowcases, roadmapIcons } from "./landing-v3";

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
  const city = route("/account-guide");
  const switchLanguage = standalone ? `/landing/${ar ? "en" : "ar"}/` : ar ? "/en" : "/ar";

  const nav = [
    ["#home", t("الرئيسية", "Home")],
    ["#features", t("مميزات المنصة", "Features")],
    ["#tracks", t("مدينة الحسابات", "Accounting City")],
    ["#career", t("مسارك المهني", "Your career")],
    ["#companies", t("للشركات", "For employers")],
  ];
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

      <div className="landing-v3">
        <LandingShowcases locale={locale} route={route} experience={experience} start={start} employer={employer} career={career} cv={cv}>
          <section className="ol-city v3-shell" id="tracks" aria-labelledby="ol-city-title">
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

          <section className="ol-career v3-shell" id="career" aria-labelledby="ol-career-title">
            <div className="ol-career-copy">
              <h2 id="ol-career-title"><BarChart3 aria-hidden />{t("رحلتك المهنية", "Your career journey")}</h2>
              <p>{t("طوّر مهاراتك بالتدريب من الأساسيات إلى مهام القيادة المالية.", "Develop your skills through training, from the fundamentals to financial leadership tasks.")}</p>
              <small>{t("مراحل تدريبية داخل المنصة", "Training stages within the platform")}</small>
            </div>
            <ol className="ol-roadmap">{stages.map(([title, status, detail, href], index) => {
              const Icon = roadmapIcons[index];
              return <li key={title}><span aria-hidden><Icon /><b>{String(index + 1).padStart(2, "0")}</b></span><div><small>{status}</small><h3>{title}</h3><p>{detail}</p>
                {href && <a className="v3-link" href={href}>{t("افتح التدريب المرتبط", "Open related practice")}</a>}</div></li>;
            })}</ol>
          </section>
        </LandingShowcases>
        <div className="v3-band v3-paper v3-faq-band">
          <LandingQuestions locale={locale} route={route} experience={experience} start={start} employer={employer} cv={cv} />
        </div>
        <section className="v3-final" aria-labelledby="v3-final-title">
          <div className="v3-shell"><h2 id="v3-final-title">{t("ابدأ رحلتك المحاسبية مجانًا الآن", "Start your accounting journey for free")}</h2>
            <p>{t("جرّب أول نشاط عملي، واكتشف الخطوة اللي تناسب مستواك.", "Try your first practical activity and find the next step for your level.")}</p>
            <a className="ol-gold" href={start}>{t("ابدأ التدريب المجاني", "Start free practice")}<ArrowLeft aria-hidden /></a>
          </div>
        </section>
      </div>
    </main>
    <footer className="landing-v3 v3-footer">
      <div className="v3-shell v3-footer-inner">
        <div><strong>Debit &amp; Credit by Money Coder</strong><p>{t("تعلّم المحاسبة بالممارسة وطوّر مهاراتك خطوة بخطوة.", "Learn accounting by doing and build your skills step by step.")}</p></div>
        <nav aria-label={t("روابط أسفل الصفحة", "Footer links")}>
          <div><a href="#purpose">{t("عن المنصة", "About")}</a><a href={route("/journey")}>{t("مسارات التعلم", "Learning paths")}</a><a href={city}>{t("مدينة الحسابات", "Accounting City")}</a><a href={route("/challenges")}>{t("التحديات", "Challenges")}</a></div>
          <div><a href={route("/bootcamp/excel-foundations")}>Excel Lab</a><a href="#career-center">{t("المركز المهني", "Career Center")}</a><a href={employer}>{t("الشركات", "Companies")}</a></div>
          <div><a href={route("/account#learning-competition")}>{t("خصوصية منافسة التعلم", "Learning competition privacy")}</a><a href="#faq">{t("الأسئلة الشائعة", "FAQs")}</a><a href="https://github.com/AhmedMohamed500/Debit-Credit/issues">{t("الإبلاغ عن مشكلة", "Report an issue")}</a><a href={route("/login")}>{t("تسجيل الدخول", "Sign in")}</a><a href={switchLanguage}>{t("English", "العربية")}</a></div>
        </nav>
      </div>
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
