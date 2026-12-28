"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { PlatformNav } from "@/components/platform/platform-nav";
import { ConstructionWorld } from "./construction-world";
import { usePathname } from "next/navigation";
import { Play } from "lucide-react";
import { useCloudIdentity } from "@/components/cloud/session-boundary";
import { StudentBetaFeedback } from "@/components/student/student-beta-feedback";
import { requestJSON } from "@/lib/cloud/runtime";
import { useGame } from "@/lib/campaign/store";
import { completedFirstShiftMissionIds } from "@/lib/campaign/first-shift-hub";
import {
  studentJourney,
} from "@/lib/student/journey";
import { gameHubNextMission } from "@/lib/platform/journey";
import { BrowserCareerLeagueRepository } from "@/lib/career-league/repository";
import { BrowserPlacementRepository } from "@/lib/placement/repository";
import { BrowserSkillEvidenceRepository } from "@/lib/career/repository";
import { calculatePassport } from "@/lib/career/evidence";
import type { StudentState } from "@/lib/student/unit";
import type { BootcampState } from "@/lib/bootcamp/model";
import type { Locale } from "@/types";
import { statementsDomain } from "@/lib/student/financial-statements";
import "@/app/student-journey.css";

type JourneyContext = {
  journey: ReturnType<typeof studentJourney>;
  locale: Locale;
  loading: boolean;
  error: boolean;
  retry: () => void;
  name: string;
  xp: number;
  coins: number;
  activeDays: string[];
};

const Context = createContext<JourneyContext | null>(null);
export const useStudentJourney = () => useContext(Context);

export function StudentJourneyProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const identity = useCloudIdentity();
  const owner = identity?.user.id;
  const pathname = usePathname();
  const { state, ready } = useGame();
  const enabled = Boolean(
    identity &&
    (!identity.profile.persona || identity.profile.persona === "student"),
  );
  const [progress, setProgress] = useState<{
    owner: string;
    accepted: string[];
    foundationCompleted: string[];
    statementAccepted: string[];
  } | null>(null);
  const [errorOwner, setErrorOwner] = useState<string | null>(null);
  const [advancedRoute, setAdvancedRoute] = useState("/onboarding");
  const [refresh, setRefresh] = useState(0);
  const retry = useCallback(() => setRefresh((value) => value + 1), []);

  useEffect(() => {
    window.addEventListener("student-progress-changed", retry);
    return () => window.removeEventListener("student-progress-changed", retry);
  }, [retry]);

  useEffect(() => {
    if (!enabled || !owner || !identity?.personalComplete) return;
    let alive = true;
    void Promise.all([
      requestJSON<{ data: StudentState }>("me/student-unit"),
      requestJSON<{
        foundations: { data: BootcampState };
        domains?: { domain: string; data: unknown }[];
      }>("me/progress"),
    ])
      .then(([student, foundations]) => {
        if (!alive) return;
        setProgress({
          owner,
          accepted: student.data.accepted,
          foundationCompleted: foundations.foundations.data.completedMissionIds,
          statementAccepted:
            (foundations.domains?.find((row) => row.domain === statementsDomain)?.data as
              { accepted?: string[] } | undefined)?.accepted ?? [],
        });
        setErrorOwner(null);
      })
      .catch(() => {
        if (alive) setErrorOwner(owner);
      });
    const career = new BrowserCareerLeagueRepository().get();
    const diagnostic = new BrowserPlacementRepository().get().result;
    const passport = calculatePassport(
      new BrowserSkillEvidenceRepository().getAll(),
    );
    setAdvancedRoute(gameHubNextMission(career, passport, diagnostic).route);
    return () => {
      alive = false;
    };
  }, [enabled, owner, identity?.personalComplete, pathname, refresh]);

  if (!enabled || !identity) return children;
  const loaded = progress?.owner === owner;
  const shiftMissionIds = ready ? completedFirstShiftMissionIds(state) : [];
  const journey = studentJourney({
    locale,
    pathname,
    personalComplete: identity.personalComplete === true,
    accepted: loaded ? (progress?.accepted ?? []) : [],
    foundationCompleted: loaded ? (progress?.foundationCompleted ?? []) : [],
    statementAccepted: loaded ? (progress?.statementAccepted ?? []) : [],
    shiftMissionIds,
    advancedRoute,
  });
  const loading = identity.personalComplete === true && (!loaded || !ready);
  return (
    <Context.Provider
      value={{
        journey,
        locale,
        loading,
        error: errorOwner === owner,
        retry,
        name: identity.profile.displayName,
        xp: state.xp,
        coins: state.coins,
        activeDays: state.activeDays,
      }}
    >
      <div data-student-guided="true">{children}</div>
    </Context.Provider>
  );
}

export function JourneyNextAction() {
  const context = useStudentJourney();
  if (!context) return null;
  const { journey, locale, loading, error, retry } = context;
  const ar = locale === "ar";
  if (error)
    return (
      <div className="student-next-action" role="alert">
        <p>
          {ar
            ? "تعذّر تحديث تقدمك المحفوظ. لم نحسب أي إنجاز جديد."
            : "Saved progress could not be refreshed. No new completion was counted."}
        </p>
        <button onClick={retry}>{ar ? "حاول ثانية" : "Retry"}</button>
      </div>
    );
  if (loading)
    return (
      <div className="student-next-action" role="status">
        {ar
          ? "بنحمّل تقدم حسابك المحفوظ…"
          : "Loading your saved account progress…"}
      </div>
    );
  return (
    <section className="student-next-action">
      <div>
        <small>{ar ? "المهمة التالية" : "NEXT MISSION"}</small>
        <h2>
          {journey.next?.title[locale] ??
            (ar ? "راجع نتائجك" : "Review your results")}
        </h2>
        <p>
          {ar
            ? "المسار يفتح من النتائج المقبولة فقط، ويمكنك الرجوع لأي مستوى مكتمل للمراجعة."
            : "The route unlocks only from accepted results. Completed levels remain available for review."}
        </p>
      </div>
      <Link href={journey.nextRoute}>
        {ar ? "متابعة التدريب" : "Continue training"}
        <Play size={18} />
      </Link>
    </section>
  );
}

export function StudentJourneyHome({ locale }: { locale: Locale }) {

  const context = useStudentJourney();
  const identity = useCloudIdentity();
  if (!context) return null;
  if (context.error || context.loading)
    return (
      <>
        <PlatformNav locale={locale} />
        <main className="student-journey-page"><JourneyNextAction /></main>
      </>
    );
  return (
    <>
      <PlatformNav locale={locale} journey={context.journey} />
      <main className="bw-student-page" dir={locale === "ar" ? "rtl" : "ltr"}>
        <ConstructionWorld locale={locale} journey={context.journey} owner={identity?.user.id}
          extraActions={<StudentBetaFeedback locale={locale} />} />
      </main>
    </>
  );
}
