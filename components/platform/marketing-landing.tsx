import {
  ArrowLeft, CirclePlay, Gamepad2, Menu,
} from "lucide-react";
import type { Locale } from "@/types";
import { LandingQuestions } from "./landing-value";
import { LandingShowcases } from "./landing-v3";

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
  const city = route("/account-guide");
  const switchLanguage = standalone ? `/landing/${ar ? "en" : "ar"}/` : ar ? "/en" : "/ar";

  const nav = [
    ["#home", t("الرئيسية", "Home")],
    ["#features", t("مميزات المنصة", "Features")],
    ["#tracks", t("مدينة الحسابات", "Accounting City")],
    ["#career", t("مسارك المهني", "Your career")],
    ["#companies", t("للشركات", "For employers")],
  ];
  return <div className="owner-landing" id="home" dir={ar ? "rtl" : "ltr"} lang={locale}>
    <header className="ol-header">
      <a className="ol-identity" href="#home" aria-label="Debit & Credit by Money Coder">
        <Art name="debit-credit-hero" priority />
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
          <h1 id="ol-title">{t("عالم جديد لتعلّم المحاسبة", "A new world of accounting")}<span>{t("اتعلّم. العب. نافس. احترف.", "Learn. Play. Compete. Master.")}</span></h1>
          <p>{t("منصة تجمع التدريب المحاسبي العملي واللعب والمنافسة، من أول خطوة لحد تطوير مسارك المهني.", "Learn through practical accounting simulations, games and challenges, from your first step to career growth.")}</p>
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
        <LandingShowcases locale={locale} standalone={standalone} route={route} experience={experience} start={start} employer={employer} career={career} cv={cv} />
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
      <div className="v3-shell">
        <div className="v3-footer-inner">
          <div className="v3-footer-brand">
            <a href="#home" aria-label="Debit &amp; Credit by Money Coder"><Art name="debit-credit" /></a>
            <p>{t("تعلّم المحاسبة بالممارسة وطوّر مهاراتك خطوة بخطوة.", "Learn accounting by doing and build your skills step by step.")}</p>
          </div>
          <nav className="v3-footer-nav" aria-label={t("روابط أسفل الصفحة", "Footer links")}>
            <div>
              <h2>{t("التعلّم والتدريب", "Learning and practice")}</h2>
              <ul>
                <li><a href="#purpose">{t("عن المنصة", "About the platform")}</a></li>
                <li><a href={route("/journey")}>{t("مسارات التعلّم", "Learning paths")}</a></li>
                <li><a href={city}>{t("مدينة الحسابات", "Accounting City")}</a></li>
                <li><a href={route("/bootcamp/excel-foundations")}>{t("معمل Excel", "Excel Lab")}</a></li>
              </ul>
            </div>
            <div>
              <h2>{t("المنافسة والمسار المهني", "Competition and careers")}</h2>
              <ul>
                <li><a href={route("/challenges")}>{t("التحديات", "Challenges")}</a></li>
                <li><a href="#career-center">{t("المركز المهني", "Career Center")}</a></li>
                <li><a href={employer}>{t("للشركات", "For employers")}</a></li>
                <li><a href={route("/account#learning-competition")}>{t("خصوصية منافسة التعلّم", "Learning competition privacy")}</a></li>
              </ul>
            </div>
            <div>
              <h2>{t("المساعدة والحساب", "Help and account")}</h2>
              <ul>
                <li><a href="#faq">{t("الأسئلة الشائعة", "FAQs")}</a></li>
                <li><a href="https://github.com/AhmedMohamed500/Debit-Credit/issues">{t("الإبلاغ عن مشكلة", "Report an issue")}</a></li>
                <li><a href={route("/login")}>{t("تسجيل الدخول", "Sign in")}</a></li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="v3-footer-bottom">
          <span>Debit &amp; Credit by Money Coder</span>
          <div>
            <a href={switchLanguage} lang={ar ? "en" : "ar"}>{t("English", "العربية")}</a>
            <a href="#home">{t("العودة لأعلى", "Back to top")}<span aria-hidden="true">↑</span></a>
          </div>
        </div>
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
