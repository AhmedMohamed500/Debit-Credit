"use client";

import {
  createElement as h,
  useState,
  useEffect,
  useId,
  type CSSProperties,
} from "react";
import { LockKeyhole, Minus, Plus, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import {
  AccountCareerData,
  type AccountCareerProjection,
} from "@/components/career/account-member-profile";
import { skillCatalog } from "@/lib/career/catalog";
import type { SkillResult } from "@/lib/career/model";
import {
  constructionPlan,
  constructionMissionTitle,
  constructionMissionRoute,
  constructionReference,
  type ConstructionJourney,
} from "@/lib/student/construction";
import type { Locale } from "@/types";
import {
  buildPhases,
  constructionVisualStep,
} from "@/lib/student/construction-visual";
import "@/app/construction-world.css";
import "@/app/company-v12.css";
import { AchievementShare } from "./achievement-share";

const copy = (locale: Locale, ar: string, en: string) =>
  locale === "ar" ? ar : en;
const skillStatus = {
  unassessed: { ar: "غير مقيّمة", en: "Unassessed" },
  practiced: { ar: "تطبيق تدريبي", en: "Practiced" },
  demonstrated: { ar: "مثبتة بالأدلة", en: "Demonstrated" },
  verified: { ar: "موثقة", en: "Verified" },
};

function stageStyle(step: number): CSSProperties {
  const frame = buildPhases[Math.max(0, step - 1)]!.frame;
  return {
    "--bw-stage-x": `${((frame % 4) * 100) / 3}%`,
    "--bw-stage-y": `${(Math.floor(frame / 4) * 100) / 3}%`,
  } as CSSProperties;
}

export function ConstructionWorld({
  locale,
  journey,
  guest = false,
  owner,
}: {
  locale: Locale;
  journey: ConstructionJourney;
  guest?: boolean;
  owner?: string;
}) {
  const t = (ar: string, en: string) => copy(locale, ar, en);
  const plots = constructionPlan(journey);
  const [selectedId, setSelected] = useState<string | null>(null);
  const [allMissions, setAllMissions] = useState(false);
  const taskId = useId();
  const [celebration, setCelebration] = useState<string | null>(null);
  const [map, setMap] = useState<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const pan = (direction: number) =>
    map?.scrollBy({
      left: direction * map.clientWidth * 0.7,
      behavior: "smooth",
    });
  useEffect(() => {
    const el = map;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const plot = el.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (plot)
      el.scrollBy({
        left:
          plot.getBoundingClientRect().left +
          plot.offsetWidth / 2 -
          el.getBoundingClientRect().left -
          el.clientWidth / 2,
      });
  }, [map, zoom, selectedId]);
  // Store visual acknowledgements only. Actual progress still comes from journey.
  const progressSnapshot = JSON.stringify(
    plots.map((plot) => ({
      id: plot.id,
      missions: plot.level.completedMissionIds,
    })),
  );
  useEffect(() => {
    const key = `dc:construction-visual:v11.1:${guest ? "guest" : (owner ?? "session")}`;
    let start: ReturnType<typeof setTimeout> | undefined;
    try {
      const raw = sessionStorage.getItem(key);
      const current = JSON.parse(progressSnapshot) as {
        id: string;
        missions: string[];
      }[];
      const previous = raw ? (JSON.parse(raw) as typeof current) : null;
      const changed = previous
        ? current.filter((plot) =>
            plot.missions.some(
              (id) =>
                !previous
                  .find((old) => old.id === plot.id)
                  ?.missions.includes(id),
            ),
          )
        : [];
      const acknowledged = current.map((plot) => ({
        ...plot,
        missions: [
          ...new Set([
            ...(previous?.find((old) => old.id === plot.id)?.missions ?? []),
            ...plot.missions,
          ]),
        ],
      }));
      if (changed.length) {
        const built = changed[changed.length - 1]!;
        start = setTimeout(() => {
          setSelected(built.id);
          setAllMissions(false);
          setCelebration(built.id);
          try {
            sessionStorage.setItem(key, JSON.stringify(acknowledged));
          } catch {
            /* presentation only */
          }
        }, 40);
      } else {
        sessionStorage.setItem(key, JSON.stringify(acknowledged));
      }
    } catch {
      /* Storage unavailable: render earned construction without animation. */
    }
    return () => {
      if (start) clearTimeout(start);
    };
  }, [progressSnapshot, guest, owner]);
  const selectPlot = (id: string) => {
    setSelected(id);
    setAllMissions(false);
    setCelebration(null);
  };
  const selected =
    plots.find((plot) => plot.id === selectedId) ??
    plots.find((plot) => plot.level.status === "current") ??
    plots[plots.length - 1]!;
  const { level } = selected;
  const visualStep = constructionVisualStep(level.earned, level.total);
  const phase = visualStep ? buildPhases[visualStep - 1]! : null;
  const firstVisibleMission = Math.max(
    0,
    Math.min(level.earned - 1, level.total - 5),
  );
  const missionRows = level.missionIds
    .map((id, index) => ({ id, index }))
    .filter(
      ({ index }) =>
        allMissions ||
        (index >= firstVisibleMission && index < firstVisibleMission + 5),
    );
  const next = level.nextMissionId;
  const nextPlot = plots.find(
    (plot) => plot.level.status === "current" && plot.id !== selected.id,
  );
  const launch = next
    ? constructionMissionRoute(level, next, locale, guest)
    : constructionMissionRoute(level, level.missionIds[0] ?? "", locale, guest);
  const core = journey.authoritativeMissionProgress;
  const shift = journey.localPracticeProgress;
  const completed = plots.filter((plot) => plot.level.done).length;
  const ref = next ? constructionReference(next) : null;
  const authority =
    guest || level.authority === "local-practice"
      ? "local-practice"
      : "account-training";
  const shareBuilding = {
    kind: "building" as const,
    title: selected.name,
    authority: authority as "local-practice" | "account-training",
    earned: level.earned,
    total: level.total,
    ...(level.done && selected.id !== "foundations"
      ? { sprite: { col: selected.col, row: selected.row } }
      : { stageFrame: phase?.frame }),
  };
  const finished = level.done && selected.id !== "foundations";
  const stage = {
    ...stageStyle(visualStep),
    "--bw-sprite-x": `${(selected.col * 100) / 3}%`,
    "--bw-sprite-y": `${selected.row * 100}%`,
  } as CSSProperties;
  const skillsPanel = (passport: SkillResult[]) => {
    const learned = passport.filter((item) => item.status !== "unassessed");
    return h(
      "div",
      { className: "bw-skills-list" },
      learned.length
        ? learned
            .slice(0, 4)
            .map((item) =>
              h(
                Link,
                {
                  href: `/${locale}/career-profile/skills/${item.skillId}`,
                  key: item.skillId,
                },
                h(
                  "span",
                  { className: "bw-skill-tick", "aria-hidden": true },
                  "✓",
                ),
                h(
                  "span",
                  null,
                  h("b", null, skillCatalog[item.skillId].label[locale]),
                  h("small", null, skillStatus[item.status][locale]),
                ),
              ),
            )
        : h(
            "p",
            null,
            t(
              "أكمل مهمة مقبولة لتظهر أدلة المهارات المؤهلة.",
              "Complete an accepted task to see eligible skill evidence.",
            ),
          ),
    );
  };
  return h(
    "section",
    {
      className: "bw-world",
      dir: locale === "ar" ? "rtl" : "ltr",
      "aria-labelledby": "bw-title",
      "data-construction-world": true,
    },
    h(
      "header",
      { className: "bw-header" },
      h("h1", { id: "bw-title" }, t("شركتي", "My company")),
      h(
        "div",
        { className: "bw-count" },
        h(
          "span",
          null,
          h("bdi", null, `${core.earned} / ${core.total}`),
          h(
            "small",
            null,
            guest
              ? t(
                  "مهام أساسية · ممارسة محلية",
                  "Core missions · local practice",
                )
              : t("مهام أساسية مقبولة", "Accepted core missions"),
          ),
        ),
        h(
          "span",
          null,
          h("bdi", null, `${shift.earned} / ${shift.total}`),
          h("small", null, t("أول وردية · محلي", "First Shift · local")),
        ),
        h(
          "span",
          null,
          h("bdi", null, `${completed} / ${plots.length}`),
          h("small", null, t("مباني مكتملة", "Buildings completed")),
        ),
      ),
    ),
    h(
      "div",
      { className: "bw-scene" },
      h(
        "div",
        { className: "v12-zoom", dir: "ltr" },
        h(
          "button",
          {
            type: "button",
            "aria-label": t("يسار", "Pan left"),
            onClick: () => pan(-1),
          },
          h(ArrowLeft),
        ),
        h(
          "button",
          {
            type: "button",
            "aria-label": t("تصغير الخريطة", "Zoom out"),
            disabled: zoom <= 1,
            onClick: () => setZoom(zoom - 0.25),
          },
          h(Minus),
        ),
        h(
          "button",
          {
            type: "button",
            "aria-label": t("تكبير الخريطة", "Zoom in"),
            disabled: zoom >= 1.75,
            onClick: () => setZoom(zoom + 0.25),
          },
          h(Plus),
        ),
        h(
          "button",
          {
            type: "button",
            "aria-label": t("يمين", "Pan right"),
            onClick: () => pan(1),
          },
          h(ArrowRight),
        ),
      ),
      h(
        "div",
        {
          ref: setMap,
          className: "v12-map-scroll",
          dir: "ltr",
          tabIndex: 0,
          role: "region",
          "aria-label": t("خريطة الشركة", "Company map"),
        },
        h(
          "div",
          {
            className: "v12-map-plane",
            style: { "--map-zoom": zoom } as CSSProperties,
          },
          h(
            "ol",
            {
              className: "bw-plots",
              "aria-label": t(
                "مناطق البناء الثمانية",
                "Eight construction plots",
              ),
            },
            plots.map((plot) => {
              const current = plot.level.status === "current";
              const done = plot.level.done;
              const step = constructionVisualStep(
                plot.level.earned,
                plot.level.total,
              );
              const style = {
                "--bw-x": `${(plot.x - 10) * 1.25}%`,
                "--bw-y": `${plot.y}%`,
                "--bw-sprite-x": `${(plot.col * 100) / 3}%`,
                "--bw-sprite-y": `${plot.row * 100}%`,
                ...stageStyle(step),
              } as CSSProperties;
              return h(
                "li",
                {
                  key: plot.id,
                  className: "bw-plot",
                  style,
                  "data-plot": plot.id,
                  "data-state": plot.level.status,
                  "data-progress": plot.percent,
                  "data-build-step": step,
                  "data-new": celebration === plot.id,
                },
                h(
                  "button",
                  {
                    type: "button",
                    className: "bw-site-button",
                    onClick: () => selectPlot(plot.id),
                    "aria-pressed": selected.id === plot.id,
                    "aria-current": current ? "step" : undefined,
                    "aria-label": `${plot.level.number}. ${plot.level.title[locale]} — ${plot.percent}% — ${plot.level.statusReason[locale]}`,
                  },
                  h("span", { className: "bw-parcel", "aria-hidden": true }),
                  !done &&
                    !current &&
                    h(LockKeyhole, {
                      className: "v12-lock",
                      "aria-hidden": true,
                    }),
                  step > 0 &&
                    h("span", {
                      key: step,
                      className:
                        done && plot.id !== "foundations"
                          ? "bw-building bw-building-finished"
                          : "bw-building bw-building-stage",
                      "aria-hidden": true,
                    }),
                  celebration === plot.id &&
                    h(
                      "span",
                      { className: "bw-new-tag" },
                      t("+ جزء جديد", "+ New build"),
                    ),
                  current &&
                    !celebration &&
                    h(
                      "span",
                      { className: "v12-lot-progress" },
                      plot.level.earned + "/" + plot.level.total,
                    ),
                  h(
                    "span",
                    { className: "bw-marker" },
                    done ? "✓" : plot.level.number,
                  ),
                  h(
                    "span",
                    { className: "bw-map-label" },
                    plot.level.title[locale],
                    h(
                      "small",
                      null,
                      `${plot.level.earned}/${plot.level.total}`,
                    ),
                  ),
                ),
              );
            }),
          ),
        ),
      ),
      h(
        "aside",
        { className: "v12-map-dock" },
        h(
          "small",
          null,
          level.status === "current"
            ? t("المهمة التالية", "Next mission")
            : selected.name[locale],
        ),
        h(
          "h2",
          null,
          next ? constructionMissionTitle(next, locale) : level.title[locale],
        ),
        h("div", {
          className:
            "v12-next-stage" +
            (finished ? " v12-finished" : visualStep ? "" : " v12-empty-plot"),
          style: stage,
          "aria-hidden": true,
        }),
        launch && (guest || journey.setup.done)
          ? h(
              Link,
              { className: "bw-cta", href: launch },
              level.done
                ? t("راجع المهام", "Review missions")
                : t("ابدأ المهمة", "Start mission"),
            )
          : h(
              "button",
              {
                className: "bw-expand",
                type: "button",
                onClick: () =>
                  document
                    .getElementById(taskId)
                    ?.scrollIntoView({ block: "start" }),
              },
              t("تفاصيل المبنى", "Plot details"),
            ),
        h(
          Link,
          {
            className: "v12-workshop-btn",
            href: `/${locale}/academy${launch && next ? "?mission=" + next : ""}`,
          },
          t("ورشة الشركة", "Company workshop"),
        ),
        level.status === "locked" &&
          h(
            "button",
            {
              type: "button",
              className: "bw-expand",
              onClick: () =>
                selectPlot(
                  plots.find((p) => p.level.status === "current")?.id ??
                    plots[0].id,
                ),
            },
            t("ارجع للمهمة الحالية", "Back to current task"),
          ),
        h(
          Link,
          {
            className: "v12-placement",
            href: `/${locale}/career-league/placement`,
          },
          t("حدد مستواك (اختياري)", "Optional placement"),
        ),
      ),
      h(
        "div",
        { className: "bw-legend" },
        h(
          "span",
          null,
          h("i", { className: "bw-gold-dot" }),
          t("الحالي", "Current"),
        ),
        h(
          "span",
          null,
          h("i", { className: "bw-green-dot" }),
          t("مكتمل", "Complete"),
        ),
        h(
          "span",
          null,
          h("i", { className: "bw-neutral-dot" }),
          t("مغلق", "Locked"),
        ),
      ),
    ),
    h(
      "div",
      { className: "bw-details" },
      h(
        "article",
        { className: "bw-task-card", id: taskId },
        h(
          "div",
          { className: "bw-task-heading" },
          h(
            "div",
            null,
            h(
              "small",
              null,
              t(
                `المستوى ${level.number} · ${selected.name.ar}`,
                `Level ${level.number} · ${selected.name.en}`,
              ),
            ),
            h("h2", null, level.title[locale]),
          ),
          h("bdi", { className: "bw-percent" }, `${selected.percent}%`),
        ),
        h(
          "div",
          {
            className: "bw-meter",
            role: "progressbar",
            "aria-label": t("تقدم المبنى", "Building progress"),
            "aria-valuenow": selected.percent,
            "aria-valuemin": 0,
            "aria-valuemax": 100,
          },
          h("i", { style: { width: `${selected.percent}%` } }),
        ),
        h(
          "div",
          {
            className: "bw-phase",
            "data-new": celebration === selected.id,
            "aria-live": "polite",
          },
          h("div", {
            className:
              level.done && selected.id !== "foundations"
                ? "bw-phase-image bw-phase-finished"
                : "bw-phase-image",
            style: stage,
            "aria-hidden": true,
          }),
          h(
            "div",
            null,
            h(
              "small",
              null,
              celebration === selected.id
                ? t("إنجاز جديد! 🏗", "New construction! 🏗")
                : t("حالة البناء", "Construction status"),
            ),
            h(
              "strong",
              null,
              phase?.[locale] ??
                t("الأرض جاهزة للبداية", "Plot ready to start"),
            ),
            h(
              "span",
              null,
              t(
                `${level.earned} من ${level.total} مهمة`,
                `${level.earned} of ${level.total} missions`,
              ),
            ),
            !level.done &&
              h(
                "small",
                null,
                t(
                  "كل مهمة ناجحة تغير شكل المبنى",
                  "Each successful mission changes the building",
                ),
              ),
          ),
        ),
        !guest && !journey.setup.done
          ? h(
              Link,
              { className: "bw-cta", href: journey.setup.route },
              t("أكمل بياناتك", "Complete your details"),
            )
          : journey.fullProgramComplete && !guest
            ? h(
                Link,
                { className: "bw-cta", href: journey.nextRoute },
                t("راجع نتائج تعلمك", "Review learning outcomes"),
              )
            : launch
              ? h(
                  Link,
                  { className: "bw-cta", href: launch },
                  level.done
                    ? t("راجع مهام المبنى", "Review building missions")
                    : t("ابدأ المهمة التالية", "Start next mission"),
                )
              : h("p", { className: "bw-locked" }, level.statusReason[locale]),
        level.done &&
          nextPlot &&
          h(
            "button",
            {
              className: "bw-expand bw-next-building",
              type: "button",
              onClick: () => selectPlot(nextPlot.id),
            },
            t("انتقل لقطعة الأرض التالية ←", "Open the next plot →"),
          ),
        level.earned > 0 &&
          h(AchievementShare, { locale, achievement: shareBuilding }),
        h("p", { className: "bw-task-intro" }, level.description[locale]),
        h(
          "ol",
          {
            className: "bw-missions",
            "aria-label": t("المهام الداخلية", "Level missions"),
          },
          missionRows.map(({ id, index }) => {
            const done = level.completedMissionIds.includes(id);
            const url = constructionMissionRoute(level, id, locale, guest);
            const current = level.status === "current" && next === id;
            const row = [
              h(
                "span",
                { className: "bw-task-number", key: "n" },
                done ? "✓" : index + 1,
              ),
              h("span", { key: "title" }, constructionMissionTitle(id, locale)),
              h(
                "small",
                { key: "state" },
                done
                  ? t("مكتملة", "Complete")
                  : current
                    ? t("التالية", "Next")
                    : t("مغلقة", "Locked"),
              ),
            ];
            return h(
              "li",
              { key: id, "data-done": done, "data-next": current },
              url && (guest || journey.setup.done)
                ? h(Link, { href: url }, ...row)
                : h("div", null, ...row),
              done &&
                h(AchievementShare, {
                  locale,
                  achievement: {
                    ...shareBuilding,
                    kind: "mission",
                    title: {
                      ar: constructionMissionTitle(id, "ar"),
                      en: constructionMissionTitle(id, "en"),
                    },
                    detail: selected.name,
                  },
                }),
            );
          }),
        ),
        level.total > 5 &&
          h(
            "button",
            {
              className: "bw-expand",
              type: "button",
              onClick: () => setAllMissions((value) => !value),
              "aria-expanded": allMissions,
            },
            allMissions
              ? t("عرض المهام القريبة", "Show nearby missions")
              : t(
                  `عرض كل الـ${level.total} مهمة`,
                  `Show all ${level.total} missions`,
                ),
          ),
        ref &&
          h(
            "p",
            { className: "bw-reference" },
            t("مرجع تعلّم مرتبط: ", "Related learning reference: "),
            h(
              "a",
              { href: ref.url, target: "_blank", rel: "noreferrer" },
              ref.label,
            ),
            h(
              "small",
              null,
              t(
                "مرجع للموضوع، وليس شهادة أو اعتمادًا.",
                "Topic reference, not a credential.",
              ),
            ),
          ),
      ),
      h(
        "aside",
        { className: "bw-career" },
        h("h2", null, t("مهاراتك بتبني مستقبلك", "Skills build your future")),
        h(
          "p",
          null,
          t(
            "التقدم يبني الشركة؛ الأدلة المقبولة وحدها تحدّث ملفك المهني والـCV.",
            "Progress builds the company; eligible evidence updates your career profile and CV.",
          ),
        ),
        guest
          ? h(
              "p",
              { className: "bw-guest-note" },
              t(
                "تدريب الزائر محفوظ هنا على المتصفح، ولا يُنقل تلقائيًا إلى سجل الحساب أو السيرة المعتمدة على الخادم.",
                "Guest practice stays in this browser and does not automatically enter account evidence or the server CV.",
              ),
            )
          : owner
            ? h(AccountCareerData, {
                owner,
                locale,
                children: ({ passport }: AccountCareerProjection) =>
                  skillsPanel(passport),
              })
            : null,
        h(
          "nav",
          {
            className: "bw-career-links",
            "aria-label": t("ملفي المهني", "Career profile"),
          },
          h(
            Link,
            { href: `/${locale}/career-profile/skills` },
            t("جواز المهارات", "Skill Passport"),
          ),
          h(
            Link,
            { href: `/${locale}/career-profile/cv` },
            t("السيرة الذاتية", "English CV"),
          ),
          !guest &&
            journey.outcomes
              .filter((outcome) => !["skills", "cv"].includes(outcome.id))
              .map((outcome) =>
                h(
                  Link,
                  { key: outcome.id, href: outcome.route },
                  outcome.title[locale],
                ),
              ),
          guest
            ? h(
                Link,
                {
                  href: `/${locale}/signup?next=${encodeURIComponent(`/${locale}/journey`)}`,
                },
                t(
                  "احفظ التعلم القادم على حساب",
                  "Save future work to an account",
                ),
              )
            : null,
        ),
        h(
          "small",
          { className: "bw-privacy" },
          t(
            "المشروعات تدريبية وليست خبرة توظيف. المشاركة تخضع لإعدادات الخصوصية.",
            "Projects are training, not employment. Sharing follows privacy settings.",
          ),
        ),
      ),
    ),
  );
}
