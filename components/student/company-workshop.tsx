"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useCloudIdentity } from "@/components/cloud/session-boundary";
import { buildingStyle } from "@/lib/student/construction-visual";
import { useStudentJourney } from "./student-journey";
import { useGuestJourney } from "./guest-journey";
import {
  constructionMissionTitle,
  constructionMissionRoute,
  constructionReference,
  constructionPlan,
} from "@/lib/student/construction";
import { bootcampMissions } from "@/lib/bootcamp/catalog";
import { transactions, studentAccounts } from "@/lib/student/unit";
import {
  statementMissions,
  type StatementMissionId,
} from "@/lib/student/financial-statements";
import type { Locale } from "@/types";

export function CompanyWorkshop({ locale }: { locale: Locale }) {
  const identity = useCloudIdentity();
  const guest = useGuestJourney(locale);
  const account = useStudentJourney();
  const params = useSearchParams();
  const ar = locale === "ar",
    t = (a: string, e: string) => (ar ? a : e);
  const [tab, setTab] = useState<"help" | "example" | "guide">("help");
  const journey = identity ? account?.journey : guest;
  const requested = params.get("mission");
  const plots = journey ? constructionPlan(journey) : [];
  const current = plots.find((p) => p.level.status === "current");
  const plot =
    plots.find(
      (p) =>
        requested &&
        p.level.missionIds.includes(requested) &&
        (p.level.completedMissionIds.includes(requested) ||
          (p.level.nextMissionId === requested && p === current)),
    ) ?? current;
  const id =
    plot &&
    requested &&
    plot.level.missionIds.includes(requested) &&
    (plot.level.completedMissionIds.includes(requested) ||
      plot.level.nextMissionId === requested)
      ? requested
      : plot?.level.nextMissionId;
  const transaction = transactions.find((row) => "journal-" + row.id === id);
  const foundation = bootcampMissions.find((m) => m.id === id);
  const statement = id
    ? statementMissions[id as StatementMissionId]
    : undefined;
  const route =
    plot && id
      ? constructionMissionRoute(plot.level, id, locale, !identity)
      : null;
  const ref = id && constructionReference(id);
  const title = id
    ? constructionMissionTitle(id, locale)
    : t("أدوات الشركة", "Company tools");
  const help =
    transaction?.evidence[locale] ??
    foundation?.brief[locale] ??
    statement?.explanation[locale] ??
    plot?.level.description[locale];
  return (
    <section className="v12-workshop-scene">
      <aside className="v12-workshop-task">
        <small>{t("المهمة النشطة", "Active mission")}</small>
        <h1>{title}</h1>
        {plot && (
          <div className="v123-workshop-stage">
            {plot.level.earned > 0 && (
              <span
                className="v12-portfolio-building"
                aria-hidden
                style={buildingStyle(
                  plot.level.number,
                  plot.level.earned,
                  plot.level.total,
                )}
              />
            )}
            <p>
              {plot.name[locale]} ·{" "}
              <bdi>
                {plot.level.earned}/{plot.level.total}
              </bdi>
            </p>
          </div>
        )}
        <Link href={`/${locale}/journey`}>
          {t("خريطة شركتي", "Company map")}
        </Link>
        <a
          href="#workshop-tools"
          onClick={() =>
            document.getElementById("workshop-tools")?.setAttribute("open", "")
          }
        >
          {t("كل الأدوات", "All tools")}
        </a>
      </aside>
      <article className="v12-workshop-help">
        <h2>{t("مساعدة داخل المهمة", "Mission help")}</h2>
        <div className="v12-help-tabs">
          {(["help", "example", "guide"] as const).map((key, i) => (
            <button
              type="button"
              key={key}
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
            >
              {
                [
                  t("شرح سريع", "Quick help"),
                  t("مثال عملي", "Example"),
                  t("دليل الحسابات", "Accounts"),
                ][i]
              }
            </button>
          ))}
        </div>
        {tab === "help" && (
          <>
            <h3>{title}</h3>
            <p>
              {help ??
                t(
                  "اختر أداة مساندة من الورشة.",
                  "Choose a supporting tool from the workshop.",
                )}
            </p>
            {ref && (
              <a href={ref.url} rel="noreferrer" target="_blank">
                {ref.label}
              </a>
            )}
          </>
        )}
        {tab === "example" && (
          <div className="v12-workshop-example">
            {transaction ? (
              <>
                <bdi>{transaction.reference}</bdi>
                <p>{transaction.evidence[locale]}</p>
                <table>
                  <thead>
                    <tr>
                      <th>{t("الحساب", "Account")}</th>
                      <th>{t("مدين", "Debit")}</th>
                      <th>{t("دائن", "Credit")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[transaction.debit, transaction.credit].map(
                      (account, index) => (
                        <tr key={index}>
                          <td>{studentAccounts[account][locale]}</td>
                          <td>
                            {index
                              ? "—"
                              : transaction.amount.toLocaleString("en")}
                          </td>
                          <td>
                            {index
                              ? transaction.amount.toLocaleString("en")
                              : "—"}
                          </td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </>
            ) : foundation ? (
              <>
                <h3>{foundation.title[locale]}</h3>
                <p>{foundation.tasks[0]?.prompt[locale]}</p>
              </>
            ) : (
              <p>{help}</p>
            )}
            <Link href={`/${locale}/academy#account-lifecycle`}>
              {t("مثال دورة حياة الحساب", "Account lifecycle example")}
            </Link>
          </div>
        )}
        {tab === "guide" && (
          <>
            <p>
              {transaction &&
                [transaction.debit, transaction.credit]
                  .map((key) => studentAccounts[key][locale])
                  .join(" · ")}
            </p>
            <Link
              href={`/${locale}/account-guide${route ? "?return=" + encodeURIComponent(route) : ""}`}
            >
              {t("افتح دليل الحسابات", "Open account guide")}
            </Link>
          </>
        )}
        <Link className="v12-return-task" href={route ?? `/${locale}/journey`}>
          {route
            ? t("ارجع للمهمة", "Return to mission")
            : t("ارجع لشركتي", "Back to company")}
        </Link>
      </article>
    </section>
  );
}
