"use client";
import Link from "next/link";
import { AuthCTA } from "@/components/cloud/auth-cta";
import {
  Building2,
  CircleUserRound,
  FileSpreadsheet,
  Gamepad2,
  Globe2,
  Home,
  Menu,
  Route,
  Settings,
  ShieldCheck,
  Trophy,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-provider";
import type { Locale } from "@/types";
import { useStudentJourney } from "@/components/student/student-journey";

export function PlatformNav({
  locale,
  marketing = false,
}: {
  locale: Locale;
  marketing?: boolean;
}) {
  const ar = locale === "ar",
    path = usePathname(),
    [open, setOpen] = useState(false);
  const guided = Boolean(useStudentJourney());
  const main: [string, LucideIcon, string, string][] = guided
    ? [
        ["/journey", Home, "رحلة التدريب", "Training journey"],
        ["/game/student", Gamepad2, "مكتب التدريب", "Training desk"],
        ["/competition", Trophy, "المنافسة", "Competition"],
        ["/career-profile/skills", ShieldCheck, "مهاراتي", "My skills"],
        ["/career-profile", CircleUserRound, "ملفي المهني", "Career profile"],
        ["/account", Settings, "الحساب", "Account"],
      ]
    : [
        ["", Home, "رحلتي", "My journey"],
        ["/game", Gamepad2, "التدريب العملي", "Practical training"],
        ["/competition", Trophy, "المنافسة", "Competition"],
        ["/career-profile/skills", ShieldCheck, "مهاراتي", "My skills"],
        ["/career-profile", CircleUserRound, "ملفي المهني", "Career profile"],
        ["/account", Settings, "الحساب", "Account"],
      ];
  const items: [string, LucideIcon, string, string][] = marketing
    ? [
        [`/${locale}`, Home, "الرئيسية", "Home"],
        ["#features", Workflow, "المميزات", "Features"],
        ["#journey", Route, "الرحلة التدريبية", "Training journey"],
        [`/${locale}/competition`, Trophy, "المنافسة", "Competition"],
        [`/${locale}/bootcamp/excel-foundations`, FileSpreadsheet, "Excel Lab", "Excel Lab"],
        [`/${locale}/career-profile`, CircleUserRound, "الملف المهني", "Career profile"],
        ["#employer-discovery", Building2, "للشركات", "For companies"],
      ]
    : main.map(([route, Icon, a, e]) => [`/${locale}${route}`, Icon, a, e]);
  return (
    <header className={`platform-nav ${marketing ? "marketing-nav" : ""}`}>
      <Link className="platform-brand" href={`/${locale}`}>
        <i>▂▅▇</i>
        <span>
          <b>Debit & Credit</b>
          <small>by Money Coder</small>
        </span>
      </Link>
      <nav className={open ? "open" : ""} id={marketing ? "landing-navigation" : undefined}
        aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}
        onKeyDown={marketing ? (event) => {
          if (event.key === "Escape" && open) {
            setOpen(false);
            document.getElementById("landing-menu-toggle")?.focus();
          }
        } : undefined}>
        {items.map(([href, Icon, a, e]) => (
          <Link
            key={`${String(href)}-${e}`}
            className={path === href || (guided && href === `/${locale}/journey` && path === `/${locale}`) ? "active" : ""}
            href={String(href)}
            onClick={() => setOpen(false)}
          >
            {!marketing && <Icon />}
            {ar ? a : e}
          </Link>
        ))}
        {!marketing && <ThemeToggle compact />}
        <Link
          className="platform-lang"
          href={`/${ar ? "en" : "ar"}${marketing ? "" : path.replace(/^\/(ar|en)/, "")}`}
        >
          {marketing && <Globe2 aria-hidden="true" />}
          {ar ? "EN" : "ع"}
        </Link>
        {marketing ? (
          <>
            <Link className="marketing-login" href={`/${locale}/login`}>
              <CircleUserRound aria-hidden="true" />
              {ar ? "تسجيل الدخول" : "Sign in"}
            </Link>
            <AuthCTA className="marketing-start" href={`/${locale}/journey`}>
              {ar
                ? "ابدأ رحلتك"
                : "Start your journey"}
            </AuthCTA>
          </>
        ) : null}
      </nav>
      <button
        className="platform-menu"
        id={marketing ? "landing-menu-toggle" : undefined}
        aria-controls={marketing ? "landing-navigation" : undefined}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        aria-label={open ? (ar ? "إغلاق" : "Close") : ar ? "القائمة" : "Menu"}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
