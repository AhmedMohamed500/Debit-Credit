import {
  BookOpen, Building2, ChartNoAxesCombined, ClipboardList,
  FileSpreadsheet, FolderOpen, Landmark, Trophy,
} from "lucide-react";
import type { Locale } from "@/types";
import { CareerShowcase, CompetitionShowcase, EmployerShowcase, ExcelTrainingShowcase, JourneyCity, JourneyRoleSelector, JourneySimulation } from "./landing-cinematic-v7";

const art = "/landing/v3/";
type Routes = { standalone?: boolean; locale: Locale; route: (path: string) => string; experience: string; start: string; employer: string; career: string; cv: string };

export function Photo({ name, className }: { name: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the standalone output uses the same HTML
    <img className={className} src={art + name + "-720.webp"} srcSet={art + name + "-720.webp 720w, " + art + name + "-1440.webp 1440w"} sizes="(max-width: 560px) 94vw, (max-width: 900px) 48vw, 760px" width="720" height="480" alt="" loading="lazy" decoding="async" />
  );
}

export function LandingShowcases({ locale, route, experience, start, employer, career, cv, standalone = false }: Routes) {
  const ar = locale === "ar";
  const t = (a: string, e: string) => ar ? a : e;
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
    <EmployerShowcase locale={locale} employer={employer} />
  </>;
}

export const roadmapIcons = [BookOpen, ClipboardList, ChartNoAxesCombined, Landmark];
