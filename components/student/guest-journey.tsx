"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { PlatformNav } from "@/components/platform/platform-nav";
import { BrowserBootcampRepository } from "@/lib/bootcamp/repository";
import { completedFirstShiftMissionIds } from "@/lib/campaign/first-shift-hub";
import { useGame } from "@/lib/campaign/store";
import { guestPracticeChanged, readGuestStatements, readGuestStudent } from "@/lib/student/guest-practice";
import { studentJourney } from "@/lib/student/journey";
import { bootcampMissions } from "@/lib/bootcamp/catalog";
import { statementMissions, statementMissionIds } from "@/lib/student/financial-statements";
import { transactions } from "@/lib/student/unit";
import type { Locale } from "@/types";
import "@/app/open-access.css";

const foundations = new BrowserBootcampRepository();
const subscribe = (callback: () => void) => {
  const unsubscribe = foundations.subscribe(callback);
  window.addEventListener(guestPracticeChanged, callback);
  return () => { unsubscribe(); window.removeEventListener(guestPracticeChanged, callback); };
};
const getSnapshot = () => JSON.stringify({
  foundationCompleted: foundations.get().completedMissionIds,
  accepted: readGuestStudent().accepted,
  statementAccepted: readGuestStatements(),
});
const initial = '{"foundationCompleted":[],"accepted":[],"statementAccepted":[]}';
const modules = [
  ["/bootcamp/excel-foundations", "Excel Accounting Lab", "معمل Excel المحاسبي"],
  ["/account-guide", "Account City", "مدينة الحسابات"],
  ["/academy", "Academy", "الأكاديمية"],
  ["/campaign", "Accounting campaign", "الحملة المحاسبية"],
  ["/detective", "Accounting detective", "التحقيق المحاسبي"],
  ["/money-flow", "Money Flow", "تتبّع حركة الأموال"],
  ["/arena", "Accounting arcade", "التدريب السريع"],
  ["/competition", "Competition practice", "تدريب المنافسة"],
  ["/game/bank-reconciliation", "Bank reconciliation", "التسوية البنكية"],
  ["/career-league/placement", "Placement assessment", "تحديد المستوى"],
  ["/career-league/promotion?practice=free", "Promotion assessment practice", "تدريب على تقييم الترقية"],
  ["/career-league/corporate-bridge?practice=free", "Corporate Bridge", "التدريب المؤسسي"],
  ["/career-profile", "Professional profile", "الملف المهني"],
  ["/career-profile/skills", "Skill Passport", "جواز المهارات"],
  ["/career-profile/cv", "English CV", "السيرة الذاتية"],
  ["/employers/demo", "Employer portal demo", "تجربة بوابة الشركات"],
] as const;

export function GuestJourney({ locale }: { locale: Locale }) {
  const progress = JSON.parse(useSyncExternalStore(subscribe, getSnapshot, () => initial)) as {
    foundationCompleted: string[]; accepted: string[]; statementAccepted: string[];
  };
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const { state, ready } = useGame();
  const journey = studentJourney({
    locale, personalComplete: true, pathname: `/${locale}/journey`, ...progress,
    shiftMissionIds: ready ? completedFirstShiftMissionIds(state) : [],
  });
  const current = journey.learningStages.find((level) => level.status === "current");
  return <>
    <PlatformNav locale={locale} />
    <main className="cloud-page open-access" data-guest-journey>
      <section className="cloud-card open-access-intro">
        <h1>{say("Your accounting journey", "رحلتك المحاسبية")}</h1>
        <p>{say("Train free in Season 01. This browser saves your guest practice. Clearing its data may remove it.",
          "اتدرّب مجانًا في الموسم الأول. تدريب الزائر محفوظ في المتصفح وقد يُفقد لو مسحت بياناته.")}</p>
        {current && <Link href={current.route}>{say("Continue to your next mission", "كمّل مهمتك التالية")} · {current.title[locale]}</Link>}
        <details>
          <summary>{say("Save future work to an account", "احفظ تقدمك القادم على حسابك")}</summary>
          <p>{say("Guest results stay on this browser as practice.", "نتائج الزائر تفضل على المتصفح كممارسة.")}</p>
          <Link href={`/${locale}/signup?next=${encodeURIComponent(`/${locale}/journey`)}`}>{say("Create account", "اعمل حساب")}</Link>
        </details>
      </section>
      <section className="cloud-card" id="free-practice">
        <h2>{say("Free practice by level", "تدريب حر حسب المستوى")}</h2>
        <ol>{journey.learningStages.map((level) => <li key={level.id}>
          <Link href={level.route.includes("?") ? `${level.route}&practice=free` : level.route}>
            {level.title[locale]}
          </Link> <bdi>{level.earned}/{level.total}</bdi>
        </li>)}</ol>
        <details><summary>{say("All foundations missions", "كل مهام الأساسيات")}</summary><ul>
          {bootcampMissions.map((mission) => <li key={mission.id}>
            <Link href={`/${locale}/bootcamp?mission=${mission.id}&practice=free`}>{mission.title[locale]}</Link>
          </li>)}
        </ul></details>
        <details><summary>{say("All journal exercises", "كل تمارين القيود")}</summary><ul>
          {transactions.map((transaction) => <li key={transaction.id}>
            <Link href={`/${locale}/game/student?focus=journal-${transaction.id}&practice=free`}>{transaction.title[locale]}</Link>
          </li>)}
          <li><Link href={`/${locale}/game/student?focus=worksheet&practice=free`}>{say("Review worksheet", "ورقة المراجعة")}</Link></li>
        </ul></details>
        <details><summary>{say("All financial statement exercises", "كل تمارين القوائم المالية")}</summary><ul>
          {statementMissionIds.map((id) => <li key={id}>
            <Link href={`/${locale}/bootcamp/financial-statements?mission=${id}&practice=free`}>{statementMissions[id].title[locale]}</Link>
          </li>)}
        </ul></details>
      </section>
      <section className="cloud-card">
        <h2>{say("Explore training and career tools", "استكشف التدريب وأدوات الكارير")}</h2>
        <ul>{modules.map(([path, en, arabic]) => <li key={path}>
          <Link href={`/${locale}${path}`}>{say(en, arabic)}</Link>
        </li>)}</ul>
      </section>
    </main>
  </>;
}
