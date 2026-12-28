"use client";

import {
  createElement as h,
  useState,
  useEffect,
  useId,
  type ReactNode,
  type CSSProperties,
  type ChangeEvent,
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
  buildingPhase,
  buildingStyle,
} from "@/lib/student/construction-visual";
import "@/app/construction-world.css";
import "@/app/company-v12.css";
import "@/app/construction-campus.css";
import { campusLotStyle, campusMinZoom, campusMaxZoom, campusFocusZoom } from "@/lib/student/construction-campus-layout";
import { AchievementShare } from "./achievement-share";
import { ConstructionArtwork } from "./construction-artwork";

const copy = (locale: Locale, ar: string, en: string) =>
  locale === "ar" ? ar : en;
const skillStatus = {
  unassessed: { ar: "غير مقيّمة", en: "Unassessed" },
  practiced: { ar: "تطبيق تدريبي", en: "Practiced" },
  demonstrated: { ar: "مثبتة بالأدلة", en: "Demonstrated" },
  verified: { ar: "موثقة", en: "Verified" },
};

export function ConstructionWorld({
  locale,
  journey,
  guest = false,
  owner,
  extraActions,
}: {
  locale: Locale;
  journey: ConstructionJourney;
  guest?: boolean;
  owner?: string;
  extraActions?: ReactNode;
}) {
  const t = (ar: string, en: string) => copy(locale, ar, en);
  const plots = constructionPlan(journey);
  const [selectedId, setSelected] = useState<string | null>(null);
  const [allMissions, setAllMissions] = useState(false);
  const detailsId = useId();
  const detailsHeading = useId();
  const detailsDialog = () => document.getElementById(detailsId) as HTMLDialogElement | null;
  const openDetails = () => detailsDialog()?.showModal();
  const closeDetails = () => detailsDialog()?.close();
  const [celebration, setCelebration] = useState<string | null>(null);
  const [map, setMap] = useState<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(campusMinZoom);
  const selected =
    plots.find((plot) => plot.id === selectedId) ??
    plots.find((plot) => plot.level.status === "current") ??
    plots[plots.length - 1]!;
  const pan = (direction: number) =>
    map?.scrollBy({
      left: direction * map.clientWidth * 0.7,
      behavior: "smooth",
    });
  useEffect(() => {
    if (!map || typeof map.scrollBy !== "function") return;
    const centerPlot = () => {
      if (zoom === campusMinZoom) {
        map.scrollBy({ left: -map.scrollLeft, top: -map.scrollTop, behavior: "instant" });
        return;
      }
      const plot = map.querySelector<HTMLElement>('.bw-site-button[aria-pressed="true"]');
      if (!plot) return;
      const bounds = plot.getBoundingClientRect();
      const view = map.getBoundingClientRect();
      map.scrollBy({
        left: bounds.left + bounds.width / 2 - view.left -
          view.width / 2,
        top: bounds.top + bounds.height / 2 - view.top - view.height / 2,
        behavior: "instant",
      });
    };
    centerPlot();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(centerPlot);
    observer.observe(map);
    return () => observer.disconnect();
  }, [map, zoom, selected.id]);
  // Size the desktop scene from its actual position, not an assumed header
  // height. A wrapped nav or browser zoom must not turn desktop into mobile.
  useEffect(() => {
    const scene = map?.closest<HTMLElement>(".dc-campus-scene");
    if (!scene) return;
    const fit = () => {
      const top = scene.getBoundingClientRect().top + window.scrollY;
      scene.style.setProperty(
        "--campus-scene-height",
        `${Math.max(0, document.documentElement.clientHeight - top)}px`,
      );
    };
    fit();
    window.addEventListener("resize", fit);
    const nav = document.querySelector(".platform-nav .bw-count")?.closest(".platform-nav");
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
    if (nav) observer?.observe(nav);
    return () => {
      window.removeEventListener("resize", fit);
      observer?.disconnect();
      scene.style.removeProperty("--campus-scene-height");
    };
  }, [map]);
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
  const { level } = selected;

  const phase = buildingPhase(level.number, level.earned, level.total);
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
    buildingNumber: level.number,
  };

  const stage = buildingStyle(level.number, level.earned, level.total);
  const skillsPanel = (passport: SkillResult[]) => {
    const learned = passport.filter((item) => item.status !== "unassessed");
    return h(
      "div",
      { className: "bw-skills-list" },
      learned.length
        ? learned.slice(0, 4).map((item) =>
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
      className: "bw-world dc-campus",
      dir: locale === "ar" ? "rtl" : "ltr",
      "aria-labelledby": "bw-title",
      "data-construction-world": true,
    },
    h("h1", { id: "bw-title", className: "sr-only" }, t("شركتي", "My company")),
    h(
      "div",
      { className: "bw-scene dc-campus-scene", "data-zoomed": zoom > campusMinZoom },
      h(
        "div",
        { className: "v12-zoom", dir: "ltr" },
        h(
          "button",
          {
            type: "button",
            "aria-label": t("يسار", "Pan left"),
            className: "dc-campus-pan",
            disabled: zoom <= campusMinZoom,
            onClick: () => pan(-1),
          },
          h(ArrowLeft),
        ),
        h(
          "button",
          {
            type: "button",
            "aria-label": t("تصغير الخريطة", "Zoom out"),
            disabled: zoom <= campusMinZoom,
            onClick: () => setZoom((value) => Math.max(campusMinZoom, value - 0.25)),
          },
          h(Minus),
        ),
        h(
          "button",
          {
            type: "button",
            "aria-label": t("تكبير الخريطة", "Zoom in"),
            disabled: zoom >= campusMaxZoom,
            onClick: () => setZoom((value) => Math.min(campusMaxZoom, value + 0.25)),
          },
          h(Plus),
        ),
        h(
          "button",
          {
            type: "button",
            "aria-label": t("يمين", "Pan right"),
            className: "dc-campus-pan",
            disabled: zoom <= campusMinZoom,
            onClick: () => pan(1),
          },
          h(ArrowRight),
        ),
        zoom > campusMinZoom &&
          h("button", {
            type: "button", className: "dc-campus-reset",
            onClick: () => setZoom(campusMinZoom),
            "aria-label": t("عرض الخريطة كاملة", "Show full map"),
          }, t("عرض الكل", "Full map")),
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
              const step = plot.level.earned;
              const style = campusLotStyle(plot.level.number) as CSSProperties;
              return h(
                "li",
                {
                  key: plot.id,
                  className: "bw-plot",
                  style,
                  "data-plot": plot.id,
                  "data-campus-row": plot.level.number <= 4 ? "front" : "rear",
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
                    h(ConstructionArtwork, {
                      key: step,
                      number: plot.level.number,
                      earned: plot.level.earned,
                      total: plot.level.total,
                      className: "bw-building bw-building-stage",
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
                    { className: "dc-campus-pin" },
                    h("span", { className: "bw-marker" }, plot.level.number),
                    h(
                      "span",
                      { className: "bw-map-label" },
                      plot.level.number === 8
                        ? t("أول وردية", "First Shift")
                        : plot.level.title[locale],
                    ),
                  ),
                ),
              );
            }),
          ),
        ),
      ),
      h(
        "div",
        { className: "dc-campus-chooser" },
        h("select", {
          value: selected.id,
          "aria-label": t("اختر مرحلة الشركة", "Choose a company stage"),
          onChange: (event: ChangeEvent<HTMLSelectElement>) => selectPlot(event.target.value),
        }, plots.map((plot) => h("option", { value: plot.id, key: plot.id },
          `${plot.level.number}. ${plot.level.number === 8 ? t("أول وردية", "First Shift") : plot.level.title[locale]}`))),
        h("button", {
          type: "button",
          onClick: () => setZoom(campusFocusZoom(map?.clientWidth ?? 390)),
          "aria-label": t("ركز على المرحلة المختارة", "Focus selected plot"),
        }, t("ركز على المرحلة", "Focus plot")),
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
        h(
          "div",
          { className: "v124-dock-progress" },
          h("span", null, t("تقدم المبنى", "Building progress")),
          h("bdi", null, level.earned + "/" + level.total),
          h("progress", {
            max: Math.max(1, level.total),
            value: level.earned,
            "aria-label": t("تقدم المبنى", "Building progress"),
          }),
        ),
        !guest && !journey.setup.done
          ? h(Link, { className: "bw-cta", href: journey.setup.route },
              t("أكمل بياناتك", "Complete your details"))
          : journey.fullProgramComplete && !guest
            ? h(Link, { className: "bw-cta", href: journey.nextRoute },
                t("راجع نتائج تعلمك", "Review learning outcomes"))
            : launch
              ? h(Link, { className: "bw-cta", href: launch },
                  level.done
                    ? t("راجع المهام", "Review missions")
                    : t("ابدأ المهمة", "Start mission"))
              : h("button", {
                  className: "bw-cta", type: "button",
                  onClick: () => selectPlot(
                    plots.find((p) => p.level.status === "current")?.id ?? plots[0].id,
                  ),
                }, t("ارجع للمهمة الحالية", "Back to current task")),
        h(
          "div",
          { className: "dc-campus-dock-actions" },
          h("button", {
            className: "dc-campus-details-button", type: "button",
            "aria-haspopup": "dialog", "aria-controls": detailsId,
            onClick: openDetails,
          }, t("مهام المرحلة", "Stage missions")),
          h(Link, {
            className: "v12-workshop-btn",
            href: `/${locale}/academy${launch && next ? "?mission=" + next : ""}`,
          }, t("ورشة الشركة", "Workshop")),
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
      "dialog",
      {
        id: detailsId, className: "dc-campus-details-dialog",
        "aria-labelledby": detailsHeading,
      },
      h(
        "header", { className: "dc-campus-details-header" },
        h("h2", { id: detailsHeading }, t("تفاصيل المرحلة", "Stage details")),
        h("button", { type: "button", onClick: closeDetails,
          "aria-label": t("إغلاق", "Close") }, "×"),
      ),
      h(
      "div",
      { className: "bw-details" },
      h(
        "article",
        { className: "bw-task-card" },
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
            className: "bw-phase-image",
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
              onClick: () => { selectPlot(nextPlot.id); closeDetails(); },
            },
            t("انتقل لقطعة الأرض التالية ←", "Open the next plot →"),
          ),
        level.earned > 0 &&
          h(AchievementShare, {
            key: selected.id,
            locale,
            achievement: shareBuilding,
          }),
        h("p", { className: "bw-task-intro" }, level.description[locale]),
        h(Link, {
          className: "dc-campus-placement",
          href: `/${locale}/career-league/placement`,
        }, t("حدد مستواك (اختياري)", "Optional placement")),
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
      extraActions && h("div", { className: "dc-campus-extra-actions" }, extraActions),
    ),
  );
}
