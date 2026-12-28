"use client";

import Link from "next/link";
import {
  Building2, CircleUserRound, FileSpreadsheet, Globe2, GraduationCap,
  Home, Menu, Route, Trophy, Workflow, X,
} from "lucide-react";
import { useId, useState } from "react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-provider";
import { useCloudIdentity } from "@/components/cloud/session-boundary";
import { activityLocation, primarySections, sectionFor } from "@/lib/platform/student-navigation";
import type { ConstructionJourney } from "@/lib/student/construction";
import type { Locale } from "@/types";

const sectionIcons = { home: Home, journey: Route, practice: GraduationCap, competition: Trophy, career: CircleUserRound };

export function ActivityLanguageLink({ locale }: { locale: Locale }) {
  const path = usePathname() || `/${locale}`;
  const other = locale === "ar" ? "en" : "ar";
  return <a
    className="platform-lang"
    href={path.replace(/^\/(ar|en)/, `/${other}`)}
    hrefLang={other}
    aria-label={other === "en" ? "Switch to English" : "التحويل إلى العربية"}
    onClick={(event) => {
      event.preventDefault();
      const { pathname, searchParams, hash } = new URL(window.location.href);
      window.location.assign(activityLocation(pathname, searchParams, other, hash));
    }}
  >{other === "en" ? "EN" : "ع"}</a>;
}

export function PlatformNav({ locale, marketing = false, gameHeader = false, journey }: { locale: Locale; marketing?: boolean; gameHeader?: boolean; journey?: ConstructionJourney }) {
  const ar = locale === "ar";
  const path = usePathname() || `/${locale}`;
  const active = sectionFor(path);
  const identity = useCloudIdentity();
  const [open, setOpen] = useState(false);
  const navigationId = useId();
  const toggleId = useId();
  const items = marketing ? [
    { href: `/${locale}/landing`, Icon: Home, label: ar ? "الرئيسية" : "Home", current: true },
    { href: "#features", Icon: Workflow, label: ar ? "المميزات" : "Features" },
    { href: "#journey", Icon: Route, label: ar ? "الرحلة التدريبية" : "Training journey" },
    { href: `/${locale}/competition`, Icon: Trophy, label: ar ? "المنافسة" : "Competition" },
    { href: `/${locale}/bootcamp/excel-foundations`, Icon: FileSpreadsheet, label: "Excel Lab" },
    { href: `/${locale}/career-profile`, Icon: CircleUserRound, label: ar ? "الملف المهني" : "Career profile" },
    { href: "#employer-discovery", Icon: Building2, label: ar ? "للشركات" : "For companies" },
  ] : primarySections.map(({ id, path, label }) => ({
    href: `/${locale}${path}`, Icon: sectionIcons[id], label: journey && !ar && id === "career" ? "My career profile" : label[locale], current: active === id,
  }));
  return (
    <header className={`platform-nav ${marketing ? "marketing-nav" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          document.getElementById(marketing ? "landing-menu-toggle" : toggleId)?.focus();
        }
      }}>
      <Link className="platform-brand" href={`/${locale}${marketing || !identity ? "/landing" : "/journey"}`}>
        {marketing ? <i>▂▅▇</i> : <i className="ag-brand-bars" aria-hidden="true"><span /><span /><span /></i>}
        <span><b>Debit & Credit</b><small>by Money Coder</small></span>
      </Link>
      {journey && (
        <div className="bw-count" dir={ar ? "rtl" : "ltr"}>
          <span>
            <bdi>{journey.authoritativeMissionProgress.earned} / {journey.authoritativeMissionProgress.total}</bdi>
            <small>{ar ? "مهام" : identity ? "Accepted core missions" : "Tasks"}</small>
          </span>
          <span>
            <bdi>{journey.learningStages.filter(level => level.done).length} / {journey.learningStages.length}</bdi>
            <small>{ar ? "مبانٍ" : "Buildings"}</small>
          </span>
          <span>
            <bdi>{journey.localPracticeProgress.earned} / {journey.localPracticeProgress.total}</bdi>
            <small>{ar ? "أول وردية · محلي" : "First Shift · local"}</small>
          </span>
        </div>
      )}
      <nav className={open ? "open" : ""} id={marketing ? "landing-navigation" : navigationId}
        aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
        {items.map(({ href, Icon, label, current }) => (
          <Link key={href} className={current ? "active" : ""} aria-current={current ? "page" : undefined}
            href={href} onClick={() => setOpen(false)}>
            {!marketing && <Icon aria-hidden="true" />}{label}
          </Link>
        ))}
        {marketing && <>
          <Link className="platform-lang" href={`/${ar ? "en" : "ar"}/landing`}><Globe2 aria-hidden="true" />{ar ? "EN" : "ع"}</Link>
          <Link className="marketing-login" href={`/${locale}/login`}>
            <CircleUserRound aria-hidden="true" />{ar ? "تسجيل الدخول" : "Sign in"}
          </Link>
          <Link className="marketing-start" href={`/${locale}/journey`}>
            {ar ? "ابدأ أول مهمة محاسبية" : "Start Your First Accounting Mission"}
          </Link>
        </>}
      </nav>
      {!marketing && <div className="platform-utilities">
        <Link href={identity ? `/${locale}/account` : `/${locale}/login?next=${encodeURIComponent(path)}`}
          aria-label={identity ? (ar ? "إعدادات الحساب والخصوصية" : "Account and privacy settings") : (ar ? "تسجيل الدخول" : "Sign in")}>
          <CircleUserRound aria-hidden="true" />
          {gameHeader && <span className="fg-header-account">{identity?.profile.displayName ?? (ar ? "وضع الضيف" : "Guest mode")}</span>}
        </Link>
        <ThemeToggle compact />
        <ActivityLanguageLink locale={locale} />
      </div>}
      <button className="platform-menu" id={marketing ? "landing-menu-toggle" : toggleId}
        aria-controls={marketing ? "landing-navigation" : navigationId} aria-expanded={open}
        onClick={() => setOpen(!open)}
        aria-label={open ? (ar ? "إغلاق" : "Close") : ar ? "القائمة" : "Menu"}>
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
