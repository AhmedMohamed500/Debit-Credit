"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/types";
import {
  constructionPlots,
  constructionMissionTitle,
  constructionMissionRoute,
  constructionPlan,
} from "@/lib/student/construction";
import {
  buildPhases,
  constructionVisualStep,
} from "@/lib/student/construction-visual";
import { bootcampMissions } from "@/lib/bootcamp/catalog";
import { transactions } from "@/lib/student/unit";
import {
  statementMissions,
  type StatementMissionId,
} from "@/lib/student/financial-statements";
import { studentJourney } from "@/lib/student/journey";
import { AchievementShare } from "./achievement-share";
import "@/app/company-v12.css";

export type BuildReceipt = {
  plot: (typeof constructionPlots)[number];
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
  });
  const plot = constructionPlan(journey).find((p) =>
    p.level.completedMissionIds.includes(mission),
  );
  if (!plot) return null;
  const { level } = plot;
  const following = journey.learningStages.find((l) => l.status === "current");
  const target = level.nextMissionId
    ? level
    : following?.number === level.number + 1
      ? following
      : undefined;
  const route = target?.nextMissionId
    ? constructionMissionRoute(target, target.nextMissionId, locale, local)
    : null;
  return {
    plot,
    mission,
    earned: level.earned,
    total: level.total,
    local,
    next: next ?? route ?? undefined,
  };
}

export function BuildCelebration({
  locale,
  receipt,
  onClose,
}: {
  locale: Locale;
  receipt: BuildReceipt;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const t = (ar: string, en: string) => (locale === "ar" ? ar : en);
  const { plot, mission, earned, total, next, local } = receipt;
  const phase = buildPhases[constructionVisualStep(earned, total) - 1];
  const finished = earned === total && plot.id !== "foundations";
  const title = constructionMissionTitle(mission, locale);
  const lesson =
    bootcampMissions.find((m) => m.id === mission)?.brief[locale] ??
    transactions.find((row) => "journal-" + row.id === mission)?.evidence[
      locale
    ] ??
    statementMissions[mission as StatementMissionId]?.explanation[locale];
  const building = (count: number) => {
    const stage = buildPhases[constructionVisualStep(count, total) - 1];
    const frame = stage?.frame ?? 0;
    const complete = finished && count === earned;
    const style = {
      "--bw-stage-x": `${((frame % 4) * 100) / 3}%`,
      "--bw-stage-y": `${(Math.floor(frame / 4) * 100) / 3}%`,
      "--bw-sprite-x": `${(plot.col * 100) / 3}%`,
      "--bw-sprite-y": `${plot.row * 100}%`,
    } as CSSProperties;
    return (
      <figure>
        <span
          className={
            "v12-stage" +
            (complete ? " v12-finished" : stage ? "" : " v12-empty-plot")
          }
          style={style}
          aria-hidden
        />
        <figcaption>
          {count === earned ? t("بعد", "After") : t("قبل", "Before")} ·{" "}
          {stage?.[locale] ?? t("أرض المشروع", "Empty plot")}
        </figcaption>
      </figure>
    );
  };
  return (
    <dialog
      ref={dialog}
      className="v12-build-celebration"
      dir={locale === "ar" ? "rtl" : "ltr"}
      onCancel={onClose}
      aria-label={t("نجاح المهمة", "Mission accepted")}
    >
      <section className="v12-receipt">
        <small>
          ✓ {t("نجاح المهمة", "Mission accepted")} ·{" "}
          <bdi>
            {earned}/{total}
          </bdi>
        </small>
        <h2>
          {plot.name[locale]} · {phase[locale]}
        </h2>
        <div className="v12-before-after">
          {building(earned - 1)}
          <b aria-hidden>{t("←", "→")}</b>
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
            {t("ارجع للشركة", "Back to company")}
          </Link>
          {next && (
            <Link className="bw-cta" href={next} onClick={onClose}>
              {t("المهمة التالية", "Next mission")}
            </Link>
          )}
          <button type="button" onClick={onClose}>
            {t("راجع المهمة", "Review task")}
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
          ...(finished
            ? { sprite: { col: plot.col, row: plot.row } }
            : { stageFrame: phase.frame }),
        }}
      />
    </dialog>
  );
}
