"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BarChart3, BriefcaseBusiness, Building2, CheckCircle2, Crown, FileText, Lock, Map, ShieldCheck, Sparkles, Target, Trophy } from "lucide-react";
import { useGame } from "@/lib/campaign/store";
import { projectShiftPerformance } from "@/lib/cases/performance";
import { firstShiftSkillEvidence, calculatePassport, calculateRoleReadiness } from "@/lib/career/evidence";
import { roleCatalog, skillCatalog } from "@/lib/career/catalog";
import { BrowserCareerProfileRepository, createDefaultProfile } from "@/lib/career/repository";
import type { RoleId } from "@/lib/career/model";
import { recommendMission, roleSkillGroups, professionalRank } from "@/lib/platform";
import { careerOpportunities, companyTiers } from "@/lib/career-league/catalog";
import { careerGap, careerReputation } from "@/lib/career-league/engine";
import { BrowserCareerLeagueRepository } from "@/lib/career-league/repository";
import type { CareerLeagueState } from "@/lib/career-league/model";
import type { Locale } from "@/types";
import { PlatformNav } from "./platform-nav";

const leagueRepo = new BrowserCareerLeagueRepository();
export function CareerHub({ locale }: { locale: Locale }) {
  const ar = locale === "ar",
    say = (en: string, a: string) => (ar ? a : en),
    Arrow = ar ? ArrowLeft : ArrowRight,
    { state } = useGame(),
    [roleId, setRoleId] = useState<RoleId>("junior-accountant"),
    [league, setLeague] = useState<CareerLeagueState>(() => leagueRepo.get());
  useEffect(() => {
    setRoleId((new BrowserCareerProfileRepository().get() ?? createDefaultProfile(state.name)).targetRoleId);
    setLeague(leagueRepo.get());
  }, [state.name]);
  const evidence = firstShiftSkillEvidence(state, "local-player"),
    passport = calculatePassport(evidence),
    rank = professionalRank(passport),
    readiness = calculateRoleReadiness(roleId, passport),
    groups = roleSkillGroups(roleId, passport),
    recommendation = recommendMission(roleId, passport),
    target = careerOpportunities.find((item) => item.id === league.targetOpportunityId),
    gap = target ? careerGap(target.id, passport) : null,
    reputation = careerReputation(projectShiftPerformance(state)),
    status = readiness.score === null ? say("Getting Started", "في البداية") : readiness.score >= 75 ? say("Strong Evidence", "أدلة قوية") : readiness.score >= 55 ? say("Nearly Ready", "قريب من الجاهزية") : say("Developing", "قيد التطوير");
  const persona = league.persona === "student" ? say("Accounting Student", "طالب محاسبة") : league.persona === "graduate" ? say("Fresh Graduate", "خريج محاسبة") : league.persona === "working-accountant" ? say("Working Accountant", "محاسب يعمل حاليًا") : say("Choose your starting point", "حدد نقطة بدايتك");
  return (
    <main className="platform-page career-hub-page">
      <PlatformNav locale={locale} />
      <header className="career-hub-hero league-identity">
        <div>
          <span>
            <Trophy />
            {say("DEBIT & CREDIT · CAREER LEAGUE", "DEBIT & CREDIT · دوري المسار المهني")}
          </span>
          <h1>{say("Start small. Prove your skills. Move up.", "ابدأ من مستواك الحقيقي... واثبت إنك جاهز للشركة الأكبر.")}</h1>
          <p>{say("Do real accounting work, build evidence, and unlock the next role and company.", "نفّذ شغلًا محاسبيًا حقيقيًا وابنِ أدلة وافتح الدور والشركة التالية.")}</p>
        </div>
        <aside>
          <Link href={`/${locale}/career-profile`}>
            {say("Career Profile", "ملفي المهني")}<Arrow />
          </Link>
          <small>{say("CURRENT POSITION", "وضعك الحالي")}</small>
          <strong>{rank}</strong>
          <b>{persona}</b>
          <Link href={`/${locale}/onboarding`}>
            {say("Update career entry", "حدّث نقطة البداية")}
            <Arrow />
          </Link>
        </aside>
      </header>
      <section className="career-command-grid">
        <Link href={`/${locale}/career-league/placement`}>{say("Placement assessment", "تحديد المستوى")}<Arrow /></Link>
        <Link href={`/${locale}/career-league/corporate-bridge?practice=free`}>{say("Corporate Bridge", "التدريب المؤسسي")}<Arrow /></Link>
        <Link href={`/${locale}/career-league/jobs`}>
          <BriefcaseBusiness />
          <span>
            <small>{say("CAREER GOAL", "الهدف المهني")}</small>
            <b>{target ? target.title[locale] : say("Choose a target job", "اختر وظيفة مستهدفة")}</b>
            <em>{target && gap ? `${gap.total - gap.met} ${say("skills to build", "مهارات تحتاج تطوير")}` : say("Open simulation market", "افتح سوق المحاكاة")}</em>
          </span>
          <Arrow />
        </Link>
        <Link href={`/${locale}/career-league/companies`}>
          <Building2 />
          <span>
            <small>{say("CURRENT COMPANY", "الشركة الحالية")}</small>
            <b>{companyTiers[0].name[locale]}</b>
            <em>{say("Next: Structured Medium Company", "التالي: شركة متوسطة منظمة")}</em>
          </span>
          <Arrow />
        </Link>
        <Link href={`/${locale}/career-league/promotion`}>
          <Crown />
          <span>
            <small>{say("NEXT PROMOTION", "الترقية التالية")}</small>
            <b>{say("Promotion Assessment #1", "تقييم الترقية #1")}</b>
            <em>{say("Evidence and mission requirements", "متطلبات أدلة ومهمات")}</em>
          </span>
          <Arrow />
        </Link>
      </section>
      <section className="career-hub-grid">
        <article className="role-coverage">
          <header>
            <Target />
            <div>
              <small>{say("ROLE READINESS", "جاهزية الدور")}</small>
              <h2>{roleCatalog[roleId].label[locale]}</h2>
            </div>
            <strong>{readiness.score === null ? "—" : `${readiness.score}%`}</strong>
          </header>
          <div className="coverage-meter">
            <i>
              <b style={{ width: `${readiness.coverage}%` }} />
            </i>
            <span>
              {readiness.coverage}% {say("relevant skill coverage", "تغطية المهارات المطلوبة")} · {status}
            </span>
          </div>
          <div className="skill-groups">
            <section>
              <h3>
                <CheckCircle2 />
                {say("Demonstrated", "مثبتة")}
              </h3>
              {groups.demonstrated.length ? groups.demonstrated.map((item) => <span key={item.skillId}>{skillCatalog[item.skillId].label[locale]}</span>) : <small>{say("No strong claims yet", "لا توجد ادعاءات قوية بعد")}</small>}
            </section>
            <section>
              <h3>
                <Sparkles />
                {say("Practiced", "قيد التدريب")}
              </h3>
              {groups.practiced.length ? groups.practiced.map((item) => <span key={item.skillId}>{skillCatalog[item.skillId].label[locale]}</span>) : <small>{say("Complete a case to begin", "أكمل حالة للبدء")}</small>}
            </section>
            <section>
              <h3>
                <Lock />
                {say("Next to build", "المهارات التالية")}
              </h3>
              {groups.missing.slice(0, 5).map((item) => (
                <span key={item.skillId}>{skillCatalog[item.skillId].label[locale]}</span>
              ))}
            </section>
          </div>
        </article>
        <aside>
          <section className="career-next">
            <Map />
            <span>{say("NEXT CAREER MISSION", "مهمة المسار التالية")}</span>
            <h2>{ar ? recommendation.ar : recommendation.en}</h2>
            <p>{recommendation.skillId ? say(`Build ${skillCatalog[recommendation.skillId].label.en} for your target role.`, `ابنِ ${skillCatalog[recommendation.skillId].label.ar} للدور المستهدف.`) : say("Continue building diverse evidence.", "استمر في بناء أدلة متنوعة.")}</p>
            {recommendation.route ? (
              <Link href={`/${locale}${recommendation.route}`}>
                {say("Open mission", "افتح المهمة")}
                <Arrow />
              </Link>
            ) : (
              <b>
                <Lock />
                {say("Locked until prior progression", "مقفولة حتى إكمال التقدم السابق")}
              </b>
            )}
          </section>
          <section className="cv-live">
            <FileText />
            <span>{say("LIVE CV", "السيرة التلقائية")}</span>
            <h2>{say("Evidence-driven and role-targeted", "مبنية على الأدلة وموجهة للدور")}</h2>
            <p>{say("Real experience stays separate from Mizan Trading career simulation evidence.", "خبرتك الحقيقية تظل منفصلة عن أدلة محاكاة Mizan Trading.")}</p>
            <Link href={`/${locale}/career-profile/cv`}>
              {say("Open CV preview", "افتح معاينة CV")}
              <Arrow />
            </Link>
          </section>
        </aside>
      </section>
      <section className="career-reputation">
        <header>
          <ShieldCheck />
          <span>
            <small>{say("GAME MECHANIC · NOT PROFESSIONAL VERIFICATION", "ميكانيك لعبة · ليست توثيقًا مهنيًا")}</small>
            <h2>{say("Career Reputation", "السمعة المهنية داخل اللعبة")}</h2>
          </span>
        </header>
        <div>
          <span>
            <b>{reputation.managerTrust}</b>
            {say("Manager Trust", "ثقة المدير")}
          </span>
          <span>
            <b>{reputation.booksHealth}</b>
            {say("Books Health", "سلامة الدفاتر")}
          </span>
          <span>
            <b>{reputation.auditRisk}</b>
            {say("Audit Risk", "مخاطر المراجعة")}
          </span>
          <span>
            <b>{reputation.independence}</b>
            {say("Independence", "الاستقلالية")}
          </span>
          <span>
            <b>{reputation.reliability}</b>
            {say("Reliability", "الاعتمادية")}
          </span>
        </div>
      </section>
      <section className="career-shortcuts">
        <Link href={`/${locale}/career-league/gap`}>
          <BarChart3 />
          {say("Career Gap Report", "تقرير فجوة المسار")}
        </Link>
        <Link href={`/${locale}/career-profile/skills`}>
          <ShieldCheck />
          {say("Skill Passport", "جواز المهارات")}
        </Link>
      </section>
      <section className="career-pipeline">
        <ShieldCheck />
        <div>
          <b>GAMEPLAY → EVIDENCE → SKILL PASSPORT → ROLE → PROFILE → CV → EMPLOYER DISCOVERY</b>
          <small>{say(`${evidence.length} evidence records · local only · never Verified`, `${evidence.length} سجل دليل · محلي فقط · غير موثق`)}</small>
        </div>
        <Link href={`/${locale}/career-profile/skills`}>
          {say("Inspect evidence", "راجع الأدلة")}
          <Arrow />
        </Link>
      </section>
    </main>
  );
}
