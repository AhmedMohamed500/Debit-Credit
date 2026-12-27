"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BarChart3, Gamepad2, Medal, ShieldCheck, Trophy } from "lucide-react";
import { useState } from "react";
import "@/app/company-v12.css";
import { PlatformNav } from "@/components/platform/platform-nav";
import { useCloudIdentity } from "./session-boundary";
import { CloudCompetition } from "./competition";
import {
  CompetitionPractice,
  practicePreview,
  type PracticeScore,
} from "./guest-competition";
import type { Locale } from "@/types";

const views = [
  ["overview", "Overview", "نظرة عامة", Trophy],
  ["practice", "Individual practice", "التدريب الفردي", Gamepad2],
  ["official", "Official competition", "المنافسة الرسمية", ShieldCheck],
  ["leaderboard", "Leaderboard", "لوحة المتصدرين", Medal],
  ["results", "My results", "نتائجي", BarChart3],
] as const;
export type CompetitionView = (typeof views)[number][0];

export function CompetitionSection({
  locale,
  official,
}: {
  locale: Locale;
  official: boolean;
}) {
  const search = useSearchParams();
  const identity = useCloudIdentity();
  const view =
    views.find(([id]) => id === search.get("view"))?.[0] ?? "overview";
  const [result, setResult] = useState<PracticeScore>();
  const [openedPractice, setOpenedPractice] = useState(view === "practice");
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => (ar ? arabic : en);
  const path = `/${locale}/competition`;
  const signIn = `/${locale}/login?next=${encodeURIComponent(`${path}?view=${view}`)}`;
  return (
    <>
      <PlatformNav locale={locale} />
      <main className="cloud-page open-access ag-competition v12-competition">
        {view === "official" && (
          <Link className="v122-arena-return" href={path}>
            {say("Back to arena", "العودة للساحة")}
          </Link>
        )}
        {view !== "overview" && (
          <nav
            className="ag-competition-tabs"
            aria-label={say("Competition views", "أقسام المنافسات")}
          >
            {views.map(([id, en, arabic, Icon]) => (
              <Link
                key={id}
                href={id === "overview" ? path : `${path}?view=${id}`}
                scroll={false}
                onClick={
                  id === "practice" ? () => setOpenedPractice(true) : undefined
                }
                aria-current={view === id ? "page" : undefined}
              >
                <Icon aria-hidden />
                {say(en, arabic)}
              </Link>
            ))}
          </nav>
        )}
        {view === "overview" && (
          <section className="v12-arena-lobby dc-arena">
            <header className="v12-arena-intro">
              <h1>
                {say("Accounting Competition", "ساحة المنافسات المحاسبية")}
              </h1>
            </header>
            <div className="v12-arena-options">
              <article className="v12-official-intro">
                <small>{say("Illustrative scene", "مشهد توضيحي")}</small>
                <h2>{say("Company vs company", "شركة ضد شركة")}</h2>
                <p>
                  {say(
                    "One accounting case. Review the evidence and decide.",
                    "حالة محاسبية واحدة. راجع المستندات واتخذ القرار.",
                  )}
                </p>
                <strong className="v124-vs" aria-hidden>VS</strong>
                <Link className="ag-gold" href={path + "?view=official"}>
                  <Trophy size={20} aria-hidden />
                  {say("Enter the arena", "ادخل المنافسة الرسمية")}
                </Link>
                {!identity && <small className="v124-arena-signin">{say("Sign-in required for official matches", "المنافسة الرسمية تتطلب تسجيل الدخول")}</small>}
              </article>
              <article className="dc-arena-practice">
                <Gamepad2 aria-hidden />
                <h3>{say("Practice on your own", "تدريب بدون ترتيب")}</h3>
                <p>
                  {say(
                    "Repeat cases, learn from the feedback and improve your work.",
                    "كرر الحالات وافهم الخطأ وحسّن شغلك.",
                  )}
                </p>
                <div className="v123-practice-case">
                  <strong>{practicePreview.title[locale]}</strong>
                  {practicePreview.documents.slice(0, 2).map((doc) => (
                    <div className="dc-practice-document" key={doc.id}><strong>{doc.title[locale]}</strong><p>{doc.summary[locale]}</p></div>
                  ))}
                </div>
                <Link
                  className="ag-gold"
                  href={path + "?view=practice"}
                  onClick={() => setOpenedPractice(true)}
                >
                  {say("Start practice", "ابدأ التدريب")}
                </Link>
              </article>
              <article className="v124-arena-shortcut">
                <Medal aria-hidden />
                <h3>{say("Weekly league", "الترتيب الأسبوعي")}</h3>
                <p>
                  {say(
                    "Check your standing after official matches.",
                    "تابع ترتيبك بعد المباريات الرسمية.",
                  )}
                </p>
                <Link href={path + "?view=leaderboard"}>
                  {say("View standings", "عرض الترتيب")}
                </Link>
              </article>
              <article className="v124-arena-shortcut">
                <BarChart3 aria-hidden />
                <h3>{say("My results", "نتائجي")}</h3>
                <p>
                  {say(
                    "Review your completed challenges and feedback.",
                    "راجع التحديات اللي خلصتها وملاحظات التصحيح.",
                  )}
                </p>
                <Link href={path + "?view=results"}>
                  {say("Review my results", "راجع نتائجي")}
                </Link>
              </article>
            </div>
            <Link
              className="v12-lobby-link"
              href={"/" + locale + "/account#learning-competition"}
            >
              {say(
                "Excel ranking and privacy settings",
                "ترتيب Excel وإعدادات الخصوصية",
              )}
            </Link>
          </section>
        )}
        {(openedPractice || view === "practice") && (
          <div hidden={view !== "practice"}>
            <CompetitionPractice locale={locale} onResult={setResult} />
          </div>
        )}
        {!official && (view === "official" || view === "leaderboard") && (
          <section className="ag-competition-pane">
            <h2>
              <Medal aria-hidden />
              {view === "official"
                ? say("Official competition", "المنافسة الرسمية")
                : say("Official standings", "الترتيب الرسمي")}
            </h2>
            <p>
              {say(
                "Sign in to access official matches and weekly league standings.",
                "سجّل الدخول لفتح المباريات الرسمية وترتيب الدوري الأسبوعي.",
              )}
            </p>
            <Link className="ag-gold" href={signIn}>
              {say(
                "Sign in for official competition",
                "سجّل الدخول للمنافسة الرسمية",
              )}
            </Link>
          </section>
        )}
        {view === "results" && (
          <section className="ag-competition-pane">
            <h2>
              {say(
                "Latest practice result in this session",
                "آخر نتيجة تدريب في الجلسة",
              )}
            </h2>
            {result ? (
              <>
                <p>
                  {say("Practice score", "نتيجة التدريب")}{" "}
                  <strong>
                    <bdi>{result.score}/100</bdi>
                  </strong>
                </p>
                <div className="ag-result-metrics">
                  {(
                    [
                      ["accuracy", say("Journal accuracy", "دقة القيد")],
                      [
                        "judgment",
                        say("Accounting judgment", "القرار المحاسبي"),
                      ],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key}>
                      {label} <bdi>{result.dimensions[key]}%</bdi>
                      <meter min={0} max={100} value={result.dimensions[key]} />
                    </label>
                  ))}
                </div>
              </>
            ) : (
              <p>
                {say(
                  "Complete a practice case to see your score and feedback here.",
                  "كمّل حالة تدريب لعرض النتيجة والملاحظات هنا.",
                )}
              </p>
            )}
            <Link
              href={`${path}?view=practice`}
              onClick={() => setOpenedPractice(true)}
              scroll={false}
            >
              {say("Open practice", "افتح التدريب")}
            </Link>
          </section>
        )}
        {official && identity && (
          <CloudCompetition
            key={identity.user.id}
            locale={locale}
            view={view}
          />
        )}
      </main>
    </>
  );
}
