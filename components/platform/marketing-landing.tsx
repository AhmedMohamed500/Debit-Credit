import {
  ArrowLeft, Award, BarChart3, BookOpen, BriefcaseBusiness, ChartNoAxesColumnIncreasing, Check, ChevronRight,
  CirclePlay, FileText, Gamepad2, GraduationCap, Home, Laptop, Layers3, Menu, Trophy, Users, X,
} from "lucide-react";
import type { Locale } from "@/types";

const art = "/landing/owner-approved/";
const official = "https://debit-credit-nine.vercel.app";
const firstMission = "/bootcamp?mission=business-world&practice=free";
const demo = "/bootcamp/accounting-reality/";

export function MarketingLanding({ locale, standalone = false }: { locale: Locale; standalone?: boolean }) {
  const ar = locale === "ar";
  const say = (arabic: string, english: string) => ar ? arabic : english;
  const route = (path: string) => `${standalone ? official : ""}/${locale}${path}`;
  const start = standalone ? `/${locale}${demo}` : route(firstMission);
  const learningPath = standalone ? "#tracks" : route("/journey");
  const employer = route(standalone ? "/employers" : "/employers/demo");
  const switchLanguage = standalone ? `/landing/${ar ? "en" : "ar"}/` : ar ? "/en" : "/ar";
  const links = [
    ["#home", say("الرئيسية", "Home")], ["#about", say("عن المنصة", "About")],
    ["#how", say("كيف تعمل؟", "How it works")], ["#features", say("المميزات", "Features")],
    ["#tracks", say("المسارات", "Topics")], [route("/competition"), say("الترتيب والمنافسة", "Competition")],
    [employer, say("للشركات", "For employers")],
  ];
  const highlights = [
    [Gamepad2, say("تعلم تفاعلي", "Interactive learning"), route("/academy")],
    [Layers3, say("تطبيق عملي", "Practical work"), start],
    [BarChart3, say("تطوير مستمر", "Steady progress"), learningPath],
    [Trophy, say("منافسات وترتيب", "Competition"), route("/competition")],
    [BriefcaseBusiness, say("بناء ملف مهني", "Career profile"), route("/career-profile")],
  ] as const;
  const topics = [
    ["foundations", say("المحاسبة الأساسية", "Accounting basics"), route(firstMission)],
    ["journal", say("القيود والتسجيل", "Journal entries"), route("/game/student?focus=journal-service&practice=free")],
    ["inventory", say("المخزون والتكاليف", "Inventory and costs"), route("/account-guide?account=1200")],
    ["assets", say("الأصول الثابتة", "Fixed assets"), route("/account-guide?account=1300")],
    ["vat", say("الضرائب (VAT)", "Tax (VAT)"), null],
    ["statements", say("القوائم المالية", "Financial statements"), route(standalone ? "/financial-statements" : "/bootcamp/financial-statements?mission=classify-balances&practice=free")],
    ["reports", say("التحليل والتقارير", "Analysis and reporting"), route("/game/student?focus=classification-error&practice=free")],
  ] as const;
  const audience = [
    ["learner", say("للطلاب", "Students"), say("ابنِ أساسك المحاسبي من خلال التمرين والتطبيق.", "Build accounting fundamentals through practice."), start],
    ["graduate", say("حديثي التخرج", "Recent graduates"), say("اربط اللي درسته بشغل يومي داخل شركة افتراضية.", "Connect your studies with daily accounting work."), route("/game/first-shift")],
    ["professional", say("للمحاسبين العاملين", "Working accountants"), say("راجع المعالجات المحاسبية وجرّب حالات عملية.", "Review accounting treatments and practise business cases."), route("/account-guide")],
    ["employer", say("للشركات وأصحاب العمل", "Companies and employers"), say("اطّلع على المهارات والأعمال اللي يختار أصحابها مشاركتها.", "Explore skills and work that learners choose to share."), employer],
  ] as const;
  const features = [
    [Laptop, say("تعلم تفاعلي ممتع", "Interactive learning"), say("تمارين داخل شركة افتراضية", "Exercises in a simulated company"), route("/academy")],
    [Layers3, say("مسارات تعلم متدرجة", "Structured learning"), say("من الأساسيات إلى القوائم", "From fundamentals to statements"), learningPath],
    [BookOpen, say("تطبيق عملي واقعي", "Practical accounting"), say("اشتغل على عمليات ومستندات", "Work with events and documents"), start],
    [Trophy, say("منافسات وترتيب", "Competition and ranking"), say("تدرّب واطّلع على المنافسة الفردية", "Practise and explore individual competition"), route("/competition")],
    [BarChart3, say("متابعة التقدم", "Track your progress"), say("راجع مستواك والمهام التالية", "See your progress and next tasks"), standalone ? route("/game") : learningPath],
    [FileText, say("سيرة ذاتية احترافية", "Professional CV"), say("سيرة إنجليزية من بياناتك وتدريبك", "An English CV based on your profile and training"), route("/career-profile/cv")],
    [BriefcaseBusiness, say("ملف مهني متكامل", "Career portfolio"), say("اعرض أعمالك التدريبية المؤهلة", "Showcase eligible training work"), route("/career-profile")],
    [Award, say("مهارات وإنجازات", "Skills and achievements"), say("راجع أدلة تعلمك وتطبيقك", "See evidence of learning and practice"), route("/career-profile/skills")],
    [Users, say("بوابة للشركات", "Employer portal"), say("استكشف تجربة بوابة أصحاب العمل", "Explore the employer experience"), employer],
  ] as const;
  const obstacles = ar ? ["طرق تقليدية ومملة", "حفظ دون فهم", "صعوبة ربط المفاهيم بالواقع", "بطء في تطوير المهارات", "قلة الاستعداد العملي لسوق العمل"]
    : ["Traditional, repetitive lessons", "Memorising without understanding", "Difficulty applying concepts", "Slow skills development", "Limited preparation for practical work"];
  const benefits = ar ? ["تعلم تفاعلي بأسلوب اللعب", "تطبيق عملي على سيناريوهات تحاكي الواقع", "منافسة بين الطلاب والمحاسبين", "تطوير مهاراتك خطوة بخطوة", "بناء ملف مهني من إنجازاتك التدريبية"]
    : ["Learn interactively through play", "Work through realistic scenarios", "Competition for students and accountants", "Develop your skills step by step", "Build a portfolio from training achievements"];
  return <div className="owner-landing" id="home" dir={ar ? "rtl" : "ltr"} lang={locale}>
    <header className="ol-header">
      <a href="#home" className="ol-brand" aria-label="Debit & Credit by Money Coder"><ChartNoAxesColumnIncreasing aria-hidden /><span>Debit <em>&amp;</em> Credit<small>by Money Coder</small></span></a>
      <nav aria-label={say("روابط الصفحة", "Page navigation")} className="ol-desktop">{links.map(([href, label]) =>
        <a key={href} href={href} aria-current={href === "#home" ? "location" : undefined}>{href === "#home" && <Home aria-hidden />}{label}</a>)}</nav>
      <details className="ol-menu"><summary aria-label={say("القائمة", "Menu")}><Menu aria-hidden /></summary>
        <nav aria-label={say("روابط الموبايل", "Mobile navigation")}>{links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          <a href={route("/login")}>{say("تسجيل الدخول", "Sign in")}</a></nav>
      </details>
      <a className="ol-login" href={route("/login")}>{say("دخول", "Sign in")}</a>
      <a href={switchLanguage} className="ol-language" lang={ar ? "en" : "ar"} aria-label={ar ? "Switch to English" : "التحويل إلى العربية"}>{ar ? "EN" : "ع"}</a>
      <a className="ol-gold ol-start" href={start}><Gamepad2 aria-hidden />{say("ابدأ الآن مجانًا", "Start free now")}</a>
    </header>

    <main>
      <section className="ol-hero" aria-labelledby="ol-title">
        <nav className="ol-highlights" aria-label={say("اختصارات التدريب", "Training shortcuts")}>{highlights.map(([Icon, title, href], index) =>
          <a href={href} key={title}><Icon aria-hidden /><span>{title}{index === 4 && <small lang="en">CV + Portfolio</small>}</span></a>)}</nav>
        <div className="ol-stage">
          <div className="ol-hero-copy"><Gamepad2 aria-hidden /><h1 id="ol-title">{say("منصة التعلم المحاسبي الاحترافي", "The professional accounting learning platform")}</h1>
            <strong>{say("تعلم .. طبق .. تنافس .. طور نفسك .. وأنجز أسرع", "Learn · Practise · Compete · Develop your skills")}</strong>
            <p>{say("للطلاب والمحاسبين المحترفين وكل من يعمل في المجال", "For students, professional accountants and everyone in the field")}</p>
          </div>
          <figure className="ol-player ol-student"><Art name="student" w={273} h={204} priority /><figcaption><GraduationCap aria-hidden />{say("الطلاب", "Students")}</figcaption></figure>
          <Art className="ol-trophy" name="trophy" w={243} h={121} priority />
          <figure className="ol-player ol-accountant"><Art name="accountant" w={236} h={204} priority /><figcaption><BriefcaseBusiness aria-hidden />{say("المحاسبون", "Accountants")}</figcaption></figure>
          <a className="ol-match" href={route("/competition")}><Users aria-hidden />{say("منافسة بين الطلاب والمحاسبين", "Competition for students and accountants")}</a>
        </div>
        <aside className="ol-rank">
          <a href={route("/competition")}><h2><Trophy aria-hidden />{say("ترتيب المتنافسين", "Competition rankings")}</h2>
            <p>{say("نموذج توضيحي للمنافسة", "Illustrative leaderboard")}</p>
            <ol>{["first", "second", "third", "fourth", "fifth"].map((name, i) => <li key={name}><Art name={name} w={44} h={44} /><span>{say("مشارك تجريبي", "Sample participant")} {i + 1}</span><bdi>—</bdi></li>)}</ol>
          </a>
        </aside>
      </section>

      <section className="ol-topics" id="tracks" aria-label={say("موضوعات المحاسبة", "Accounting topics")}>
        {topics.map(([name, title, href]) => {
          const content = <><span>{title}{!href && <small>{say("قيد المراجعة", "Under review")}</small>}</span><Art name={name} w={134} h={76} /></>;
          return href ? <a key={name} href={href}>{content}</a> : <div key={name}>{content}</div>;
        })}
      </section>

      <section className="ol-comparison" id="about" aria-label={say("عن المنصة", "About the platform")}>
        <article className="ol-compare-card ol-old">
          <h2>{say("لماذا تحتاج منصة مختلفة؟", "Why learn differently?")}</h2>
          <Art name="traditional" w={243} h={120} /><ul>{obstacles.map((item) => <li key={item}><X aria-hidden />{item}</li>)}</ul>
        </article>
        <div className="ol-chevrons" aria-hidden><ChevronRight /><ChevronRight /><ChevronRight /></div>
        <article className="ol-compare-card ol-new" id="how">
          <h2>Debit <em>&amp;</em> Credit <Gamepad2 aria-hidden /></h2>
          <Art name="practical" w={185} h={137} /><ul>{benefits.map((item) => <li key={item}><Check aria-hidden />{item}</li>)}</ul>
        </article>
      </section>

      <section className="ol-audience" aria-labelledby="ol-audience-title">
        <h2 className="ol-section-title" id="ol-audience-title"><Users aria-hidden />{say("لمن تناسب المنصة؟", "Who is it for?")}</h2>
        <div>{audience.map(([name, title, text, href]) => <a href={href} key={name}><Art name={name} w={112} h={126} /><span><b>{title}</b><small>{text}</small></span></a>)}</div>
      </section>

      <section className="ol-features" id="features" aria-labelledby="ol-features-title">
        <h2 className="ol-section-title" id="ol-features-title"><BriefcaseBusiness aria-hidden />{say("أهم مميزات المنصة", "Platform features")}</h2>
        <a href={route("/career-profile/cv")} className="ol-devices" aria-label={say("اعرض مثال السيرة الذاتية", "Explore the CV builder")}><Art name="devices" w={513} h={345} /><small>{say("عرض توضيحي", "Illustrative preview")}</small></a>
        <div className="ol-feature-grid">{features.map(([Icon, title, text, href]) =>
          <a href={href} key={title}><Icon aria-hidden /><span><b>{title}</b><small>{text}</small></span></a>)}</div>
      </section>

      <section className="ol-closing" aria-label={say("ابدأ رحلتك", "Start your journey")}>
        <span><CirclePlay aria-hidden />{say("تجربة تدريب مجانية", "Free practice")}</span>
        <a href={start} className="ol-gold"><Gamepad2 aria-hidden />{say("ابدأ رحلتك الآن مجانًا", "Start your journey for free")}<ArrowLeft aria-hidden /></a>
        <span><BarChart3 aria-hidden />{say("حوّل تعلمك إلى تطبيق عملي", "Put your learning into practice")}</span>
      </section>
    </main>
  </div>;
}

function Art({ name, w, h, className, priority }: { name: string; w: number; h: number; className?: string; priority?: boolean }) {
  // These are tightly cropped decorative illustrations from the owner's composite.
  return (
    // eslint-disable-next-line @next/next/no-img-element -- shared HTML also runs in the static public export
    <img src={art + name + ".webp"} className={className} alt="" width={w} height={h} loading={priority ? "eager" : "lazy"} decoding="async" />
  );
}
