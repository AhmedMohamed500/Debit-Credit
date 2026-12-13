"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { PlatformNav } from "@/components/platform/platform-nav";
import { GuestCityMap } from "@/components/platform/approved-game-ui";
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

const foundations = new BrowserBootcampRepository("practice");
const earlierFoundations = new BrowserBootcampRepository();
const subscribe = (callback: () => void) => {
  const unsubscribe = foundations.subscribe(callback);
  window.addEventListener(guestPracticeChanged, callback);
  return () => { unsubscribe(); window.removeEventListener(guestPracticeChanged, callback); };
};
const getSnapshot = () => JSON.stringify({
  foundationCompleted: [...new Set([
    ...foundations.get().completedMissionIds,
    ...earlierFoundations.get().completedMissionIds,
  ])],
  accepted: readGuestStudent().accepted,
  statementAccepted: readGuestStatements(),
});
const initial = '{"foundationCompleted":[],"accepted":[],"statementAccepted":[]}';
export function useGuestJourney(locale: Locale) {
  const progress = JSON.parse(useSyncExternalStore(subscribe, getSnapshot, () => initial)) as {
    foundationCompleted: string[]; accepted: string[]; statementAccepted: string[];
  };
  const { state, ready } = useGame();
  return studentJourney({
    locale, personalComplete: true, pathname: `/${locale}/journey`, ...progress,
    shiftMissionIds: ready ? completedFirstShiftMissionIds(state) : [],
  });
}

export function GuestJourney({ locale }: { locale: Locale }) {
  const journey = useGuestJourney(locale);
  const say = (en: string, arabic: string) => locale === "ar" ? arabic : en;
  return <>
    <PlatformNav locale={locale} />
    <div>
      <main className="cloud-page open-access ag-guest-journey" data-guest-journey>
        <section className="cloud-card" id="free-practice">
          <GuestCityMap journey={journey} locale={locale} />
          <div className="ag-journey-options">
          <details>
            <summary>{say("Save future work to an account", "احفظ تقدمك القادم على حسابك")}</summary>
            <p>{say("Guest results stay on this browser as practice.", "نتائج الزائر تفضل على المتصفح كممارسة.")}</p>
            <Link href={`/${locale}/signup?next=${encodeURIComponent(`/${locale}/journey`)}`}>{say("Create account", "اعمل حساب")}</Link>
          </details>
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
          </div>
        </section>
      </main>
    </div>
  </>;
}
