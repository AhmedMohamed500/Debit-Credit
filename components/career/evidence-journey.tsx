import Link from "next/link";
import {
  Building2,
  FileText,
  Scale,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import {
  constructionPlots,
  constructionReference,
} from "@/lib/student/construction";
import { studentAccounts, transactions } from "@/lib/student/unit";
import { skillCatalog } from "@/lib/career/catalog";
import type { SkillEvidence, CvBullet, SkillResult } from "@/lib/career/model";
import type { Locale } from "@/types";

export function EvidenceDocument({
  record,
  locale,
}: {
  record: SkillEvidence;
  locale: Locale;
}) {
  const ar = locale === "ar";
  const id = record.activityId.split("/").at(-1) ?? "";
  const transaction = transactions.find((t) => id === "journal-" + t.id);
  const ref = constructionReference(
    record.missionId === "foundations-v2"
      ? record.activityId.split("/")[1]
      : id,
  );
  return (
    <div className="v12-evidence-document">
      <strong>{ar ? record.titleAr : record.titleEn}</strong>
      {transaction ? (
        <>
          <bdi>{transaction.reference}</bdi>
          <p>{transaction.evidence[locale]}</p>
          <table>
            <thead>
              <tr>
                <th>{ar ? "الحساب" : "Account"}</th>
                <th>{ar ? "مدين" : "Debit"}</th>
                <th>{ar ? "دائن" : "Credit"}</th>
              </tr>
            </thead>
            <tbody>
              {[transaction.debit, transaction.credit].map((key, i) => (
                <tr key={key}>
                  <td>{studentAccounts[key][locale]}</td>
                  <td>{i ? "—" : transaction.amount.toLocaleString("en")}</td>
                  <td>{i ? transaction.amount.toLocaleString("en") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <p>
          {(ar ? record.rationaleAr : record.rationaleEn) ??
            record.inspectedEvidence?.join(" · ")}
        </p>
      )}
      {ref && (
        <a href={ref.url} target="_blank" rel="noreferrer">
          {ref.label}
        </a>
      )}
    </div>
  );
}

function evidencePlot(record: SkillEvidence) {
  const id = record.activityId.split("/").at(-1) ?? "";
  if (record.missionId === "foundations-v2") return 0;
  if (record.missionId === "financial-statements-v1") return 5;
  if (record.activityId.startsWith("first-day/")) return 7;
  if (record.missionId !== "student-unit1") return undefined;
  if (id === "ledger-cash") return 3;
  if (id === "trial-balance") return 4;
  if (id === "worksheet" || id === "classification-error") return 6;
  return ["journal-service", "journal-receipt", "journal-rent"].includes(id)
    ? 2
    : 1;
}

export function EvidenceJourney({
  locale,
  evidence,
  bullets,
  passport,
  guest = false,
}: {
  locale: Locale;
  evidence: SkillEvidence[];
  bullets: CvBullet[];
  passport: SkillResult[];
  guest?: boolean;
}) {
  const ar = locale === "ar",
    t = (a: string, e: string) => (ar ? a : e);
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const gallery = bullets.flatMap((line) => {
    const record = evidence.find((e) => e.evidenceId === line.evidenceId);
    return record ? [{ record, line }] : [];
  });
  const active =
    gallery[0]?.record ??
    evidence.find((e) =>
      passport.some(
        (s) => s.skillId === e.skillId && s.status !== "unassessed",
      ),
    );
  const index = active && evidencePlot(active);
  const plot = index === undefined ? undefined : constructionPlots[index];
  const skill = active && skillCatalog[active.skillId];
  const base = "/" + locale + "/career-profile";
  return (
    <section className="v12-portfolio-journey" dir={ar ? "rtl" : "ltr"}>
      <header>
        <h2>{t("رحلة إنجازاتي", "My achievements")}</h2>
        <small>
          {guest
            ? t("تدريب محلي على هذا الجهاز", "Local practice on this device")
            : t(
                "سجل التدريب المحفوظ في الحساب",
                "Training saved to this account",
              )}
        </small>
      </header>
      <div className="v12-portfolio-path">
        <Link href={"/" + locale + "/journey"}>
          {plot ? (
            <span
              className="v12-portfolio-building"
              style={{
                backgroundPosition:
                  (plot.col * 100) / 3 + "% " + plot.row * 100 + "%",
              }}
              aria-hidden
            />
          ) : (
            <Building2 />
          )}
          <b>{plot?.name[locale] ?? t("شركتي", "My company")}</b>
        </Link>
        <Arrow aria-hidden />
        <Link href={base + "/skills" + (active ? "/" + active.skillId : "")}>
          <Scale />
          <b>{skill?.label[locale] ?? t("المهارات", "Skills")}</b>
        </Link>
        <Arrow aria-hidden />
        <Link href={base + "/skills" + (active ? "/" + active.skillId : "")}>
          <FileText />
          <b>
            {active
              ? ar
                ? active.titleAr
                : active.titleEn
              : t("دليل التدريب", "Training evidence")}
          </b>
        </Link>
        <Arrow aria-hidden />
        <Link href={base + "/cv"}>
          <span className="v12-paper-preview" lang="en" dir="ltr">
            Training projects
            <small>{gallery[0]?.line.text ?? "Accounting practice"}</small>
          </span>
          <b>{t("السيرة الذاتية", "My CV")}</b>
        </Link>
      </div>
      <h3>
        {t("معرض الأدلة المؤهلة للسيرة", "Evidence eligible for your CV")}
      </h3>
      {gallery.length ? (
        <div className="v12-gallery">
          {gallery.map(({ record, line }) => (
            <article key={record.evidenceId}>
              <EvidenceDocument record={record} locale={locale} />
              <Link href={base + "/skills/" + record.skillId}>
                {skillCatalog[record.skillId].label[locale]}
              </Link>
              <p>{ar ? line.textAr : line.text}</p>
            </article>
          ))}
        </div>
      ) : (
        <p>
          {t(
            "هنا هتظهر الأعمال التدريبية المؤهلة للدور المستهدف بعد إتمامها.",
            "Eligible training work for your target role will appear here after completion.",
          )}
        </p>
      )}
      <small>
        {t(
          "التدريب العملي لا يُعد خبرة وظيفية أو شهادة مهنية.",
          "Training is neither employment nor professional certification.",
        )}
      </small>
    </section>
  );
}
