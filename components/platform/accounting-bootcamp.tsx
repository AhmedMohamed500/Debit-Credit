"use client";
import { BuildCelebration, acceptedBuild, type BuildReceipt } from "@/components/student/build-celebration";
import { LearningCorrection } from "@/components/student/correction-coach";
import Link from "next/link";
import { useCloudIdentity } from "@/components/cloud/session-boundary";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Map,
  Star,
  Trophy,
} from "lucide-react";
import type { Locale } from "@/types";
import { bootcampMissions, foundationEntries, getBootcampMission } from "@/lib/bootcamp/catalog";
import { guestMissionAvailable } from "@/lib/student/guest-practice";
import { PlatformNav } from "./platform-nav";
import {
  bootcampMissionReady,
  completeBootcampMission,
  createBootcampState,
  currentFoundationTask,
  isBootcampMissionUnlocked,
  submitFoundationTask,
} from "@/lib/bootcamp/engine";
import {
  BrowserBootcampRepository,
  syncFoundationRewards,
} from "@/lib/bootcamp/repository";
import type {
  BootcampMissionId,
  FoundationResponse,
} from "@/lib/bootcamp/model";
import { FoundationWorldMap } from "@/components/foundations/world-map";
import { FoundationMissionGameplay } from "@/components/foundations/mission-gameplay";
import { FirstCompanyMission } from "@/components/foundations/first-company-mission";
import { GuideCharacter } from "@/components/foundations/visuals";
import { FoundationBooks } from "@/components/foundations/accounting-journey";
import {
  cloudUser,
  recordCloudBetaEvent,
  submitCloudFoundation,
} from "@/lib/cloud/runtime";
const serverState = createBootcampState();
export function AccountingBootcamp({ locale }: { locale: Locale }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const identity = useCloudIdentity();
  const free = !identity && searchParams.get("practice") === "free";
  const standalone = free && (searchParams.get("drill") === "1" || (searchParams.get("journey") !== "1" && searchParams.get("mission") !== "business-world"));
  const ar = locale === "ar",
    say = (en: string, arabic: string) => (ar ? arabic : en),
    Arrow = ar ? ArrowLeft : ArrowRight,
    repo = useMemo(() => new BrowserBootcampRepository(free ? "practice" : "guided", standalone), [free,standalone]),
    state = useSyncExternalStore(
      repo.subscribe,
      repo.snapshot,
      () => serverState,
    );
  const practiceMode = free ? "practice" : "guided";
  const requestedMission = searchParams.get("mission") as BootcampMissionId | null;
  const betaStartRecorded = useRef(false);
  const [screen, setScreen] = useState<"map" | "mission" | "result">("map"),
    [feedback, setFeedback] = useState<{
      correct: boolean;
      rejected?: boolean;
      text: string;
    } | null>(null),
    [hint, setHint] = useState(false);
  const [receipt,setReceipt]=useState<BuildReceipt|null>(null);
  const mission = getBootcampMission(state.currentMissionId)!,
    task = currentFoundationTask(state),
    ready = bootcampMissionReady(state, mission.id),
    done = state.interactionProgress[mission.id] ?? [],
    completed = state.completedMissionIds.includes(mission.id),
    entry = task?.entryId
      ? foundationEntries.find((e) => e.id === task.entryId)
      : null;
  useEffect(() => {
    if (!free) syncFoundationRewards(state);
  }, [free, state]);
  useEffect(() => {
    if (
      screen !== "mission" ||
      mission.id !== "business-world" ||
      !cloudUser() ||
      betaStartRecorded.current
    )
      return;
    betaStartRecorded.current = true;
    void recordCloudBetaEvent("first_mission_started").catch(() => {});
  }, [mission.id, screen]);
  useEffect(() => {
    const saved = repo.get();
    const requested = requestedMission;
    if (
      !requested ||
      !getBootcampMission(requested) ||
      (free ? !standalone && !guestMissionAvailable(requested) : !isBootcampMissionUnlocked(saved, requested))
    ) {
      setScreen("map");
      return;
    }
    if (saved.currentMissionId !== requested)
      repo.save({ ...saved, currentMissionId: requested });
    setScreen("mission");
    setFeedback(null);
    setHint(false);
  }, [free, repo, requestedMission, standalone]);
  const missionPath = (id: BootcampMissionId) => `/${locale}/bootcamp?mission=${id}${free ? "&practice=free" + (standalone ? "&drill=1" : "&journey=1") : ""}`;
  const open = (id: BootcampMissionId) => {
    if (free ? !standalone && !guestMissionAvailable(id) : !isBootcampMissionUnlocked(state, id)) return;
    repo.save({ ...state, currentMissionId: id });
    setScreen("mission");
    setFeedback(null);
    setHint(false);
    router.replace(missionPath(id), { scroll: false });
    window.scrollTo(0, 0);
  };
  const submit = async (response: FoundationResponse) => {
    if (!task) return;
    let result;
    try {
      if (cloudUser()) {
        const online = await submitCloudFoundation(
          mission.id,
          task.id,
          response,
        );
        result = { state: online.data, correct: online.correct };
      } else
        result = submitFoundationTask(state, mission.id, task.id, response, practiceMode);
      repo.save(result.state);
    } catch {
      setFeedback({
        correct: false,
        text: say(
          "Not saved to cloud. Your draft is still on this device; check the connection and retry.",
          "لم يتم الحفظ سحابيًا. مسودتك ما زالت على الجهاز؛ راجع الاتصال وحاول ثانية.",
        ),
      });
      return;
    }
    setFeedback({
      correct: result.correct,
      rejected: !result.correct,
      text: result.correct
        ? task.explanation[locale]
        : say(
            "Not quite. Follow the business change and check your choice. Balance alone is not enough.",
            "لسه مش صحيح. تتبع التغير في الشركة وراجع اختيارك. تساوي المبالغ وحده لا يكفي.",
          ),
    });
    setHint(false);
  };
  const finish = async () => {
    if (free && !standalone && !guestMissionAvailable(mission.id)) return;
    let next;
    try {
      next = cloudUser()
        ? (await submitCloudFoundation(mission.id, "@complete", [])).data
        : completeBootcampMission(state, mission.id, undefined, practiceMode);
    } catch {
      setFeedback({
        correct: false,
        text: say(
          "Completion not confirmed. Retry when online.",
          "لم يتم تأكيد الإكمال. حاول عند عودة الاتصال.",
        ),
      });
      return;
    }
    if (next === state) return;
    const saved = repo.save(next);
    if (!free) syncFoundationRewards(next);
    if (mission.id === "business-world" && cloudUser())
      void recordCloudBetaEvent("first_mission_completed").catch(() => {});
    window.dispatchEvent(new Event("student-progress-changed"));
    setFeedback(null);

    const earlierGuestIds = free && !standalone ? new BrowserBootcampRepository().get().completedMissionIds : [];
    const completedIds = new Set([...earlierGuestIds, ...next.completedMissionIds]);
    const following = bootcampMissions.find((item) => !completedIds.has(item.id));
    if (!standalone && (!free || !saved.storageWarning) && !completed && !earlierGuestIds.includes(mission.id) && next.completedMissionIds.includes(mission.id)) {
      setReceipt(acceptedBuild(locale,mission.id,[...completedIds],!cloudUser(),following ? missionPath(following.id) : `/${locale}/journey`));
    }
    if (!free && mission.id === "mizan-boss") {
      setScreen("result");
      window.scrollTo(0, 0);
      return;
    }
    if (following) {
      repo.save({ ...next, currentMissionId: following.id });
      router.replace(missionPath(following.id));
    } else if (standalone) {
      setScreen("map");
    } else {
      setScreen("result");
    }
    window.scrollTo(0, 0);
  };
  const continueTask = () => {
    setFeedback(null);
    setHint(false);
  };
  // Keep the approved company map and all other mission interfaces untouched.
  if (screen === "mission" && mission.id === "business-world") {
    return (
      <>
        {receipt && <BuildCelebration locale={locale} receipt={receipt} onClose={() => setReceipt(null)} />}
        <FirstCompanyMission
          locale={locale}
          mission={mission}
          task={task}
          done={done}
          draft={task ? state.drafts[`${mission.id}/${task.id}`] : undefined}
          ready={ready}
          completed={completed}
          feedback={feedback}
          storageWarning={state.storageWarning}
          free={free}
          standalone={standalone}
          onDraft={(value) => {
            if (task) repo.save({
              ...state,
              drafts: { ...state.drafts, [`${mission.id}/${task.id}`]: value },
            });
          }}
          onSubmit={submit}
          onContinue={continueTask}
          onFinish={finish}
        />
      </>
    );
  }
  return (
    <>
    <PlatformNav locale={locale} />
    {receipt && <BuildCelebration locale={locale} receipt={receipt} onClose={()=>setReceipt(null)}/>}
    <main className="fdn-page fdn-unified" dir={ar ? "rtl" : "ltr"}>
      <div className="fdn-main">
        {screen === "map" ? (
          <FoundationWorldMap locale={locale} state={state} onOpen={open} free={free} />
        ) : screen === "result" ? (
          <section className="fdn-result">
            <div className="fdn-result-celebration">
              <GuideCharacter
                locale={locale}
                dialogue={say(
                  "Congratulations! You ran your first company. Now you are ready for your first accounting shift.",
                  "مبروك! شغّلت شركتك الأولى. أنت الآن جاهز لأول وردية محاسبية.",
                )}
              />
              <div>
                <Trophy />
                <h1>{say("MIZAN TRADING UNLOCKED", "تم فتح MIZAN TRADING")}</h1>
                <p>
                  {say(
                    "12 missions + 7 connected transactions completed.",
                    "أكملت 12 مهمة و7 عمليات مترابطة.",
                  )}
                </p>
                <strong>+500 XP · ★★★</strong>
                <p>
                  {say(
                    "Foundation learning badge · no verified skills or employment history awarded.",
                    "شارة تعلم الأساسيات · لا تمنح مهارات موثقة أو تاريخ توظيف.",
                  )}
                </p>
                <Link
                  className="fdn-primary"
                  href={`/${locale}/journey`}
                >
                  {say("Continue my journey", "كمّل رحلتي")}
                  <Arrow />
                </Link>
              </div>
            </div>
            <FoundationBooks locale={locale} state={state} />
          </section>
        ) : (
          <section
            className={`fdn-mission fdn-mechanic-${mission.mechanic}`}
            aria-labelledby="foundation-title"
          >
            <header className="fdn-mission-heading">
              <Link className="fdn-back" href={`/${locale}/journey`}>
                <Map />
                {say("World map", "خريطة الرحلة")}
              </Link>
              <span>
                {mission.order === 13 ? (
                  say("FINAL BOSS", "المهمة النهائية")
                ) : (
                  <>
                    {say("MISSION", "المهمة")}{" "}
                    <bdi dir="ltr">{mission.order} / {bootcampMissions.length}</bdi>
                  </>
                )}
              </span>
              <h1 id="foundation-title">{mission.title[locale]}</h1>
              <p>{mission.brief[locale]}</p>
              <Link className="fdn-back" href={"/"+locale+"/academy?mission="+mission.id}>{say("Workshop","ورشة الشركة")}</Link>
              <div className="fdn-mission-meter">
                <progress
                  max={mission.tasks.length}
                  value={done.length}
                  aria-label={say("Mission progress", "تقدم المهمة")}
                />
                <b>
                  {done.length} / {mission.tasks.length}
                </b>
                <span>
                  <Star />
                  {mission.xp} XP
                </span>
              </div>
            </header>
            <div className="fdn-mission-layout">
              <GuideCharacter
                locale={locale}
                compact
                dialogue={
                  feedback?.text ??
                  (hint
                    ? say(
                        "Look for what the company controls, owes or earns. Use the evidence; do not guess.",
                        "اسأل: ماذا تملك الشركة؟ ماذا عليها؟ وماذا كسبت؟ استخدم الدليل، لا التخمين.",
                      )
                    : (entry?.story[locale] ??
                      task?.prompt[locale] ??
                      say(
                        "Great work. You made the financial story clear.",
                        "شغل ممتاز. القصة المالية أصبحت واضحة.",
                      )))
                }
              />
              <div className="fdn-interaction-area">
                {mission.mechanic === "boss" && (
                  <ol
                    className="fdn-boss-queue"
                    aria-label={say(
                      "Boss transaction queue",
                      "طابور عمليات المهمة النهائية",
                    )}
                  >
                    {foundationEntries.map((e, i) => (
                      <li
                        key={e.id}
                        data-state={
                          done.includes(`${e.id}:journal`)
                            ? "done"
                            : task?.entryId === e.id
                              ? "current"
                              : "locked"
                        }
                      >
                        {done.includes(`${e.id}:journal`) ? (
                          <CheckCircle2 />
                        ) : (
                          i + 1
                        )}
                        <span>{e.reference}</span>
                      </li>
                    ))}
                  </ol>
                )}
                {feedback?.correct ? (
                  <div className="fdn-task-success" role="status">
                    <CheckCircle2 />
                    <h2>{say("You saw the effect!", "شفت التأثير!")}</h2>
                    <p>{feedback.text}</p>
                    <button className="fdn-primary" onClick={continueTask}>
                      {say("Next", "التالي")}
                      <Arrow />
                    </button>
                  </div>
                ) : task ? (
                  <>
                    <h2 className="fdn-task-prompt">{task.prompt[locale]}</h2>
                    <FoundationMissionGameplay
                      key={`${mission.id}/${task.id}`}
                      locale={locale}
                      mission={mission}
                      task={task}
                      draft={state.drafts[`${mission.id}/${task.id}`]}
                      onDraft={(value) =>
                        repo.save({
                          ...state,
                          drafts: {
                            ...state.drafts,
                            [`${mission.id}/${task.id}`]: value,
                          },
                        })
                      }
                      onSubmit={submit}
                    />
                    {feedback && !feedback.correct && (
                      feedback.rejected ? <LearningCorrection locale={locale} message={feedback.text} hint={say("Review the source document and identify what changes before selecting an answer.", "راجع المستند وحدد ما الذي تغير قبل اختيار الإجابة.")} explanation={task.explanation[locale]}/> : <p className="fdn-error" role="alert">{feedback.text}</p>
                    )}
                    <button className="fdn-hint" onClick={() => setHint(!hint)}>
                      {say("A small hint", "تلميح صغير")}
                    </button>
                  </>
                ) : (
                  <div className="fdn-mission-done">
                    <CheckCircle2 />
                    <h2>{say("Mission complete!", "المهمة اكتملت!")}</h2>
                    <p>
                      {say(
                        "You learned by making the company’s story visible.",
                        "اتعلمت وأنت بتوضح قصة الشركة المالية.",
                      )}
                    </p>
                    <strong>★★★ · +{mission.xp} XP</strong>
                    {ready && !completed ? (
                      <button className="fdn-primary" onClick={finish}>
                        {mission.id === "mizan-boss"
                          ? say("Unlock Mizan Trading", "افتح Mizan Trading")
                          : say(
                              "Collect reward · next mission",
                              "استلم المكافأة · المهمة التالية",
                            )}
                        <Arrow />
                      </button>
                    ) : (
                      <button
                        className="fdn-primary"
                        onClick={() =>
                          setScreen(
                            mission.id === "mizan-boss" ? "result" : "map",
                          )
                        }
                      >
                        {say("Back to your journey", "ارجع لرحلتك")}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            {mission.mechanic === "boss" &&
              done.some((id) => id.endsWith(":journal")) && (
                <FoundationBooks locale={locale} state={state} />
              )}
          </section>
        )}
        {state.storageWarning && (
          <p role="alert" className="fdn-storage-warning">
            {say(
              "Local storage is unavailable. Keep this tab open; progress is temporary.",
              "التخزين المحلي غير متاح. اترك الصفحة مفتوحة؛ التقدم مؤقت.",
            )}
          </p>
        )}
        <footer className="fdn-footer">
          {cloudUser()
            ? say(
                "Server-graded account progress · local game rewards · no professional evidence",
                "تقدم الحساب مصحح ومحفوظ بالخادم · مكافآت اللعبة محلية · بلا دليل مهني",
              )
            : say(
                "Local foundation practice · sign in for server-graded account progress · no professional evidence",
                "تدريب أساسيات محلي · سجّل الدخول لحفظ نتيجة مصححة بالخادم · بلا دليل مهني",
              )}
        </footer>
      </div>
    </main>
    </>
  );
}
