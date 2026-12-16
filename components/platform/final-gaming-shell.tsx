import Link from "next/link";
import { BarChart3, BookOpen, BriefcaseBusiness, FileSpreadsheet, FlaskConical, Gamepad2, Home, Landmark, Route, Trophy } from "lucide-react";
import { primarySections } from "@/lib/platform/student-navigation";
import type { Locale } from "@/types";
import "@/app/final-gaming.css";

const icons = { home: Home, journey: Route, practice: Gamepad2, competition: Trophy, career: BriefcaseBusiness };

export function GamingRail({ locale, section }: { locale: Locale; section: "home" | "practice" }) {
  return <aside className="fg-rail">
    <nav aria-label={locale === "ar" ? "وجهات الطالب" : "Student destinations"}>
      {primarySections.map(({ id, path, label }) => {
        const Icon = icons[id];
        return <Link key={id} href={`/${locale}${path}`} aria-current={section === id ? "page" : undefined}>
          <Icon aria-hidden />{label[locale]}
        </Link>;
      })}
    </nav>
    {section === "home" ? <Link className="fg-rail-art fg-season" href={`/${locale}/journey`}>
      <small lang="en">Season 01</small><strong>{locale === "ar" ? "البداية" : "The Beginning"}</strong>
      <span>{locale === "ar" ? "أساسيات المحاسبة والتطبيق العملي" : "Accounting foundations and practical work"}</span>
    </Link> : <Link className="fg-rail-art fg-city-link" href={`/${locale}/account-guide?view=city`}>
      <Landmark aria-hidden /><strong>{locale === "ar" ? "مدينة الحسابات" : "Account City"}</strong>
    </Link>}
  </aside>;
}

export const gamingShortcuts = [
  ["/account-guide", Landmark, "مدينة الحسابات", "Account City", "استكشف الدليل وجرّب التمارين", "Explore the chart and practice", "blue"],
  ["/academy#decision-lab", FlaskConical, "معمل القرارات", "Decision Lab", "حل حالات وراجع المستندات", "Solve cases and inspect evidence", "purple"],
  ["/bootcamp/excel-foundations", FileSpreadsheet, "معمل Excel", "Excel Lab", "طبّق المحاسبة على جداول البيانات", "Practice accounting in spreadsheets", "green"],
  ["/competition", Trophy, "المنافسات", "Competition", "تحديات فردية وترتيب رسمي", "Individual challenges and standings", "gold"],
  ["/career-profile", BriefcaseBusiness, "ملفي المهني", "Career Profile", "مهاراتي وأعمالي والسيرة الذاتية", "Skills, work and CV", "plum"],
] as const;

export const journeyIcons = [BookOpen, FileSpreadsheet, BookOpen, Landmark, BarChart3, BarChart3, FlaskConical, BriefcaseBusiness] as const;
