"use client";

import { useEffect, useState } from "react";
import { CaseFile } from "./accounting-workbench";
import { lifecycles, type Lifecycle } from "@/lib/accounting/lifecycle-cases";
import { ledgerImpact, type Line } from "@/lib/accounting/workbench";
import { readPractice, writePractice } from "@/lib/student/guest-practice";
import type { Locale } from "@/types";

export function AccountLifecycle({ locale, initial = "insurance", code }: { locale: Locale; initial?: string; code?: string }) {
  const ar = locale === "ar";
  const [active, setActive] = useState(initial);
  const available = code ? lifecycles.filter((cycle) => cycle.code === code || cycle.stages.some((stage) => stage.accounts.includes(code))) : lifecycles;
  const cycle = available.find(({ id }) => active === id) ?? available[0];
  if (!cycle) return null;
  return <section className="ac-practice" aria-label={ar ? "محاكي دورة الحساب" : "Account lifecycle simulator"}>
    {available.length > 1 && <label>{ar ? "اختر دورة الحساب" : "Choose a lifecycle"}
      <select value={cycle.id} onChange={(event) => setActive(event.target.value)}>
        {available.map((item) => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}
      </select>
    </label>}
    <Timeline key={cycle.id} cycle={cycle} locale={locale} />
  </section>;
}

function Timeline({ cycle, locale }: { cycle: Lifecycle; locale: Locale }) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const key = `debit-credit-account-lifecycle-v3/${cycle.id}`;
  const [accepted, setAccepted] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [checked, setChecked] = useState(false);
  const [prediction, setPrediction] = useState("");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const stored = readPractice<number>(key, 0);
      const complete = Number.isInteger(stored) ? Math.min(cycle.stages.length, Math.max(0, stored)) : 0;
      setAccepted(complete);
      setStageIndex(Math.min(complete, cycle.stages.length - 1));
    });
    return () => cancelAnimationFrame(frame);
  }, [cycle.stages.length, key]);
  const stage = cycle.stages[stageIndex];
  const opening = [...cycle.opening, ...cycle.stages.slice(0, stageIndex).flatMap((item) => item.entries)];
  const hasPassed = stageIndex < accepted;
  const report = ledgerImpact(opening, hasPassed ? stage.entries : []);
  const focused = report.rows.find(({ code }) => code === cycle.code);
  const direction = Math.sign(ledgerImpact([], stage.entries).totals.profit);
  const num = new Intl.NumberFormat(ar ? "ar-EG" : "en-EG");
  const number = (value: number) => num.format(value);
  const balance = (value: number) => value === 0 ? "0" : `${number(Math.abs(value))} ${value > 0 ? say("Dr", "مدين") : say("Cr", "دائن")}`;
  const earlier = (lines: Line[], side: Line["side"]) => lines
    .filter((line) => line.code === cycle.code && line.side === side)
    .reduce((sum, line) => sum + line.amount, 0);
  function move(index: number) {
    setStageIndex(index);
    setGuess("");
    setPrediction("");
    setChecked(false);
  }
  return <>
    <h3>{cycle.title[locale]}</h3>
    <ol className="ac-lifecycle-timeline" aria-label={say("Lifecycle timeline", "الخط الزمني لدورة الحساب")}>
      {cycle.stages.map((item, index) => <li key={item.id}>
        <button type="button" disabled={index > accepted} aria-current={index === stageIndex ? "step" : undefined}
          onClick={() => move(index)}>{index + 1}. {item.title[locale]}</button>
      </li>)}
    </ol>
    <section className="ag-prediction" aria-label={say("Opening balance and prediction", "رصيد الافتتاح وتوقع الأثر")}>
      <p><strong>{cycle.code}</strong> · {say("Opening balance", "رصيد الافتتاح")} {balance(focused?.opening ?? 0)}</p>
      <p>{stage.evidence[locale]}</p>
      <form onSubmit={(event) => { event.preventDefault(); setPrediction(guess); setChecked(true); }}>
        <label>{say("Predict the effect on this period’s profit", "توقّع أثر الحركة على ربح الفترة")}
          <select required value={guess} onChange={(event) => { setGuess(event.target.value); setChecked(false); }}>
            <option value="">{say("Choose the effect", "اختر الأثر")}</option>
            <option value="1">{say("Increases", "يزيد")}</option><option value="0">{say("No change", "لا يتغير")}</option>
            <option value="-1">{say("Decreases", "ينخفض")}</option>
          </select>
        </label>
        <button type="submit">{say("Record my prediction", "سجّل توقعي")}</button>
      </form>
    </section>
    <CaseFile key={stage.id} scenario={{ ...stage, opening }} locale={locale} scope={`lifecycle/${cycle.id}`} onAccepted={() => {
      const completed = Math.max(accepted, stageIndex + 1);
      setAccepted(completed);
      writePractice(key, completed);
    }} />
    {hasPassed && <>
      {checked && <p role="status">{Number(prediction) === direction ? say("Your profit prediction matches.", "توقّع الربح صحيح.") :
        say("Review the profit movement below and compare it with your prediction.", "راجع حركة الربح وقارنها بتوقّعك.")}</p>}
      <div className="ac-ledger-scroll"><table>
        <caption>{say("T-account", "حساب الأستاذ على شكل T")} · {cycle.code}</caption>
        <thead><tr><th scope="col">{say("Debit", "مدين")}</th><th scope="col">{say("Credit", "دائن")}</th></tr></thead>
        <tbody>
          <tr><td>{say("Opening", "افتتاح")} {number(Math.max(0, focused?.opening ?? 0))}</td><td>{say("Opening", "افتتاح")} {number(Math.max(0, -(focused?.opening ?? 0)))}</td></tr>
          <tr><td>{say("Movement", "حركة")} {number(earlier(stage.entries, "debit"))}</td><td>{say("Movement", "حركة")} {number(earlier(stage.entries, "credit"))}</td></tr>
        </tbody>
      </table></div>
      <p>{say("Closing balance", "رصيد الإقفال")} {balance(focused?.closing ?? 0)} · {say("Profit change", "تغيّر الربح")} {number(report.totals.profit)} · {say("Cash change", "تغيّر النقدية")} {number(report.totals.cash)}</p>
      {stageIndex + 1 < cycle.stages.length && <button type="button" onClick={() => move(stageIndex + 1)}>{say("Open next event", "افتح الحركة التالية")}</button>}
    </>}
  </>;
}
