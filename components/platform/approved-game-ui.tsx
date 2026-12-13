import Link from "next/link";
import { BookOpen, Building2, FileSpreadsheet, Gamepad2, GraduationCap, Layers3, Map, Play, SearchCheck, Trophy } from "lucide-react";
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

export function GameDashboard({ locale, guest, journey, pending }: {
  locale: Locale;
  guest: boolean;
  journey: ReturnType<typeof studentJourney>;
  pending: boolean;
}) {
  const ar = locale === "ar";
  const { next, currentLevel, authoritativeMissionProgress: core, localPracticeProgress: local } = journey;
  const metrics = [
    [Gamepad2, bootcampMissionIds.length + stepIds.length + statementMissionIds.length, "مهمة تدريبية", "Core missions"],
    [Layers3, accountingLevelCount, "مستويات تعليمية", "Training levels"],
    [Building2, accountLearningGuide.length, "حسابًا في الدليل", "Reference accounts"],
    [Trophy, lifecycles.length, "دورات حسابية", "Account lifecycles"],
  ] as const;
  return <section className="ag-dashboard ag-width">
    <div className="ag-dashboard-frame">
    <div className="ag-dashboard-content">
    <header className="ag-dashboard-hero">
      <div>
        <h1>{ar ? "مرحبًا بك في رحلتك المحاسبية" : "Welcome to your accounting journey"}</h1>
        <p>{ar ? "تعلّم المحاسبة من خلال تجربة عملية داخل شركة افتراضية." : "Learn accounting through hands-on work in a simulated company."}</p>
        {pending ? <Link className="ag-gold" href={`/${locale}/journey`}>{ar ? "افتح رحلتي" : "Open my journey"}</Link> :
          next && <>
            <p className="ag-dashboard-current" data-current-mission={currentLevel?.nextMissionId}>
              {currentLevel && <strong>{currentLevel.number}. {currentLevel.title[locale]}</strong>}
              <span>{nextMissionTitle(journey)?.[locale]}</span>
              <small><bdi>{core.earned}/{core.total}</bdi> {ar ? "مهام أساسية" : "core missions"} · <bdi>{local.earned}/{local.total}</bdi> {ar ? "محطات أول وردية" : "First Shift stations"}</small>
            </p>
            <Link className="ag-gold" href={journeyActivity(next.route, guest)}>
              <Play aria-hidden />{next.kind === "setup" ? (ar ? "أكمل بياناتك" : "Complete your details")
                : next.kind === "outcome-review" ? (ar ? "راجع نتائجك" : "Review outcomes")
                : currentLevel?.nextMissionId === "business-world" ? (ar ? "ابدأ أول مهمة محاسبية" : "Start Your First Accounting Mission")
                : (ar ? "تابع المهمة التالية" : "Continue next mission")}
            </Link>
          </>}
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

function nextMissionTitle(journey: ReturnType<typeof studentJourney>) {
  const { next } = journey;
  const missionId = next?.kind === "learning" ? journey.currentLevel?.nextMissionId : null;
  return !missionId ? next?.title : bootcampMissions.find((item) => item.id === missionId)?.title
    ?? statementMissions[missionId as StatementMissionId]?.title
    ?? transactions.find((item) => `journal-${item.id}` === missionId)?.title
    ?? next?.title;
}

function journeyActivity(route: string, guest = false) {
  return guest && route.includes("?") ? `${route}&practice=free` : route;
}

export function JourneyProgress({ journey, locale, guest }: {
  journey: ReturnType<typeof studentJourney>; locale: Locale; guest?: boolean;
}) {
  const ar = locale === "ar";
  const { authoritativeMissionProgress: core, localPracticeProgress: local, next } = journey;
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
      <p>{nextMissionTitle(journey)?.[locale]}</p>
      <Link className="ag-gold" href={journeyActivity(next.route, guest)}>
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
    <div className="ag-city-canvas">
    <ol aria-label={ar ? "مباني المستويات الثمانية" : "Eight accounting level destinations"}>
      {journey.learningStages.map((level) => <li key={level.id} data-current={level.status === "current"}>
        <Link href={level.implemented ? journeyActivity(level.route, true) : "#ag-level-status"}
          aria-current={level.status === "current" ? "step" : undefined}>
          <b>{level.number}</b><span>{level.title[locale]}</span><small><bdi>{level.detail}</bdi></small>
        </Link>
      </li>)}
    </ol>
    </div>
    {journey.learningStages.some((level) => !level.implemented) &&
      <p id="ag-level-status">{ar ? "المستويات قيد التطوير لا تُحتسب ضمن إتمام التدريب." : "Levels in development do not count toward training completion."}</p>}
  </div>;
}
