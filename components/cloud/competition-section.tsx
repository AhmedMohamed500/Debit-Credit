"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BarChart3, Gamepad2, Medal, ShieldCheck, Trophy } from "lucide-react";
import { useState } from "react";
import { PlatformNav } from "@/components/platform/platform-nav";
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
  const view = views.find(([id]) => id === search.get("view"))?.[0] ?? "overview";
  const [result, setResult] = useState<PracticeScore>();
  const [openedPractice, setOpenedPractice] = useState(view === "practice");
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const path = `/${locale}/competition`;
  const signIn = `/${locale}/login?next=${encodeURIComponent(`${path}?view=${view}`)}`;
  return <>
    <PlatformNav locale={locale} />
    <main className="cloud-page open-access ag-competition">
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
      {view === "overview" && <section className="ag-competition-pane">
        <h2>{say("Choose how to compete", "اختار طريقة المشاركة")}</h2>
        <p>{say("Practise as often as you like. Official matches have separate rules and recorded results.", "تدرّب براحتك. المباريات الرسمية لها قواعدها ونتائجها المسجّلة.")}</p>
        <div className="ag-competition-actions">
          <Link className="ag-gold" href={`${path}?view=practice`} onClick={() => setOpenedPractice(true)} scroll={false}>{say("Start practice", "ابدأ التدريب")}</Link>
          <Link href={`${path}?view=official`} scroll={false}>{say("Open official competition", "افتح المنافسة الرسمية")}</Link>
          <Link href={`/${locale}/account#learning-competition`}>{say("Excel learning ranking and privacy", "ترتيب تعلم Excel والخصوصية")}</Link>
        </div>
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
      {official && <CloudCompetition locale={locale} view={view} />}
    </main>
  </>;
}
