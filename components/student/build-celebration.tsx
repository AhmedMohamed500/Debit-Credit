"use client";
import { useEffect, useRef } from "react";
import { firstDayDocuments } from "@/lib/campaign/first-day";
import Link from "next/link";
import { CheckCircle2, ArrowLeft, ArrowRight, Building2, RotateCcw } from "lucide-react";

import type { Locale } from "@/types";
import {
  constructionMissionTitle,
  constructionPlan,
} from "@/lib/student/construction";
import {
  buildingPhase,
} from "@/lib/student/construction-visual";
import { bootcampMissions } from "@/lib/bootcamp/catalog";
import { transactions } from "@/lib/student/unit";
import {
  statementMissions,
  type StatementMissionId,
} from "@/lib/student/financial-statements";
import { studentJourney } from "@/lib/student/journey";
import { AchievementShare } from "./achievement-share";
import { ConstructionArtwork } from "./construction-artwork";
import "@/app/company-v12.css";

export type BuildReceipt = {
  plot: ReturnType<typeof constructionPlan>[number];
  mission: string;
  earned: number;
  total: number;
  next?: string;
  local: boolean;
};

export function acceptedBuild(
  locale: Locale,
  mission: string,
  accepted: string[],
  local: boolean,
  next?: string,
): BuildReceipt | null {
  const journey = studentJourney({
    locale,
    pathname: "",
    personalComplete: true,
    accepted,
    foundationCompleted: accepted,
    statementAccepted: accepted,
    shiftMissionIds: accepted,
  });
  const plot = constructionPlan(journey).find((p) =>
    p.level.completedMissionIds.includes(mission),
  );
  if (!plot) return null;
  const { level } = plot;
  const route =
    level.authority === "local-practice" ? undefined : `/${locale}/journey`;
  return {
    plot,
    mission,
    earned: level.earned,
    total: level.total,
    local,
    next: next ?? route,
  };
}

export function BuildCelebration({
  locale,
  receipt,
  onClose,
  onNext,
}: {
  locale: Locale;
  receipt: BuildReceipt;
  onClose: () => void;
  onNext?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    if (typeof node.showModal === "function") node.showModal();
    else node.open = true;
    return () => {
      if (typeof node.close === "function") node.close();
      else node.open = false;
    };
  }, []);
  const t = (ar: string, en: string) => (locale === "ar" ? ar : en);
  const { plot, mission, earned, total, next, local } = receipt;
  const phase = buildingPhase(plot.level.number, earned, total)!;
  const title = constructionMissionTitle(mission, locale);
  const lesson =
    bootcampMissions.find((m) => m.id === mission)?.brief[locale] ??
    transactions.find((row) => "journal-" + row.id === mission)?.evidence[
      locale
    ] ??
    statementMissions[mission as StatementMissionId]?.explanation[locale] ??
    firstDayDocuments.find((doc) => "first-shift/" + doc.id === mission)
      ?.subtitle[locale] ??
    (mission === "first-shift/journal"
      ? t(
          "مطابقة القيود مع المستندات الثلاثة",
          "Matching journal entries to all three documents",
        )
      : mission === "first-shift/ledger"
        ? t(
            "مراجعة أرصدة الأستاذ بعد الترحيل",
            "Reviewing ledger balances after posting",
          )
        : undefined);
  const building = (count: number) => {
    const stage = buildingPhase(plot.level.number, count, total);
    return (
      <figure data-stage={count}>
        <ConstructionArtwork className="v12-stage" number={plot.level.number}
          earned={count} total={total}/>
        <figcaption>
          <b>{count === earned ? t("بعد", "After") : t("قبل", "Before")}</b>{" "}
          {stage?.[locale] ?? t("أرض المشروع", "Empty plot")}
        </figcaption>
      </figure>
    );
  };
  return (
    <dialog
      ref={dialog}
      className="v12-build-celebration dc-celebration"
      dir={locale === "ar" ? "rtl" : "ltr"}
      onCancel={onClose}
      aria-label={t("نجاح المهمة", "Mission accepted")}
    >
      <section className="v12-receipt">
        <header className="dc-receipt-head">
        <small>
          <CheckCircle2 size={20} aria-hidden /> {t("نجاح المهمة", "Mission accepted")} ·{" "}
          <bdi>
            {earned}/{total}
          </bdi>
        </small>
        <h2>{t("أحسنت! ", "Well done! ")}{phase[locale]}</h2>
        <p className="v124-build-phase">{plot.name[locale]}</p>
        <progress value={earned} max={Math.max(total, 1)} aria-label={t("تقدم المبنى", "Building progress")}/>
        </header>
        <div className="v12-before-after">
          {building(earned - 1)}
          <span className="v124-build-arrow" aria-hidden>
            {locale === "ar" ? <ArrowLeft /> : <ArrowRight />}
          </span>
          {building(earned)}
        </div>
        <div className="v12-lesson">
          <strong>
            {t("ما تعلمته", "What you learned")} · {title}
          </strong>
          {lesson && <p>{lesson}</p>}
        </div>
        <div className="v12-celebration-actions">
          <Link href={`/${locale}/journey`} onClick={onClose}>
            <Building2 size={19} aria-hidden /> {t("ارجع للشركة", "Back to company")}
          </Link>
          {onNext ? (
            <button type="button" className="bw-cta" onClick={onNext}>
              {t("المهمة التالية", "Next mission")}
            </button>
          ) : (
            next && (
              <Link className="bw-cta" href={next} onClick={onClose}>
                {t("المهمة التالية", "Next mission")}
              </Link>
            )
          )}
          <button type="button" onClick={onClose}>
            <RotateCcw size={17} aria-hidden /> {t("راجع المهمة", "Review task")}
          </button>
        </div>
      </section>
      <AchievementShare
        inline
        locale={locale}
        achievement={{
          kind: "building",
          title: plot.name,
          detail: {
            ar: constructionMissionTitle(mission, "ar"),
            en: constructionMissionTitle(mission, "en"),
          },
          earned,
          total,
          authority: local ? "local-practice" : "account-training",
          buildingNumber: plot.level.number,
        }}
      />
    </dialog>
  );
}
