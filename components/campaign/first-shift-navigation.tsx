import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { PlatformNav } from "@/components/platform/platform-nav";
import type { Locale } from "@/types";
import "@/app/first-day-entry.css";

export function FirstShiftNavigation({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  return <>
    <PlatformNav locale={locale} />
    <header className="shift-navigation" dir={ar ? "rtl" : "ltr"}>
      <nav className="shift-breadcrumb" aria-label={say("Learning path", "مسار التعلم")}>
        <Link href={`/${locale}/journey`}>{say("My Journey", "رحلتي")}</Link>
        <ChevronRight aria-hidden />
        <span aria-current="page">{say("First Shift", "أول وردية")}</span>
        <Link href={`/${locale}/account-guide?return=first-day`}><BookOpen size={17} aria-hidden />{say("Account guide", "دليل الحسابات")}</Link>
      </nav>
    </header>
  </>;
}
