import Link from "next/link";
import { BookOpen, Check, Clock3, FileText, Folder, Layers3, Map as MapIcon, Play, Target, TrendingUp } from "lucide-react";
import { GamingRail, gamingShortcuts, journeyIcons } from "./final-gaming-shell";
import { accountLearningGuide } from "@/data/account-learning-guide";
import { lifecycles } from "@/lib/accounting/lifecycle-cases";
import { bootcampMissionIds, bootcampMissions } from "@/lib/bootcamp/catalog";
import { stepIds, transactions } from "@/lib/student/unit";
import { statementMissionIds, statementMissions, type StatementMissionId } from "@/lib/student/financial-statements";
import { accountingLevelCount, type studentJourney } from "@/lib/student/journey";
import type { Locale } from "@/types";
import type { PlayerSnapshot } from "@/types/game";

const missionTitles = new Map<string, Record<Locale, string>>([
  ...bootcampMissions.map((item) => [item.id, item.title] as const),
  ...statementMissionIds.map((id) => [id, statementMissions[id].title] as const),
  ...transactions.map((item) => [`journal-${item.id}`, item.title] as const),
]);

export function GameDashboard({ locale, guest, journey, pending, activities }: {
  locale: Locale;
  guest: boolean;
  journey: ReturnType<typeof studentJourney>;
  pending: boolean;
  activities: PlayerSnapshot["activities"];
}) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const { next, currentLevel, authoritativeMissionProgress: core, localPracticeProgress: local, learningStages } = journey;
  const percent = Math.round(core.earned / core.total * 100);
  const action = pending ? say("Open my journey", "افتح رحلتي")
    : next?.kind === "setup" ? say("Complete your details", "أكمل بياناتك")
    : next?.kind === "outcome-review" ? say("Review outcomes", "راجع نتائجك")
    : currentLevel?.nextMissionId === "business-world" ? say("Start Your First Accounting Mission", "ابدأ أول مهمة محاسبية")
    : say("Continue your current mission", "تابع مهمتك الحالية");
  const href = pending || !next ? `/${locale}/journey` : journeyActivity(next.route, guest);
  const title = nextMissionTitle(journey)?.[locale];
  const metrics = [
    [TrendingUp, accountingLevelCount, "مستويات محاسبية", "Accounting levels"],
    [Target, bootcampMissionIds.length + stepIds.length + statementMissionIds.length, "مهمة أساسية", "Core missions"],
    [Layers3, accountLearningGuide.length, "حسابًا في الدليل", "Reference accounts"],
    [Folder, lifecycles.length, "محاكاة لدورة الحساب", "Account lifecycles"],
  ] as const;
  const accepted = learningStages.flatMap((level) => level.completedMissionIds.map((id) => ({ id, name: missionTitles.get(id)?.[locale] ?? level.title[locale] })));
  const dated = Object.values(activities).filter((item) => item.completions > 0 && accepted.some(({ id }) => item.key.endsWith(`:${id}`) || item.key.endsWith(`/${id}`)))
    .sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)));
  const recent = dated.flatMap((item) => accepted.filter(({ id }) => item.key.endsWith(`:${id}`) || item.key.endsWith(`/${id}`)));
  const completed = [...new Map([...recent, ...accepted.slice().reverse()].map((item) => [item.id, item])).values()].slice(0, 3);
  return <section className="fg-dashboard" data-gaming-dashboard>
    <GamingRail locale={locale} section="home" />
    <header className="fg-dashboard-hero">
      <span className="fg-company-mark"><b>{say("Mizan Trading & Services", "ميزان للتجارة والخدمات")}</b><small lang="en">{ar && "Mizan Trading & Services"}</small></span>
      <div className="fg-welcome">
        <h1>{say("Welcome to the world of", "مرحبًا بك في")} <strong>{say("practical accounting", "عالم المحاسبة العملي")}</strong></h1>
        <p>{say("Learn accounting by working through real tasks in a simulated company.", "تعلّم المحاسبة من خلال العمل داخل شركة افتراضية وخوض مهام حقيقية.")}</p>
        <Link className="fg-gold" href={href}><Play aria-hidden />{action}</Link>
        <Link className="fg-journey-link" href={`/${locale}/journey`}><MapIcon aria-hidden />{say("Explore my journey", "استكشف رحلتي")}</Link>
      </div>
    </header>
    <dl className="fg-stats fg-panel">
      {metrics.map(([Icon, value, arabic, english]) => <div key={english}>
        <Icon aria-hidden /><dd>{value}</dd><dt>{ar ? arabic : english}</dt>
      </div>)}
    </dl>
    <section className="fg-journey-map" aria-label={say("Accounting journey map", "خريطة الرحلة المحاسبية")}>
      <h2><MapIcon aria-hidden />{say("My accounting journey", "رحلتي المحاسبية")}</h2>
      <ol aria-label={say("Eight accounting level destinations", "مباني المستويات الثمانية")}>
        {learningStages.map((level, index) => {
          const Icon = journeyIcons[index];
          return <li key={level.id} data-state={level.status}>
            <Link href={level.implemented ? journeyActivity(level.route, guest) : `/${locale}/journey`}
              title={level.statusReason[locale]} aria-current={level.status === "current" ? "step" : undefined}>
              <Icon aria-hidden /><b>{level.done ? <Check aria-label={say("Completed", "مكتمل")} /> : level.number}</b>
              <span>{level.number === 8 ? say("First Shift", "أول يوم عمل") : level.title[locale]}</span>
              {!level.implemented && <small>{level.detail}</small>}
            </Link>
          </li>;
        })}
      </ol>
    </section>
    <nav className="fg-shortcuts" aria-label={say("Training destinations", "وجهات التدريب")}>
      {gamingShortcuts.map(([route, Icon, arabic, english, detailAr, detailEn, color]) => <Link key={route} href={`/${locale}${route}`} data-tone={color}>
        <Icon aria-hidden /><span><b>{ar ? arabic : english}</b><small>{ar ? detailAr : detailEn}</small></span>
      </Link>)}
    </nav>
    <aside className="fg-dashboard-info">
      <section className="fg-panel">
        <h2><TrendingUp aria-hidden />{say("Journey progress", "تقدمي في الرحلة")}</h2>
        <div className="fg-dashboard-progress">
          <div className="fg-dial" style={{ "--fg-progress": `${pending ? 0 : percent}%` } as React.CSSProperties}><b>{pending ? "…" : `${percent}%`}</b></div>
          <div><small>{say("Current level", "المستوى الحالي")}</small><strong>{pending ? "…" : currentLevel ? `${currentLevel.number}. ${currentLevel.title[locale]}` : "—"}</strong>
            {!pending && <small><bdi>{core.earned}/{core.total}</bdi> {say("core missions", "مهام أساسية")} · {core.total - core.earned} {say("remaining", "متبقية")}</small>}
          </div>
        </div>
        <ol className="fg-level-dots" aria-label={say("Level status", "حالة المستويات")}>
          {learningStages.map((level) => <li key={level.id} data-state={pending ? undefined : level.status} title={level.title[locale]}>{!pending && level.done ? <Check aria-label={say("Completed", "مكتمل")} /> : level.number}</li>)}
        </ol>
      </section>
      <section className="fg-panel">
        <h2><Target aria-hidden />{say("Your current mission", "مهمتك الحالية")}</h2>
        <div className="fg-mission" data-current-mission={currentLevel?.nextMissionId}>
          <FileText aria-hidden /><div><strong>{pending ? "…" : title}</strong>
          {!pending && next?.kind === "learning" && currentLevel && <small>
            {say("Level", "المستوى")} {currentLevel.number} · {say("Mission", "المهمة")} {currentLevel.earned + 1}/{currentLevel.total}
            {currentLevel.authority === "local-practice" && ` · ${local.earned}/${local.total}`}
          </small>}</div>
        </div>
        <Link className="fg-gold" href={href}><Play aria-hidden />{next?.kind === "learning" && !pending ? say("Open mission", "افتح المهمة") : action}</Link>
      </section>
      <section className="fg-panel">
        <h2><Clock3 aria-hidden />{dated.length ? say("Recent activity", "آخر نشاط") : say("Learning activity", "نشاطك التعليمي")}</h2>
        {completed.length > 0 && !pending ? <ul>{completed.map(({ id, name }) => <li key={id}><Check aria-hidden /><span>{say("Completed", "اكتمل")} · {name}</span></li>)}</ul> :
          <p>{pending ? say("Loading saved activity…", "جارٍ تحميل النشاط المحفوظ…") : say("Completed missions will appear here after you finish your first activity.", "هتظهر مهامك المكتملة هنا بعد ما تخلص أول نشاط.")}</p>}
      </section>
    </aside>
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
    <header><MapIcon aria-hidden /><h1>{ar ? "رحلتي المحاسبية" : "My accounting journey"}</h1><span lang="en">Season 01: The Beginning</span></header>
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
