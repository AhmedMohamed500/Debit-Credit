"use client";
import Link from "next/link";
import { FileText, ShieldCheck, UserRound } from "lucide-react";
import { PlatformNav } from "@/components/platform/platform-nav";
import type { ReactNode } from "react";
import type { Locale } from "@/types";
import "@/app/company-v12.css";
type Section = "dashboard" | "cv" | "skills" | "edit";
export function ApprovedCareerShell({
  locale,
  section,
  children,
}: {
  locale: Locale;
  section: Section;
  children: ReactNode;
}) {
  const ar = locale === "ar",
    base = `/${locale}/career-profile`,
    t = (a: string, e: string) => (ar ? a : e);
  const tabs = [
    {
      href: base + "/skills",
      label: t("رحلة إنجازاتي", "My achievements"),
      Icon: ShieldCheck,
      active: section === "skills",
    },
    {
      href: base + "/cv",
      label: t("سيرتي الذاتية", "My CV"),
      Icon: FileText,
      active: section === "cv",
    },
    {
      href: base,
      label: t("الملف والمشاركة", "Profile & sharing"),
      Icon: UserRound,
      active: section === "dashboard" || section === "edit",
    },
  ];
  return (
    <div
      className="career-approved career-v12"
      data-career-section={section}
      dir={ar ? "rtl" : "ltr"}
    >
      <PlatformNav locale={locale} />
      <div className="career-approved-stage">
        <div className="career-approved-main">
          <nav
            className="career-approved-tabs"
            aria-label={t("الملف المهني", "Career profile")}
          >
            {tabs.map(({ href, label, Icon, active }) => (
              <Link
                href={href}
                key={href}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={19} aria-hidden /> {label}
              </Link>
            ))}
          </nav>
          <div className="career-approved-body">{children}</div>
        </div>
      </div>
    </div>
  );
}
