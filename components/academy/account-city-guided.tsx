"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeftRight, BookOpen, ClipboardList, FileCheck, Landmark, Lightbulb, Target } from "lucide-react";
import { accountByCode } from "@/lib/accounting/account-city-pilot";
import { references } from "@/lib/accounting/account-content-assurance";
import { projectAccountSimulation, type AccountSimulation } from "@/lib/accounting/account-city-simulations";
import { readPractice, writePractice } from "@/lib/student/guest-practice";
import type { Locale } from "@/types";
import { CaseFile } from "./accounting-workbench";

const empty = { posted: 0, validated: [] as number[] };
const storageKey = (code: string) => "debit-credit-account-city/recovery/" + code;
export type AccountPractice = typeof empty;

export function readAccountPractice(code: string, eventCount: number): AccountPractice {
  const value = readPractice<Partial<AccountPractice>>(storageKey(code), {});
  return {
    posted: Number.isInteger(value?.posted) ? Math.max(0, Math.min(eventCount, value.posted!)) : 0,
    validated: Array.isArray(value?.validated) ? [...new Set(value.validated.filter((key) => Number.isInteger(key) && key >= 0 && key <= 5))] : [],
  };
}

export function GuidedAccountSimulation({ code, locale, lesson, stage, position, setPosition, setStage, onProgress }: {
  code: string; locale: Locale; lesson: AccountSimulation; stage: number; position: number | null;
  setPosition: (next: number | null) => void; setStage: (next: number) => void;
  onProgress: (complete: readonly number[]) => void;
}) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const { cycle, change, check } = lesson;
  const [saved, setSaved] = useState<AccountPractice>(empty);
  const [numbers, setNumbers] = useState("");
  const [checkResult, setCheckResult] = useState<boolean | null>(null);
  const [observed, setObserved] = useState(0);
  const [showWorked, setShowWorked] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const projection = projectAccountSimulation(cycle.opening, cycle.stages, saved.posted);
  const movement = projectAccountSimulation(cycle.opening, cycle.stages, observed);
  const current = Math.min(position ?? saved.posted, saved.posted, cycle.stages.length - 1);
  const event = cycle.stages[current];
  const displayed = (stage === 1 ? movement : projection).rows.find((row) => row.code === code);
  const fmt = new Intl.NumberFormat(ar ? "ar-EG" : "en-EG");
  const money = (amount: number) => fmt.format(amount);
  const balance = (amount: number) => amount === 0 ? money(0) : `${money(Math.abs(amount))} ${amount < 0 ? say("Cr", "دائن") : say("Dr", "مدين")}`;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const latest = readAccountPractice(code, cycle.stages.length);
      setSaved(latest);
      onProgress(latest.validated);
    });
    return () => cancelAnimationFrame(frame);
  }, [code, cycle.stages.length, onProgress]);

  function remember(stageIndex: number | null, posted?: number) {
    const latest = storageFailed ? saved : readAccountPractice(code, cycle.stages.length);
    const next = { posted: posted ?? latest.posted, validated: stageIndex === null ? latest.validated : [...new Set([...latest.validated, stageIndex])] };
    setStorageFailed(!writePractice(storageKey(code), next));
    setSaved(next);
    onProgress(next.validated);
  }

  function changeMovement(index: number) {
    setObserved(index);
    setNumbers("");
    setCheckResult(null);
  }
  function enterStage(index: number) {
    setNumbers("");
    setCheckResult(null);
    setShowWorked(false);
    setStage(index);
  }
  const lines = (stage === 1 ? cycle.stages.slice(0, observed) : cycle.stages.slice(0, saved.posted));
  return <div className="fg-simulation" data-simulation={code} data-posted={saved.posted}>
    {stage === 0 && <section className="fg-panel fg-stage-work">
      <h2><BookOpen aria-hidden />{lesson.skill[locale]}</h2>
      <p>{cycle.stages[0].evidence[locale]}</p>
      <details><summary>{say("Read the supporting file", "اطّلع على الملف المؤيد")}</summary><p>{cycle.stages[0].missing[locale]}</p></details>
      <form className="fg-account-answer" onSubmit={(e) => {
        e.preventDefault();
        const correct = new FormData(e.currentTarget).get("source") === "evidence";
        setCheckResult(correct);
        if (correct) remember(0);
      }}>
        <label>{say("What supports your treatment?", "إيه اللي يدعم المعالجة؟")}
          <select name="source" required defaultValue="">
            <option value="">{say("Choose what to rely on", "اختار أساس القرار")}</option>
            <option value="arbitrary">{say("The amount alone, without checking the event", "المبلغ وحده بدون فحص نوع العملية")}</option>
            <option value="evidence">{cycle.stages[0].missing[locale]}</option>
          </select>
        </label>
        <button className="fg-gold">{say("Check evidence", "راجع المستند")}</button>
      </form>
      {checkResult !== null && <p role="status">{checkResult ? say("Correct. Open the movement to track what changes.", "صحيح. افتح الحركة علشان تتابع اللي اتغيّر.") : say("Check what the supporting file proves.", "راجع المستند بيثبت إيه في الحالة.")}</p>}
      {checkResult && <button className="fg-quiet" onClick={() => enterStage(1)}>{say("Explore movements", "حرّك الحساب")}</button>}
    </section>}
    {stage === 1 && <section className="fg-panel fg-stage-work">
      <h2><ArrowLeftRight aria-hidden />{say("Follow the account movement", "تابع حركة الحساب")}</h2>
      <div className="fg-motion-controls">{[say("Opening balance", "رصيد أول المدة"), ...cycle.stages.map((item) => item.title[locale])].map((title, index) =>
        <button key={title} type="button" aria-pressed={index === observed} onClick={() => changeMovement(index)}>{title}</button>)}</div>
      <p>{observed === 0 ? say("Read the opening ledger before any event.", "ابدأ من رصيد الأستاذ قبل أي عملية.") : cycle.stages[observed - 1][checkResult ? "reason" : "evidence"][locale]}</p>
      {observed > 0 && <NumberCheck locale={locale} value={numbers} setValue={setNumbers} outcome={checkResult}
        prompt={say("What is the closing balance amount after this event?", "كام قيمة رصيد الإقفال بعد الحركة دي؟")}
        check={(amount) => { const correct = amount === Math.abs(displayed?.closing ?? 0); setCheckResult(correct); if (correct) remember(1); }}
        explanation={say("Opening balance and posted movements give", "رصيد الافتتاح وحركة الحساب يساويان") + " " + balance(displayed?.closing ?? 0)} />}
    </section>}
    {(stage === 2 || stage === 3) && <section className="fg-panel fg-transaction-deck">
      <h2><ClipboardList aria-hidden />{lesson.skill[locale]}</h2>
      <div className="fg-transactions">{cycle.stages.map((item,index) =>
        <button key={item.id} type="button" data-tone={["green","blue","purple"][index % 3]} aria-pressed={index === current}
          disabled={index > saved.posted} onClick={() => { setPosition(index); setShowWorked(false); }}>
          <FileCheck aria-hidden /><span><b>{item.title[locale]}</b></span><i>{index + 1}</i>
        </button>)}</div>
    </section>}
    {stage === 2 && <section className="fg-panel fg-stage-work">
      <div className="fg-work-heading"><h2>{event.title[locale]}</h2><button className="fg-quiet" aria-pressed={showWorked}
        onClick={() => setShowWorked((shown) => !shown)}>{showWorked ? say("Close worked example","اقفل المثال المحلول") : say("Show worked example","اعرض مثال محلول")}</button></div>
      {showWorked ? <><p>{event.reason[locale]}</p><Journal locale={locale} lines={event.entries} /></> :
        current < saved.posted ? <><p role="status">{event.reason[locale]}</p><Journal locale={locale} lines={event.entries} /></> :
        <CaseFile key={event.id} scenario={{ ...event, opening: [...cycle.opening, ...cycle.stages.slice(0,current).flatMap(({entries})=>entries)] }}
          locale={locale} scope={"account-city/" + code} saveDraft onAccepted={() => {
            if (current !== (storageFailed ? saved : readAccountPractice(code,cycle.stages.length)).posted) return;
            setPosition(current);
            remember(current + 1 === cycle.stages.length ? 2 : null, current + 1);
          }} />}
      {current < saved.posted && <button className="fg-gold" onClick={() => {
        if (saved.posted === cycle.stages.length) enterStage(3);
        else setPosition(saved.posted);
      }}>{saved.posted === cycle.stages.length ? say("Review the result","راجع النتيجة") : say("Next transaction","العملية التالية")}</button>}
    </section>}
    {(stage === 1 || stage === 3) && <div className="fg-financial-grid">
      <section className="fg-panel">
        <h2><BookOpen aria-hidden />{say("Journal","اليومية")}</h2>
        {stage === 1 && !checkResult ? <p>{say("Check the balance prediction to show the worked entries.","راجع توقعك للرصيد لعرض القيود المحلولة.")}</p> :
          lines.length ? <Journal locale={locale} lines={lines.flatMap((item) => item.entries)} /> : <p>{say("No accepted transaction yet.", "لم تُرحّل عملية مقبولة بعد.")}</p>}
      </section>
      <section className="fg-panel"><h2><Landmark aria-hidden />{say("Account ledger","أستاذ الحساب")}</h2>
        {stage === 3 || checkResult ? <dl className="fg-impact">{[
          [say("Opening balance","رصيد أول المدة"),balance(displayed?.opening ?? 0)],
          [say("Debit movements","الحركة المدينة"),money(displayed?.debit ?? 0)],
          [say("Credit movements","الحركة الدائنة"),money(displayed?.credit ?? 0)],
          [say("Closing balance","رصيد الإقفال"),balance(displayed?.closing ?? 0)],
        ].map(([label,value]) => <div key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl> :
          <p>{say("Predict the amount before opening the ledger.","توقّع المبلغ قبل ما تفتح الأستاذ.")}</p>}
      </section>
      <section className="fg-panel"><h2><Lightbulb aria-hidden />{say("Financial effects","الأثر المالي")}</h2>
        {stage === 3 && <dl className="fg-impact">{[
          [say("Assets","الأصول"),projection.closing.assets],[say("Liabilities","الالتزامات"),projection.closing.liabilities],
          [say("Equity","حقوق الملكية"),projection.closing.equity],[say("Profit change","تغيّر الربح"),projection.totals.profit],
          [say("Cash change","تغيّر النقدية"),projection.totals.cash],
        ].map(([label,value]) => <div key={label}><dt>{label}</dt><dd><bdi>{money(Number(value))} EGP</bdi></dd></div>)}</dl>}
        {stage === 1 && <p>{say("Use the accepted work in Results to see the statement effects.","ارجع للنتيجة بعد الترحيل لمشاهدة أثر العملية على القوائم.")}</p>}
      </section>
    </div>}
    {stage === 3 && saved.posted > 0 && <section className="fg-panel fg-stage-work">
      <NumberCheck locale={locale} value={numbers} setValue={setNumbers} outcome={checkResult}
        prompt={say("What is the total profit impact of the posted work? Use minus for a loss.", "كام أثر الحركات المرحَّلة على الربح؟ استخدم السالب للخسارة.")}
        check={(amount) => { const correct = amount === projection.totals.profit; setCheckResult(correct); if (correct && saved.posted === cycle.stages.length) remember(3); }}
        explanation={say("Profit follows the recognized revenues less the recognized expenses.", "الربح من الإيرادات المثبتة ناقص المصروفات المثبتة.")} />
      <button className="fg-quiet" type="button" onClick={() => { setPosition(null); remember(null,0); }}>{say("Replay transaction ledger", "أعد تدريب الترحيل")}</button>
    </section>}
    {stage === 4 && <section className="fg-panel fg-stage-work">
      <h2><ArrowLeftRight aria-hidden />{change.title[locale]}</h2>
      <CaseFile key={change.id} scenario={{ ...change, opening: lesson.variationOpening ?? change.opening }} locale={locale}
        scope={"account-city/" + code + "/variation"} saveDraft onAccepted={() => remember(4)} />
    </section>}
    {stage === 5 && <section className="fg-panel fg-stage-work fg-challenge">
      <h2><Target aria-hidden />{say("Independent check","اختبار مستقل")}</h2>
      <NumberCheck locale={locale} value={numbers} setValue={setNumbers} outcome={checkResult} prompt={check.prompt[locale]}
        check={(amount) => { const correct = amount === check.answer; setCheckResult(correct); if (correct) remember(5); }}
        explanation={check.feedback[locale]} />
      <details><summary>{say("Hint","تلميح")}</summary><p>{lesson.skill[locale]}</p></details>
    </section>}
    {storageFailed && <p role="status">{say("Practice is available during this visit. Local storage is unavailable.", "التدريب متاح خلال الزيارة الحالية. تخزين المتصفح غير متاح.")}</p>}
    {code === "1110" && <Link className="fg-quiet" href={`/${locale}/game/bank-reconciliation`}>{say("Match statement and ledger transactions", "طابق كشف البنك وحركات الأستاذ")}</Link>}
    <p className="fg-source"><a href={references[event.source].url}>{references[event.source].label}</a></p>
  </div>;
}

function NumberCheck({ locale, value, setValue, outcome, prompt, check, explanation }: {
  locale: Locale; value: string; setValue: (value: string) => void; outcome: boolean | null;
  prompt: string; check: (value: number) => void; explanation: string;
}) {
  const ar = locale === "ar";
  return <form className="fg-account-answer" onSubmit={(e) => { e.preventDefault(); if (value.trim()) check(Number(value)); }}>
    <label>{prompt}<input type="number" required value={value} onChange={(e) => setValue(e.target.value)} /></label>
    <button className="fg-gold">{ar ? "راجع الإجابة" : "Check answer"}</button>
    {outcome !== null && <p role="status" data-correct={outcome}>{outcome ? explanation :
      ar ? "جرّب مرة تانية. راجع المطلوب واقرأ حركة الحساب والمستند." : "Try again. Check the question, account movements and evidence."}</p>}
  </form>;
}

function Journal({ locale, lines }: { locale: Locale; lines: { code: string; side: "debit" | "credit"; amount: number }[] }) {
  const ar = locale === "ar";
  const amount = new Intl.NumberFormat(ar ? "ar-EG" : "en-EG");
  return <div className="fg-table"><table><thead><tr><th scope="col">{ar ? "الحساب" : "Account"}</th><th scope="col">{ar ? "مدين" : "Debit"}</th><th scope="col">{ar ? "دائن" : "Credit"}</th></tr></thead>
    <tbody>{lines.map((line,index) => <tr key={line.code + ":" + index}><th scope="row">{ar ? accountByCode.get(line.code)?.nameAr : accountByCode.get(line.code)?.nameEn}</th>
      <td><bdi>{line.side === "debit" ? amount.format(line.amount) : "—"}</bdi></td><td><bdi>{line.side === "credit" ? amount.format(line.amount) : "—"}</bdi></td></tr>)}</tbody>
  </table></div>;
}
