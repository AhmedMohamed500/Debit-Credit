import Link from "next/link";
import { BookOpenCheck, Building2, Calculator, FileText, GraduationCap, Landmark, Scale } from "lucide-react";
import type { Locale } from "@/types";
import { PlatformNav } from "./platform-nav";
import { AccountingWorkbench } from "@/components/academy/accounting-workbench";
import { AccountLifecycle } from "@/components/academy/account-lifecycle";
import { workbenchCases } from "@/lib/accounting/workbench";
import { academyPracticeLessons } from "@/lib/accounting/academy-lessons";
import { lifecycles } from "@/lib/accounting/lifecycle-cases";
import { academyCourses, academyLessonCount } from "@/data/academy";
import { accountLearningGuide } from "@/data/account-learning-guide";
import "@/app/account-city-practice.css";

export function AcademyPlatform({ locale, embedded = false }: { locale: Locale; embedded?: boolean }) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => (ar ? arabic : en);
  const catalog = [
    [say("Accounting knowledge", "المعرفة المحاسبية"), BookOpenCheck, [
      ["/account-guide", say("Account City", "مدينة الحسابات"), say(`Search ${accountLearningGuide.length} accounts and compare related accounts and references.`, `ابحث في ${accountLearningGuide.length} حسابًا وقارن الحسابات المرتبطة ومراجعها.`)],
      ["#lessons", say("Academy lessons", "دروس الأكاديمية"), say("Short lessons with examples and an exercise.", "دروس قصيرة بأمثلة وتمرين تطبيقي.")],
    ]],
    [say("Accounting labs", "المعامل المحاسبية"), Scale, [
      ["#decision-lab", say("Decision Lab", "معمل القرار"), say("Inspect evidence and choose the accounting treatment.", "افحص الأدلة واختر المعالجة المحاسبية.")],
      ["#account-lifecycle", say("Account Lifecycle", "دورة حياة الحساب"), say("Follow entries and balances through related events.", "تابع القيود والأرصدة عبر أحداث مترابطة.")],
      ["/bootcamp/excel-foundations", say("Excel Accounting Lab", "معمل Excel المحاسبي"), say("Build and check a worksheet in five stages.", "جهّز وراجع ورقة عمل في خمس مراحل.")],
      ["/game/bank-reconciliation", say("Bank Reconciliation", "التسوية البنكية"), say("Compare bank and book balances and account for differences.", "قارن رصيد البنك بالدفاتر وعالج الفروق.")],
      ["/money-flow", say("Money Flow", "حركة الأموال"), say("Trace the movement behind a transaction.", "تتبّع حركة الأموال في العملية.")],
    ]],
    [say("Practical work", "العمل التطبيقي"), FileText, [
      ["/campaign", say("Accounting Campaign", "الحملة المحاسبية"), say("Work through the existing company case files.", "اشتغل على ملفات الحالات في محاكاة الشركة.")],
      ["/detective", say("Accounting Detective", "التحقيق المحاسبي"), say("Investigate documents, detect errors and choose a correction.", "حقّق في المستندات واكتشف الأخطاء واختر التصحيح.")],
      ["/arena", say("Accounting Arcade", "تمارين المحاسبة السريعة"), say("Practise individual skills in short local exercises.", "درّب مهاراتك في تمارين محلية قصيرة.")],
      ["/challenges", say("Accounting Challenges", "التحديات المحاسبية"), say("Try document and journal challenges at your pace.", "جرّب تحديات المستندات والقيود بالسرعة المناسبة لك.")],
    ]],
  ] as const;
  const lessonIcons = [BookOpenCheck, Building2, FileText, Scale, Landmark, Calculator];
  return (
    <div className="platform-page academy-platform">
      {!embedded && <PlatformNav locale={locale} />}
      {!embedded && <header className="ag-section-banner ag-academy-banner">
        <h1><GraduationCap />{say("Practice Labs", "التدريب الحر")}</h1>
        <p>{say("Choose an optional exercise, or return to your next mission.", "اختار تدريبًا اختياريًا، أو ارجع لمهمتك التالية.")}{" "}
          <Link href={`/${locale}/journey`}>{say("My Journey", "رحلتي")}</Link></p>
      </header>}
      {!embedded && <section className="academy-catalog ag-practice-catalog" aria-label={say("Practice activities", "أنشطة التدريب الحر")}>
        <div>{catalog.map(([title, Icon, items]) => <article key={title}>
          <header><Icon aria-hidden /><h2>{title}</h2></header>
          <ul>{items.map(([path, name, description]) => <li key={path}>
            <Link href={path.startsWith("#") ? path : `/${locale}${path}`}>{name}</Link>
            <p>{description}</p>
          </li>)}</ul>
        </article>)}</div>
      </section>}
      <section className="ag-academy-selection" id="lessons">
        <div className="ag-academy-art"><b>{say("From foundations to practice", "من الأساسيات إلى التطبيق")}</b></div>
        <div>
          <header>
            <h2>{say("Practical lessons", "الدروس التطبيقية")} <bdi>{academyPracticeLessons.size}</bdi></h2>
            <p>{say(`Historical catalog: ${academyCourses.length} courses and ${academyLessonCount} lessons`,
              `الأرشيف التعليمي يضم ${academyCourses.length} دورات و${academyLessonCount} درسًا`)}</p>
          </header>
          <div className="ag-academy-lessons">
            {Array.from(academyPracticeLessons, ([path, content], index) => {
              const cycle = lifecycles.find((item) => item.id === content.cycle);
              const Icon = lessonIcons[index % lessonIcons.length];
              if (!cycle) return null;
              return <Link href={`/${locale}/academy/${path}`} key={path}>
                <Icon aria-hidden />
                <b>{cycle.title[locale]}</b>
              </Link>;
            })}
          </div>
        </div>
      </section>
      <section className="academy-foundation academy-decision-lab" id="decision-lab">
        <header className="ag-section-banner ag-decision-banner">
          <h2><Scale />{say("Accounting decision lab", "معمل القيود والقرار")}</h2>
          <p>{say(`Explore ${workbenchCases.length} training files, including standalone cases and lifecycle events.`, `استكشف ${workbenchCases.length} ملف تدريب، منها حالات مستقلة وأحداث ضمن دورات الحساب.`)}</p>
        </header>
        <AccountingWorkbench cases={workbenchCases} locale={locale} scope="academy" />
      </section>
      <section className="academy-foundation" id="account-lifecycle">
        <h2>{say("Account lifecycle simulator", "محاكي دورة الحساب")}</h2>
        <AccountLifecycle locale={locale} />
      </section>
    </div>
  );
}
