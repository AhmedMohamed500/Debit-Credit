"use client";

import { BuildCelebration, acceptedBuild, type BuildReceipt } from "./build-celebration";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { PlatformNav } from "@/components/platform/platform-nav";
import { useCloudIdentity } from "@/components/cloud/session-boundary";
import { CloudFailure, requestJSON } from "@/lib/cloud/runtime";
import { readGuestStatements, submitGuestStatements, guestMissionAvailable } from "@/lib/student/guest-practice";
import {
  adjustedBalances, nextStatementMission, statementMissionIds, statementMissions,
  type StatementMissionId,
} from "@/lib/student/financial-statements";
import type { Locale } from "@/types";

type StatementProgress = {
  data: { accepted: StatementMissionId[] };
  revision: number;
  eligible: boolean;
};
type Feedback = { correct: boolean; incorrect: string[] };
const endpoint = "me/financial-statements";

export function FinancialStatementsTraining({ locale }: { locale: Locale }) {
  const identity = useCloudIdentity();
  const owner = identity?.user.id;
  const search = useSearchParams();
  const requested = statementMissionIds.find((id) => id === search.get("mission"));

  return (
    <>
      <PlatformNav locale={locale} />
      <StatementDesk key={owner ?? search.get("journey") ?? "guest"} locale={locale} owner={owner} requested={requested}
        standalone={!owner && search.get("practice") === "free" && search.get("journey") !== "1"}
        free={!owner && search.get("practice") === "free"} />
    </>
  );
}

function StatementDesk({
  locale,
  owner,
  requested,
  free,
  standalone,
}: {
  locale: Locale;
  owner?: string;
  requested?: StatementMissionId;
  free: boolean;
  standalone: boolean;
}) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const format = new Intl.NumberFormat(ar ? "ar-EG" : "en-GB");
  const [progress, setProgress] = useState<StatementProgress | null>(null);
  const [active, setActive] = useState<StatementMissionId | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [error, setError] = useState<"load" | "save" | "conflict" | null>(null);
  const [busy, setBusy] = useState(false);
  const [receipt,setReceipt]=useState<BuildReceipt|null>(null);
  const submitLock = useRef(false);
  const pending = useRef<{ id: string; payload: string } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const load = useCallback(async (signal?: { canceled: boolean }) => {
    setError(null);
    try {
      const result = owner
        ? await requestJSON<StatementProgress>(endpoint)
        : { data: { accepted: readGuestStatements(standalone) }, revision: 0, eligible: standalone || guestMissionAvailable(statementMissionIds[0]) };
      if (signal?.canceled) return;
      const next = nextStatementMission(result.data.accepted);
      setProgress(result);
      setActive((standalone ? requested : undefined) ?? next ?? (requested && result.data.accepted.includes(requested) ? requested : null));
    } catch {
      if (!signal?.canceled) setError("load");
    }
  }, [owner, requested, standalone]);

  useEffect(() => {
    const signal = { canceled: false };
    void load(signal);
    return () => { signal.canceled = true; };
  }, [owner, load]);

  const next = progress && nextStatementMission(progress.data.accepted);
  const mission = active ? statementMissions[active] : null;
  const done = Boolean(!standalone && active && progress?.data.accepted.includes(active));

  function open(id: StatementMissionId | null) {
    setDraft({});
    setFeedback(null);
    setError(null);
    setActive(id);
    heading.current?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!active || (!owner && !standalone && !guestMissionAvailable(active)) || !mission || !progress?.eligible || done || submitLock.current) return;
    const answers = Object.fromEntries(mission.fields.map(({ id, options }) => [
      id, options ? draft[id] : draft[id]?.trim() ? Number(draft[id]) : Number.NaN,
    ]));
    if (Object.values(answers).some((answer) =>
      typeof answer === "number" ? !Number.isInteger(answer) || Math.abs(answer) > 1e9 : !answer,
    )) return;
    const payload = JSON.stringify({ mission: active, answers });
    if (pending.current?.payload !== payload)
      pending.current = { id: crypto.randomUUID(), payload };
    submitLock.current = true;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const result = !owner ? submitGuestStatements(active, answers, progress.data.accepted, progress.revision,standalone)
        : await requestJSON<StatementProgress & Feedback>(endpoint, "POST", {
        commandId: pending.current.id, revision: progress.revision, mission: active, answers,
      });
      pending.current = null;
      setProgress(result);
      if(!standalone && (!("persisted" in result) || result.persisted) && result.correct && !progress.data.accepted.includes(active) && result.data.accepted.includes(active)) {
        const following=nextStatementMission(result.data.accepted);
        setReceipt(acceptedBuild(locale,active,result.data.accepted,!owner,following?"/"+locale+"/bootcamp/financial-statements?mission="+following+(free?"&practice=free&journey=1":""):undefined));
      }
      setFeedback({ correct: result.correct, incorrect: result.incorrect });
      if ("persisted" in result && !result.persisted) setError("save");
      if (result.correct) window.dispatchEvent(new Event("student-progress-changed"));
    } catch (reason) {
      if (reason instanceof CloudFailure && reason.status === 409) {
        pending.current = null;
        await load();
        setError("conflict");
      } else setError("save");
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="statements-training" dir={ar ? "rtl" : "ltr"}>
      {receipt && <BuildCelebration locale={locale} receipt={receipt} onClose={()=>setReceipt(null)}/>}
      <header className="statements-banner">
        <Link href={`/${locale}/journey`}>{say("Back to my journey", "العودة إلى رحلتي")}</Link>
        <p>{say("Level 6 · Mizan Trading", "المستوى السادس · ميزان للتجارة")}</p>
        <h1>{say("Financial Statements", "القوائم المالية")}</h1>
        <p>{say(
          "You are the reporting trainee for a fictional retailer. Turn one adjusted trial balance into two statements for the same month.",
          "أنت متدرب التقارير في شركة تجارة افتراضية. استخدم ميزان مراجعة معدّلًا واحدًا لإعداد قائمتين لنفس الشهر.",
        )}</p>
      </header>
      {!progress ? (
        <section className="statements-panel">
          {error === "load" ? <><p role="alert">{say("Could not load progress.", "تعذّر تحميل التقدم.")}</p>
            <button onClick={() => void load()}>{say("Retry", "حاول مجددًا")}</button></>
            : <p role="status">{say("Loading saved progress…", "جاري تحميل التقدم المحفوظ…")}</p>}
        </section>
      ) : !progress.eligible ? (
        <section className="statements-panel">
          <h2>{say("Complete Levels 1–5 to start", "أكمل المستويات 1–5 للبدء")}</h2>
          <p>{say("Finish through Trial Balance, then return to this reporting assignment.", "أكمل التدريب حتى ميزان المراجعة، ثم ارجع لمهمة التقارير.")}</p>
        </section>
      ) : (
        <>
          <nav className="statements-panel" aria-label={say("Reporting missions", "مهام التقارير")}>
            <strong>{progress.data.accepted.length}/{statementMissionIds.length} {owner ? say("server-accepted missions", "مهام مقبولة على الخادم") : say("guest practice · this browser", "تدريب زائر · هذا المتصفح")}</strong>
            <ol className="statements-steps">
              {statementMissionIds.map((id) => (
                <li key={id}>
                  <button type="button" aria-current={id === active ? "step" : undefined}
                    disabled={busy || (!standalone && id !== next && !progress.data.accepted.includes(id))}
                    onClick={() => open(id)}>
                    {statementMissions[id].title[locale]}
                    {progress.data.accepted.includes(id) && <span> {say("· Accepted", "· مقبولة")}</span>}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <div className="statements-shortcuts">
            <a href="#reporting-assignment">{say("Go to the assignment", "انتقل إلى المهمة")}</a>
          </div>
          <div className="statements-workspace">
            <section className="statements-panel" id="adjusted-balances" tabIndex={-1}>
              <h2>{say("Adjusted trial balance", "ميزان المراجعة المعدّل")}</h2>
              <p>{say("31 March · EGP · Pre-closing balances", "31 مارس · بالجنيه المصري · أرصدة قبل الإقفال")}</p>
              <table className="statements-balances">
                <thead><tr><th scope="col">{say("Account", "الحساب")}</th><th scope="col">{say("Debit", "مدين")}</th><th scope="col">{say("Credit", "دائن")}</th></tr></thead>
                <tbody>{adjustedBalances.map((row) => (
                  <tr key={row.id}><th scope="row">{row.label[locale]}</th>
                    <td><bdi>{row.debit ? format.format(row.debit) : "—"}</bdi></td>
                    <td><bdi>{row.credit ? format.format(row.credit) : "—"}</bdi></td>
                  </tr>
                ))}</tbody>
                <tfoot><tr><th scope="row">{say("Total", "الإجمالي")}</th>
                  <td>{format.format(adjustedBalances.reduce((sum, row) => sum + row.debit, 0))}</td>
                  <td>{format.format(adjustedBalances.reduce((sum, row) => sum + row.credit, 0))}</td></tr></tfoot>
              </table>
            </section>
            <section className="statements-panel" id="reporting-assignment" tabIndex={-1}>
              <h2 ref={heading} tabIndex={-1}>{mission?.title[locale] ?? say("Level 6 completed", "تم إكمال المستوى السادس")}</h2>
              {mission && <p>{mission.briefing[locale]}</p>}
              <a className="statements-balance-link" href="#adjusted-balances">
                {say("Refer to the adjusted trial balance", "ارجع إلى ميزان المراجعة المعدّل")}
              </a>
              {error && <p role="alert">{error === "conflict"
                ? say("Your saved progress changed or this task is locked. Check the current mission before retrying.", "تغيّر تقدمك المحفوظ أو المهمة مقفلة. راجع المهمة الحالية قبل المحاولة.")
                : say("Could not save. Retry the same answers.", "تعذّر الحفظ. أعد إرسال نفس الإجابات.")}</p>}
              {mission && !done && <form onSubmit={submit}>
                <fieldset disabled={busy} className="statements-fields">
                  <legend>{say("Your answers", "إجاباتك")}</legend>
                  {mission.fields.map(({ id, label, options }) => (
                    <label key={id}>
                      <span>{label[locale]}</span>
                      {options ? <select data-field={id} required value={draft[id] ?? ""}
                        aria-invalid={feedback?.incorrect.includes(id) || undefined}
                        onChange={(event) => setDraft({ ...draft, [id]: event.target.value })}>
                        <option value="">{say("Choose", "اختر")}</option>
                        {Object.entries(options).map(([key, title]) => <option key={key} value={key}>{title[locale]}</option>)}
                      </select> : <input data-field={id} required type="number" step="1" min={-1e9} max={1e9}
                        dir="ltr" aria-invalid={feedback?.incorrect.includes(id) || undefined} value={draft[id] ?? ""}
                        onChange={(event) => setDraft({ ...draft, [id]: event.target.value })} />}
                    </label>
                  ))}
                </fieldset>
                <details><summary>{say("Show a hint", "عرض تلميح")}</summary><p>{mission.hint[locale]}</p></details>
                <button type="submit" disabled={busy}>{busy ? say("Checking…", "جاري التصحيح…") : say("Submit for grading", "أرسل للتصحيح")}</button>
              </form>}
              {feedback && !feedback.correct && mission &&
                <p role="status" className="statements-feedback">{say("Some answers need another look. Review the marked fields.", "بعض الإجابات تحتاج مراجعة. راجع الحقول المحددة.")} {mission.hint[locale]}</p>}
              {standalone && feedback?.correct && mission &&
                <p role="status" className="statements-feedback">{say("Accepted in guest practice.", "تم قبول الإجابة في تدريب الزائر.")} {mission.explanation[locale]}</p>}
              {done && mission && <>
                <p role="status" className="statements-feedback">{say("Saved and accepted.", "تم الحفظ والقبول.")} {mission.explanation[locale]}</p>
                <details>
                  <summary>{say("Review the accepted statement lines", "راجع البنود المقبولة")}</summary>
                  <dl className="statements-results">
                    {mission.fields.map(({ id, label, expected, options }) => (
                      <div key={id}>
                        <dt>{label[locale]}</dt>
                        <dd>{typeof expected === "number" ? <bdi>{format.format(expected)}</bdi> : options?.[expected]?.[locale]}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </>}
              {done && next && <button type="button" onClick={() => open(next)}>{say("Next mission", "المهمة التالية")}</button>}
              {!next && <p><Link href={`/${locale}/journey`}>{say("Return to the journey", "ارجع إلى الرحلة")}</Link></p>}
            </section>
          </div>
        </>
      )}
    </main>
  );
}
