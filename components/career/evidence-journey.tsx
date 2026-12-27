import { firstDayDocuments } from "@/lib/campaign/first-day";
import { adjustedBalances } from "@/lib/student/financial-statements";
import { bootcampMissions } from "@/lib/bootcamp/catalog";
import { useStudentJourney } from "@/components/student/student-journey";
import { useGuestJourney } from "@/components/student/guest-journey";
import { buildingStyle } from "@/lib/student/construction-visual";
import { foundationSkills } from "@/lib/career/foundation-practice";
import type { BootcampMissionId } from "@/lib/bootcamp/model";
import type { SkillId } from "@/lib/career/model";
import Link from "next/link";
import {
  Building2,
  FileText,
  Scale,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import {
  constructionPlan,
  constructionMissionRoute,
  constructionMissionTitle,
  constructionReference,
} from "@/lib/student/construction";
import { studentAccounts, transactions } from "@/lib/student/unit";
import { skillCatalog } from "@/lib/career/catalog";
import type { SkillEvidence, CvBullet, SkillResult } from "@/lib/career/model";
import type { Locale } from "@/types";

export function EvidenceDocument({
  record,
  locale,
  compact = false,
}: {
  compact?: boolean;
  record: SkillEvidence;
  locale: Locale;
}) {
  const ar = locale === "ar";
  const id = record.activityId.split("/").at(-1) ?? "";
  const transaction = transactions.find((t) => id === "journal-" + t.id);
  const source =
    record.missionId === "first-day" &&
    firstDayDocuments.find((doc) => doc.id === id);
  const foundation =
    record.missionId === "foundations-v2" &&
    bootcampMissions.find((m) => m.id === record.activityId.split("/")[1]);
  const ref = constructionReference(
    record.missionId === "foundations-v2"
      ? record.activityId.split("/")[1]
      : id,
  );
  return (
    <div className="v12-evidence-document">
      <strong>{ar ? record.titleAr : record.titleEn}</strong>
      {source ? (
        <>
          <bdi>
            {source.number} · {source.amount.toLocaleString("en")} EGP
          </bdi>
          <p>{source.subtitle[locale]}</p>
          <small>{source.party[locale]}</small>
        </>
      ) : foundation ? (
        <p>{foundation.brief[locale]}</p>
      ) : record.missionId === "financial-statements-v1" ? (
        <table>
          <thead>
            <tr>
              <th>{ar ? "الحساب" : "Account"}</th>
              <th>{ar ? "مدين" : "Debit"}</th>
              <th>{ar ? "دائن" : "Credit"}</th>
            </tr>
          </thead>
          <tbody>
            {adjustedBalances.slice(0, compact ? 2 : 5).map((row) => (
              <tr key={row.id}>
                <td>{row.label[locale]}</td>
                <td>{row.debit.toLocaleString("en")}</td>
                <td>{row.credit.toLocaleString("en")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : transaction ? (
        <>
          <bdi>{transaction.reference}</bdi>
          {!compact && <p>{transaction.evidence[locale]}</p>}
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
      {ref && !compact && (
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

export function EvidenceSequence({
  record,
  locale,
  status,
  guest,
}: {
  record: SkillEvidence;
  locale: Locale;
  status: string;
  guest: boolean;
}) {
  const ar = locale === "ar";
  const account = useStudentJourney();
  const local = useGuestJourney(locale);
  const journey = guest ? local : account?.journey;
  const index = evidencePlot(record);
  const plot =
    journey && index !== undefined
      ? constructionPlan(journey)[index]
      : undefined;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const transaction = transactions.find((t) =>
    record.activityId.endsWith("/journal-" + t.id),
  );
  return (
    <div className="v123-sequence">
      {plot && (
        <>
          <figure>
            <span
              className="v12-portfolio-building"
              style={buildingStyle(
                plot.level.number,
                plot.level.earned,
                plot.level.total,
              )}
            />
            <figcaption>{plot.name[locale]}</figcaption>
          </figure>
          <Arrow aria-hidden />
        </>
      )}
      <figure className="v123-source">
        <div>
          {transaction ? (
            <>
              <strong>{ar ? record.titleAr : record.titleEn}</strong>
              <bdi>{transaction.reference}</bdi>
              <bdi>{transaction.amount.toLocaleString("en")} EGP</bdi>
            </>
          ) : (
            <EvidenceDocument record={record} locale={locale} compact />
          )}
        </div>
        <figcaption>{ar ? "المستند" : "Source"}</figcaption>
      </figure>
      <Arrow aria-hidden />
      <figure className="v123-treatment">
        {transaction ? (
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
        ) : (
          <p>
            {(ar ? record.rationaleAr : record.rationaleEn) ??
              skillCatalog[record.skillId].description[locale]}
          </p>
        )}
        <figcaption>{ar ? "المعالجة" : "Treatment"}</figcaption>
      </figure>
      <strong className="v123-outcome">
        {status} · {ar ? "نتيجة التدريب" : "Training result"}
      </strong>
    </div>
  );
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

  const account = useStudentJourney();
  const local = useGuestJourney(locale);
  const journey = guest ? local : account?.journey;
  const plots = journey ? constructionPlan(journey) : [];
  const plot = active && plots[evidencePlot(active) ?? -1];
  const next = plots.find((p) => p.level.status === "current");
  const id = next?.level.nextMissionId;
  const route =
    next && id && constructionMissionRoute(next.level, id, locale, guest);
  const target: SkillId | undefined = !id
    ? undefined
    : next?.level.number === 1
      ? foundationSkills[id as BootcampMissionId]?.[0]
      : id.startsWith("journal-")
        ? "journal-entries"
        : id === "document-control"
          ? "document-analysis"
          : id === "ledger-cash" || id === "first-shift/ledger"
            ? "ledger-posting"
            : id === "trial-balance" || id === "worksheet"
              ? "trial-balance"
              : id === "classification-error"
                ? "error-detection"
                : next?.level.number === 6
                  ? "financial-statements"
                  : "journal-entries";
  const result = passport.find((item) => item.skillId === active?.skillId);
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
              style={buildingStyle(
                plot.level.number,
                plot.level.earned,
                plot.level.total,
              )}
              aria-hidden
            />
          ) : (
            <Building2 />
          )}
          <b>{plot?.name[locale] ?? t("شركتي", "My company")}</b>
        </Link>
        <Arrow aria-hidden />
        <Link href={base + "/skills" + (active ? "/" + active.skillId : "")}>
          <span className="v123-skill-paper">
            <Scale aria-hidden />
            {skill?.description[locale]}
          </span>
          <b>{skill?.label[locale] ?? t("المهارات", "Skills")}</b>
        </Link>
        <Arrow aria-hidden />
        <Link href={base + "/skills" + (active ? "/" + active.skillId : "")}>
          {active ? (
            <EvidenceDocument record={active} locale={locale} compact />
          ) : (
            <FileText />
          )}
          <b>
            {active
              ? ar
                ? active.titleAr
                : active.titleEn
              : t("دليل التدريب", "Training evidence")}
          </b>
        </Link>
        <Arrow aria-hidden />
        <Link href={base + "/skills" + (active ? "/" + active.skillId : "")}>
          <span className="v12-paper-preview">
            {gallery[0]
              ? ar
                ? gallery[0].line.textAr
                : gallery[0].line.text
              : result
                ? t("عدد الأنشطة الناجحة", "Successful activities") +
                  " · " +
                  result.successfulActivities
                : t("راجع حالة المهارة", "Review skill status")}
          </span>
          <b>{t("نتيجة التدريب", "Training result")}</b>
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
      <div className="v123-portfolio-bottom">
        {next && id && route && (
          <div className="v122-next-project">
            <span
              className="v12-portfolio-building"
              style={buildingStyle(
                next.level.number,
                next.level.earned,
                next.level.total,
              )}
              aria-hidden
            />
            <span>
              {t("المشروع التالي", "Next project")} ·{" "}
              <strong>{next.name[locale]}</strong>
            </span>
            <span>
              {t("المهارة التالية", "Next skill")} ·{" "}
              <strong>{target && skillCatalog[target].label[locale]}</strong>
            </span>
            <Link href={route}>
              {t("افتح المهمة", "Open mission")} ·{" "}
              {constructionMissionTitle(id, locale)}
            </Link>
          </div>
        )}
        <div>
          <h3>
            {t("معرض الأدلة المؤهلة للسيرة", "Evidence eligible for your CV")}
          </h3>
          {gallery.length ? (
            <div className="v12-gallery">
              {gallery.map(({ record, line }) => (
                <article key={record.evidenceId}>
                  <EvidenceDocument record={record} locale={locale} compact />
                  <Link href={base + "/skills/" + record.skillId}>
                    {skillCatalog[record.skillId].label[locale]}
                  </Link>
                  <details className="v124-gallery-detail">
                    <summary>{t("راجع الدليل الكامل", "Review full evidence")}</summary>
                    <EvidenceDocument record={record} locale={locale} />
                    <p>{ar ? line.textAr : line.text}</p>
                  </details>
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
        </div>
      </div>
      <small>
        {t(
          "التدريب العملي لا يُعد خبرة وظيفية أو شهادة مهنية.",
          "Training is neither employment nor professional certification.",
        )}
      </small>
    </section>
  );
}
