"use client";

import { createElement as h, useState, type CSSProperties } from "react";
import Link from "next/link";
import { AccountCareerData, type AccountCareerProjection } from "@/components/career/account-member-profile";
import { skillCatalog } from "@/lib/career/catalog";
import type { SkillResult } from "@/lib/career/model";
import {
  constructionPlan, constructionMissionTitle, constructionMissionRoute, constructionReference,
  type ConstructionJourney,
} from "@/lib/student/construction";
import type { Locale } from "@/types";
import "@/app/construction-world.css";

const copy = (locale: Locale, ar: string, en: string) => locale === "ar" ? ar : en;
const skillStatus = {
  unassessed: { ar: "غير مقيّمة", en: "Unassessed" },
  practiced: { ar: "تطبيق تدريبي", en: "Practiced" },
  demonstrated: { ar: "مثبتة بالأدلة", en: "Demonstrated" },
  verified: { ar: "موثقة", en: "Verified" },
};

export function ConstructionWorld({ locale, journey, guest = false, owner }: {
  locale: Locale; journey: ConstructionJourney; guest?: boolean; owner?: string;
}) {
  const t = (ar: string, en: string) => copy(locale, ar, en);
  const plots = constructionPlan(journey);
  const [selectedId, setSelected] = useState<string | null>(null);
  const selected = plots.find((plot) => plot.id === selectedId)
    ?? plots.find((plot) => plot.level.status === "current") ?? plots[plots.length - 1]!;
  const { level } = selected;
  const next = level.nextMissionId;
  const launch = next ? constructionMissionRoute(level, next, locale, guest)
    : constructionMissionRoute(level, level.missionIds[0] ?? "", locale, guest);
  const core = journey.authoritativeMissionProgress;
  const shift = journey.localPracticeProgress;
  const completed = plots.filter((plot) => plot.level.done).length;
  const ref = next ? constructionReference(next) : null;
  const skillsPanel = (passport: SkillResult[]) => {
    const learned = passport.filter((item) => item.status !== "unassessed");
    return h("div", { className: "bw-skills-list" },
      learned.length ? learned.slice(0, 4).map((item) =>
        h(Link, { href: `/${locale}/career-profile/skills/${item.skillId}`, key: item.skillId },
          h("span", { className: "bw-skill-tick", "aria-hidden": true }, "✓"),
          h("span", null, h("b", null, skillCatalog[item.skillId].label[locale]), h("small", null, skillStatus[item.status][locale]))
        )
      ) : h("p", null, t("أكمل مهمة مقبولة لتظهر أدلة المهارات المؤهلة.", "Complete an accepted task to see eligible skill evidence."))
    );
  };
  return h("section", { className: "bw-world", dir: locale === "ar" ? "rtl" : "ltr", "aria-labelledby": "bw-title", "data-construction-world": true },
    h("header", { className: "bw-header" },
      h("div", null, h("p", null, t("الموسم الأول · البداية", "Season 01 · The Beginning")), h("h1", { id: "bw-title" }, t("ابنِ شركتك", "Build your company"))),
      h("div", { className: "bw-count" },
        h("span", null, h("bdi", null, `${core.earned} / ${core.total}`), h("small", null, guest ? t("مهام أساسية · ممارسة محلية", "Core missions · local practice") : t("مهام أساسية مقبولة", "Accepted core missions"))),
        h("span", null, h("bdi", null, `${shift.earned} / ${shift.total}`), h("small", null, t("أول وردية · محلي", "First Shift · local"))),
        h("span", null, h("bdi", null, `${completed} / ${plots.length}`), h("small", null, t("مباني مكتملة", "Buildings completed")))
      )
    ),
    h("div", { className: "bw-scene" },
      h("div", { className: "bw-scenebadge" }, t("شركة ميزان للتجارة والخدمات", "Mizan Trading & Services")),
      h("div", { className: "bw-scene-caption" }, t("كل مهمة تنجح فيها تبني جزءًا من شركتك", "Each completed mission builds part of your company")),
      h("ol", { className: "bw-plots", "aria-label": t("مناطق البناء الثمانية", "Eight construction plots") },
        plots.map((plot) => {
          const current = plot.level.status === "current";
          const done = plot.level.done;
          const style = {
            "--bw-x": `${plot.x}%`, "--bw-y": `${plot.y}%`,
            "--bw-sprite-x": `${plot.col * 100 / 3}%`, "--bw-sprite-y": `${plot.row * 100}%`,
            "--bw-reveal": `${(1 - plot.fraction) * 74}%`,
          } as CSSProperties;
          return h("li", { key: plot.id, className: "bw-plot", style, "data-state": plot.level.status, "data-progress": plot.percent },
            h("button", {
              type: "button", className: "bw-site-button", onClick: () => setSelected(plot.id),
              "aria-pressed": selected.id === plot.id, "aria-current": current ? "step" : undefined,
              "aria-label": `${plot.level.number}. ${plot.level.title[locale]} — ${plot.percent}% — ${plot.level.statusReason[locale]}`
            },
              h("span", { className: "bw-parcel", "aria-hidden": true }),
              plot.fraction > 0 && h("span", { className: "bw-building", "aria-hidden": true }),
              plot.fraction > 0 && plot.fraction < 1 && h("span", { className: "bw-scaffolding", "aria-hidden": true }),
              h("span", { className: "bw-marker" }, done ? "✓" : plot.level.number),
              h("span", { className: "bw-map-label" }, plot.level.title[locale], h("small", null, `${plot.level.earned}/${plot.level.total}`))
            )
          );
        })
      ),
      h("div", { className: "bw-legend" },
        h("span", null, h("i", { className: "bw-gold-dot" }), t("الحالي", "Current")),
        h("span", null, h("i", { className: "bw-green-dot" }), t("مكتمل", "Complete")),
        h("span", null, h("i", { className: "bw-neutral-dot" }), t("مغلق", "Locked"))
      )
    ),
    h("div", { className: "bw-details" },
      h("article", { className: "bw-task-card" },
        h("div", { className: "bw-task-heading" },
          h("div", null, h("small", null, t(`المستوى ${level.number} · ${selected.name.ar}`, `Level ${level.number} · ${selected.name.en}`)), h("h2", null, level.title[locale])),
          h("bdi", { className: "bw-percent" }, `${selected.percent}%`)),
        h("div", { className: "bw-meter", role: "progressbar", "aria-label": t("تقدم المبنى", "Building progress"), "aria-valuenow": selected.percent, "aria-valuemin": 0, "aria-valuemax": 100 }, h("i", { style: { width: `${selected.percent}%` } })),
        h("p", { className: "bw-task-intro" }, level.description[locale]),
        h("ol", { className: "bw-missions", "aria-label": t("المهام الداخلية", "Level missions") },
          level.missionIds.map((id, index) => {
            const done = level.completedMissionIds.includes(id);
            const url = constructionMissionRoute(level, id, locale, guest);
            const current = level.status === "current" && next === id;
            const row = [
              h("span", { className: "bw-task-number", key: "n" }, done ? "✓" : index + 1),
              h("span", { key: "title" }, constructionMissionTitle(id, locale)),
              h("small", { key: "state" }, done ? t("مكتملة", "Complete") : current ? t("التالية", "Next") : t("مغلقة", "Locked")),
            ];
            return h("li", { key: id, "data-done": done, "data-next": current },
              url && (guest || journey.setup.done) ? h(Link, { href: url }, ...row) : h("div", null, ...row));
          })),
        ref && h("p", { className: "bw-reference" },
          t("مرجع تعلّم مرتبط: ", "Related learning reference: "),
          h("a", { href: ref.url, target: "_blank", rel: "noreferrer" }, ref.label),
          h("small", null, t("مرجع للموضوع، وليس شهادة أو اعتمادًا.", "Topic reference, not a credential."))),
        !guest && !journey.setup.done
          ? h(Link, { className: "bw-cta", href: journey.setup.route }, t("أكمل بياناتك", "Complete your details"))
          : journey.fullProgramComplete && !guest ? h(Link, { className: "bw-cta", href: journey.nextRoute }, t("راجع نتائج تعلمك", "Review learning outcomes"))
          : launch ? h(Link, { className: "bw-cta", href: launch }, level.done ? t("راجع مهام المبنى", "Review building missions") : t("ابدأ المهمة التالية", "Start next mission"))
            : h("p", { className: "bw-locked" }, level.statusReason[locale])
      ),
      h("aside", { className: "bw-career" },
        h("h2", null, t("مهاراتك بتبني مستقبلك", "Skills build your future")),
        h("p", null, t("التقدم يبني الشركة؛ الأدلة المقبولة وحدها تحدّث ملفك المهني والـCV.", "Progress builds the company; eligible evidence updates your career profile and CV.")),
        guest ? h("p", { className: "bw-guest-note" }, t("تدريب الزائر محفوظ هنا على المتصفح، ولا يُنقل تلقائيًا إلى سجل الحساب أو السيرة المعتمدة على الخادم.", "Guest practice stays in this browser and does not automatically enter account evidence or the server CV."))
          : owner ? h(AccountCareerData, { owner, locale, children: ({ passport }: AccountCareerProjection) => skillsPanel(passport) }) : null,
        h("nav", { className: "bw-career-links", "aria-label": t("ملفي المهني", "Career profile") },
          h(Link, { href: `/${locale}/career-profile/skills` }, t("جواز المهارات", "Skill Passport")),
          h(Link, { href: `/${locale}/career-profile/cv` }, t("السيرة الذاتية", "English CV")),
          !guest && journey.outcomes.filter((outcome) => !["skills", "cv"].includes(outcome.id)).map((outcome) =>
            h(Link, { key: outcome.id, href: outcome.route }, outcome.title[locale])),
          guest ? h(Link, { href: `/${locale}/signup?next=${encodeURIComponent(`/${locale}/journey`)}` }, t("احفظ التعلم القادم على حساب", "Save future work to an account")) : null
        ),
        h("small", { className: "bw-privacy" }, t("المشروعات تدريبية وليست خبرة توظيف. المشاركة تخضع لإعدادات الخصوصية.", "Projects are training, not employment. Sharing follows privacy settings."))
      )
    )
  );
}
