import Link from "next/link";
import { BookOpen, Building2, CircleUserRound, FileSpreadsheet, Gamepad2, GraduationCap, Home, Layers3, Map, Play, Scale, SearchCheck, Trophy } from "lucide-react";
import { accountLearningGuide } from "@/data/account-learning-guide";
import { lifecycles } from "@/lib/accounting/lifecycle-cases";
import { bootcampMissionIds, bootcampMissions } from "@/lib/bootcamp/catalog";
import { stepIds, transactions } from "@/lib/student/unit";
import { statementMissionIds, statementMissions, type StatementMissionId } from "@/lib/student/financial-statements";
import { accountingLevelCount, type studentJourney } from "@/lib/student/journey";
import type { Locale } from "@/types";

const destinations = [
  ["/academy", GraduationCap, "الأكاديمية", "Academy"],
  ["/account-guide", Building2, "مدينة الحسابات", "Account City"],
  ["/bootcamp/excel-foundations", FileSpreadsheet, "معمل Excel", "Excel Lab"],
  ["/detective", SearchCheck, "التحقيق المحاسبي", "Accounting Detective"],
  ["/game/first-shift", Gamepad2, "أول وردية", "First Shift"],
] as const;

export function GameDashboard({ locale, guest }: { locale: Locale; guest: boolean }) {
  const ar = locale === "ar";
  const metrics = [
    [Gamepad2, bootcampMissionIds.length + stepIds.length + statementMissionIds.length, "مهمة تدريبية", "Core missions"],
    [Layers3, accountingLevelCount, "مستويات تعليمية", "Training levels"],
    [Building2, accountLearningGuide.length, "حسابًا في الدليل", "Reference accounts"],
    [Trophy, lifecycles.length, "دورات حسابية", "Account lifecycles"],
  ] as const;
  const rail = [
    ["/game", Home, "الرئيسية", "Dashboard"],
    ["/journey", Map, "رحلتي", "My journey"],
    ["/game/student", BookOpen, "المهام", "Missions"],
    ...destinations.slice(0, 2),
    ["/academy#decision-lab", Scale, "معمل القرار", "Decision Lab"],
    destinations[2],
    ["/competition", Trophy, "المنافسة", "Competition"],
    ["/career-profile", CircleUserRound, "الملف المهني", "Career profile"],
  ] as const;
  return <section className="ag-dashboard ag-width">
    <div className="ag-dashboard-frame">
    <nav className="ag-dashboard-rail" aria-label={ar ? "قائمة التدريب" : "Training menu"}>
      {rail.map(([route, Icon, arabic, english]) => <Link key={route} href={`/${locale}${route}`}
        aria-current={route === "/game" ? "page" : undefined}><Icon aria-hidden />{ar ? arabic : english}</Link>)}
    </nav>
    <div className="ag-dashboard-content">
    <header className="ag-dashboard-hero">
      <div>
        <h1>{ar ? "مرحبًا بك في رحلتك المحاسبية" : "Welcome to your accounting journey"}</h1>
        <p>{ar ? "تعلّم المحاسبة من خلال تجربة عملية داخل شركة افتراضية." : "Learn accounting through hands-on work in a simulated company."}</p>
        <Link className="ag-gold" href={`/${locale}/journey`}><Play aria-hidden />{guest ? (ar ? "ابدأ رحلتك الآن" : "Start your journey") : (ar ? "تابع رحلتك الآن" : "Continue your journey")}</Link>
      </div>
    </header>
    <dl className="ag-dashboard-stats">
      {metrics.map(([Icon, value, arabic, english]) => <div key={english}>
        <Icon aria-hidden /><dt>{ar ? arabic : english}</dt><dd>{value}</dd>
      </div>)}
    </dl>
    <nav aria-label={ar ? "وجهات التدريب" : "Training destinations"} className="ag-dashboard-links">
      {destinations.map(([route, Icon, arabic, english]) =>
        <Link key={route} href={`/${locale}${route}`}><Icon aria-hidden />{ar ? arabic : english}</Link>)}
    </nav>
    </div>
    </div>
  </section>;
}

export function JourneyProgress({ journey, locale, guest }: {
  journey: ReturnType<typeof studentJourney>; locale: Locale; guest?: boolean;
}) {
  const ar = locale === "ar";
  const { authoritativeMissionProgress: core, localPracticeProgress: local, next } = journey;
  const missionId = next?.kind === "learning" ? journey.currentLevel?.nextMissionId : null;
  const missionTitle = !missionId ? next?.title : bootcampMissions.find((item) => item.id === missionId)?.title
    ?? statementMissions[missionId as StatementMissionId]?.title
    ?? transactions.find((item) => `journal-${item.id}` === missionId)?.title
    ?? next?.title;
  const percent = Math.round(core.earned / core.total * 100);
  return <aside className="ag-map-hud">
    <section>
      <h2>{ar ? "تقدمك في المهام" : "Mission progress"}</h2>
      <div className="ag-progress-dial" style={{ "--ag-progress": `${percent}%` } as React.CSSProperties}><b>{percent}%</b></div>
      <p><bdi>{core.earned}/{core.total}</bdi> {ar ? "مهمة أساسية" : "core missions"}</p>
      <small><bdi>{local.earned}/{local.total}</bdi> {ar ? "محطات أول وردية محلية" : "local First Shift stations"}</small>
    </section>
    {next && <section>
      <h2><BookOpen aria-hidden /> {ar ? "مهمتك التالية" : "Your next mission"}</h2>
      <p>{missionTitle?.[locale]}</p>
      <Link className="ag-gold" href={guest && next.route.includes("?") ? `${next.route}&practice=free` : next.route}>
        {next.kind === "setup" ? (ar ? "أكمل بياناتك" : "Complete your details")
          : next.kind === "outcome-review" ? (ar ? "راجع نتائجك" : "Review outcomes")
          : (ar ? "متابعة المهمة" : "Continue mission")}
      </Link>
    </section>}
    {guest && <small>{ar ? "التقدم محفوظ على هذا المتصفح." : "Progress is saved in this browser."}</small>}
  </aside>;
}

export function GuestCityMap({ journey, locale }: { journey: ReturnType<typeof studentJourney>; locale: Locale }) {
  const ar = locale === "ar";
  return <div className="ag-city-map">
    <header><Map aria-hidden /><h1>{ar ? "رحلتي المحاسبية" : "My accounting journey"}</h1><span lang="en">Season 01: The Beginning</span></header>
    <JourneyProgress journey={journey} locale={locale} guest />
    <ol aria-label={ar ? "مباني المستويات الثمانية" : "Eight accounting level destinations"}>
      {journey.learningStages.map((level) => <li key={level.id} data-current={level.status === "current"}>
        <Link href={level.implemented ? (level.route.includes("?") ? `${level.route}&practice=free` : level.route) : "#ag-level-status"}
          aria-current={level.status === "current" ? "step" : undefined}>
          <b>{level.number}</b><span>{level.title[locale]}</span><small><bdi>{level.detail}</bdi></small>
        </Link>
      </li>)}
    </ol>
    {journey.learningStages.some((level) => !level.implemented) &&
      <p id="ag-level-status">{ar ? "المستويات قيد التطوير لا تُحتسب ضمن إتمام التدريب." : "Levels in development do not count toward training completion."}</p>}
  </div>;
}
