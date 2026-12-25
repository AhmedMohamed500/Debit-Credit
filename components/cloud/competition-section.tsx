"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BarChart3, Gamepad2, Medal, ShieldCheck, Trophy } from "lucide-react";
import { useState } from "react";
import "@/app/company-v12.css";
import { PlatformNav } from "@/components/platform/platform-nav";
import { useCloudIdentity } from "./session-boundary";
import { CloudCompetition } from "./competition";
import { CompetitionPractice, type PracticeScore } from "./guest-competition";
import type { Locale } from "@/types";

const views = [
  ["overview", "Overview", "نظرة عامة", Trophy],
  ["practice", "Individual practice", "التدريب الفردي", Gamepad2],
  ["official", "Official competition", "المنافسة الرسمية", ShieldCheck],
  ["leaderboard", "Leaderboard", "لوحة المتصدرين", Medal],
  ["results", "My results", "نتائجي", BarChart3],
] as const;
export type CompetitionView = (typeof views)[number][0];

export function CompetitionSection({ locale, official }: { locale: Locale; official: boolean }) {
  const search = useSearchParams();
  const identity = useCloudIdentity();
  const view = views.find(([id]) => id === search.get("view"))?.[0] ?? "overview";
  const [result, setResult] = useState<PracticeScore>();
  const [openedPractice, setOpenedPractice] = useState(view === "practice");
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const path = `/${locale}/competition`;
  const signIn = `/${locale}/login?next=${encodeURIComponent(`${path}?view=${view}`)}`;
  return <>
    <PlatformNav locale={locale} />
    <main className="cloud-page open-access ag-competition v12-competition">
      <header className="ag-section-banner ag-competition-banner">
        <h1><Trophy aria-hidden />{say("Accounting Competition", "ساحة المنافسات المحاسبية")}</h1>
        <p>{say("Solve accounting cases, review your decisions and compete with an account.", "حل حالات محاسبية وراجع قراراتك، وشارك في المنافسة الرسمية بحسابك.")}</p>
      </header>
      <nav className="ag-competition-tabs" aria-label={say("Competition views", "أقسام المنافسات")}>
        {views.map(([id, en, arabic, Icon]) => <Link key={id}
          href={id === "overview" ? path : `${path}?view=${id}`} scroll={false}
          onClick={id === "practice" ? () => setOpenedPractice(true) : undefined}
          aria-current={view === id ? "page" : undefined}>
          <Icon aria-hidden />{say(en, arabic)}
        </Link>)}
      </nav>
      {view === "overview" && <section className="v12-arena-lobby">
        <div className="v12-arena-intro"><h2>{say("Company vs company","شركة ضد شركة")}</h2><p>{say("Review source documents and compete on accurate accounting decisions.","راجع المستندات ونافس على دقة القرارات المحاسبية.")}</p></div>
        <div className="v12-arena-options">
          <article><Gamepad2 aria-hidden/><h3>{say("Practice on your own","تدرب وحدك")}</h3><p>{say("Repeat cases, learn from the feedback and improve your work.","كرر الحالات وافهم الخطأ وحسّن شغلك.")}</p><Link className="ag-gold" href={`${path}?view=practice`} onClick={()=>setOpenedPractice(true)} scroll={false}>{say("Start practice","ابدأ التدريب")}</Link></article>
          <article><ShieldCheck aria-hidden/><h3>{say("Official match","مواجهة رسمية")}</h3><p>{say("One real opponent. Scores are released when the match is complete.","منافس حقيقي واحد. النتائج تظهر بعد انتهاء المباراة.")}</p><Link className="ag-gold" href={`${path}?view=official`} scroll={false}>{say("Enter the arena","ادخل الساحة")}</Link></article>
          <article><Medal aria-hidden/><h3>{say("Weekly league","الدوري الأسبوعي")}</h3><p>{say("Real recorded official results, not demo rankings.","نتائج رسمية مسجلة، بدون ترتيب وهمي.")}</p><Link className="ag-gold" href={`${path}?view=leaderboard`} scroll={false}>{say("View standings","عرض الترتيب")}</Link></article>
        </div>
        <Link className="v12-lobby-link" href={`/${locale}/account#learning-competition`}>{say("Excel ranking and privacy settings","ترتيب Excel وإعدادات الخصوصية")}</Link>
      </section>}
      {(openedPractice || view === "practice") && <div hidden={view !== "practice"}>
        <CompetitionPractice locale={locale} onResult={setResult} />
      </div>}
      {!official && (view === "official" || view === "leaderboard") && <section className="ag-competition-pane">
        <h2><Medal aria-hidden />{view === "official" ? say("Official competition", "المنافسة الرسمية") : say("Official standings", "الترتيب الرسمي")}</h2>
        <p>{say("Sign in to access official matches and weekly league standings.", "سجّل الدخول لفتح المباريات الرسمية وترتيب الدوري الأسبوعي.")}</p>
        <Link className="ag-gold" href={signIn}>{say("Sign in for official competition", "سجّل الدخول للمنافسة الرسمية")}</Link>
      </section>}
      {view === "results" && <section className="ag-competition-pane">
        <h2>{say("Latest practice result in this session", "آخر نتيجة تدريب في الجلسة")}</h2>
        {result ? <>
          <p>{say("Practice score", "نتيجة التدريب")} <strong><bdi>{result.score}/100</bdi></strong></p>
          <div className="ag-result-metrics">
            {([
              ["accuracy", say("Journal accuracy", "دقة القيد")],
              ["judgment", say("Accounting judgment", "القرار المحاسبي")],
            ] as const).map(([key, label]) => <label key={key}>{label} <bdi>{result.dimensions[key]}%</bdi>
              <meter min={0} max={100} value={result.dimensions[key]} />
            </label>)}
          </div>
        </> : <p>{say("Complete a practice case to see your score and feedback here.", "كمّل حالة تدريب لعرض النتيجة والملاحظات هنا.")}</p>}
        <Link href={`${path}?view=practice`} onClick={() => setOpenedPractice(true)} scroll={false}>{say("Open practice", "افتح التدريب")}</Link>
      </section>}
      {official && identity && <CloudCompetition key={identity.user.id} locale={locale} view={view} />}
    </main>
  </>;
}
