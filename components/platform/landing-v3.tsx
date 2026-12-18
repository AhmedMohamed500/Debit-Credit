import {
  ArrowLeft, ArrowRight, BookOpen, Building2, ChartNoAxesCombined, ClipboardList,
  FileSpreadsheet, FolderOpen, Landmark, Layers3, ShieldCheck, Trophy,
} from "lucide-react";
import type { Locale } from "@/types";
import { CareerShowcase, CompetitionShowcase, ExcelTrainingShowcase } from "./landing-reference-three";
import { JourneyCity, JourneyRoleSelector, JourneySimulation } from "./landing-journey-v5";

const art = "/landing/v3/";
const captures = "/landing/approved-implementation/";
type Routes = { standalone?: boolean; locale: Locale; route: (path: string) => string; experience: string; start: string; employer: string; career: string; cv: string };

export function Photo({ name, className }: { name: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the standalone output uses the same HTML
    <img className={className} src={art + name + "-720.webp"} srcSet={art + name + "-720.webp 720w, " + art + name + "-1440.webp 1440w"} sizes="(max-width: 560px) 94vw, (max-width: 900px) 48vw, 760px" width="720" height="480" alt="" loading="lazy" decoding="async" />
  );
}

function ProductScreen({ name, locale, caption }: { name: string; locale: Locale; caption: string }) {
  const source = captures + "ui-" + name + "-" + locale;
  const small = 760;
  const large = 1520;
  return <figure className="v3-device v3-monitor">
    <div className="v3-device-frame">
      {/* eslint-disable-next-line @next/next/no-img-element -- show the complete captured product area */}
      <img src={source + "-" + small + ".webp"} srcSet={source + "-" + small + ".webp " + small + "w, " + source + "-" + large + ".webp " + large + "w"} sizes="(max-width: 760px) 94vw, 730px" alt="" loading="lazy" decoding="async" />
    </div>
    <figcaption>{caption}</figcaption>
  </figure>;
}

export function LandingShowcases({ locale, route, experience, start, employer, career, cv, standalone = false }: Routes) {
  const ar = locale === "ar";
  const t = (a: string, e: string) => ar ? a : e;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const index = [
    [BookOpen, route("/academy"), t("الأكاديمية", "Academy")],
    [ClipboardList, "#practice-preview", t("المحاكاة", "Simulation")],
    [Trophy, "#arena-preview", t("المنافسات", "Arena")],
    [FileSpreadsheet, "#tools-lab", t("معمل الأدوات", "Tools Lab")],
    [FolderOpen, "#career-center", t("المركز المهني", "Career Center")],
    [Building2, "#companies", t("بوابة الشركات", "Employer Portal")],
  ] as const;
  return <>
    <JourneyRoleSelector locale={locale} start={start} personas={[
      { id: "student", href: route("/onboarding?persona=student") },
      { id: "graduate", href: route("/onboarding?persona=graduate") },
      { id: "working-accountant", href: route("/onboarding?persona=working-accountant") },
      { id: "experienced-accountant", href: route("/onboarding?persona=experienced-accountant") },
    ]} />
    <JourneySimulation locale={locale} experience={experience} />
    <JourneyCity locale={locale} directory={route("/account-guide")}
      journal={route("/game/student?focus=journal-service&practice=free")}
      customers={route("/game/customers")}
      districts={[
        { id: "bank", href: route("/game/bank-reconciliation") },
        { id: "inventory", href: route("/account-guide?account=1200") },
        { id: "suppliers", href: route("/game/suppliers") },
        { id: "reports", href: route(standalone ? "/financial-statements" : "/bootcamp/financial-statements?mission=classify-balances&practice=free") },
      ]} />
    <nav className="v3-index" aria-label={t("أقسام المنتج", "Explore the product")}><div className="v3-shell">
      {index.map(([Icon, href, label]) => <a href={href} key={href}><Icon aria-hidden />{label}</a>)}
    </div></nav>
    <ExcelTrainingShowcase locale={locale} href={route("/bootcamp/excel-foundations")} />
    <CompetitionShowcase locale={locale} practice={route("/competition?view=practice")} leaderboard={route("/competition?view=leaderboard")} challenges={route("/challenges")} />
    <span id="career" className="j5-career-anchor" />
    <CareerShowcase locale={locale} career={career} cv={cv} employer={employer} />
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


export const roadmapIcons = [BookOpen, ClipboardList, ChartNoAxesCombined, Landmark];
