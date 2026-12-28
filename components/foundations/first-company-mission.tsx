"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp, Scale } from "lucide-react";
import type { Locale } from "@/types";
import type { BootcampMission, FoundationResponse, FoundationTask } from "@/lib/bootcamp/model";
import { FoundationIcon } from "./visuals";
import "@/app/first-company-mission.css";

type Props = {
  locale: Locale;
  mission: BootcampMission;
  task?: FoundationTask | null;
  done: string[];
  draft?: FoundationResponse;
  ready: boolean;
  completed: boolean;
  feedback: { correct: boolean; rejected?: boolean; text: string } | null;
  storageWarning?: boolean;
  free: boolean;
  standalone: boolean;
  onDraft: (value: FoundationResponse) => void;
  onSubmit: (value: FoundationResponse) => Promise<void>;
  onContinue: () => void;
  onFinish: () => Promise<void>;
};

/** A presentation of the existing business-world mission, never a separate grader. */
export function FirstCompanyMission({
  locale, mission, task, done, draft, ready, completed, feedback,
  storageWarning, free, standalone, onDraft, onSubmit, onContinue, onFinish,
}: Props) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const [help, setHelp] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const values = (draft ?? []).filter((value): value is string => typeof value === "string");
  const transferAccepted = done.includes("transfer");
  const affectedAccepted = done.includes("affected");
  const moved = transferAccepted || (task?.id === "transfer" && values.includes("move"));
  const step = affectedAccepted || (task?.id === "affected" && !feedback?.correct) ? 2 : 1;
  const choosing = step === 2 && !affectedAccepted && task?.id === "affected" && !feedback?.correct;
  const Arrow = ar ? ArrowRight : ArrowLeft;
  const amount = (value: number) => `${value.toLocaleString("en-US")} ${say("EGP", "ج.م")}`;
  const move = () => {
    if (!moved && task?.id === "transfer" && !busy.current) onDraft(["move"]);
  };
  const run = async (action: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    try { await action(); }
    finally { busy.current = false; setPending(false); }
  };
  const alternate = `/${ar ? "en" : "ar"}/bootcamp?mission=business-world${free ? "&practice=free" + (standalone ? "&drill=1" : "&journey=1") : ""}`;
  const prompt = choosing
    ? say("Which two accounts changed when the owner invested?", "إيه الحسابين اللي اتغيروا لما المالك استثمر فلوسه؟")
    : feedback?.correct
      ? say("See what changed", "شوف إيه اللي اتغير")
      : affectedAccepted
        ? say("Your first investment is ready.", "استثمارك الأول جاهز.")
        : mission.brief[locale];

  return (
    <main className="dc-first-company" dir={ar ? "rtl" : "ltr"}>
      <header className="dc-first-header" dir="ltr">
        <div className="dc-first-brand">
          <span className="dc-first-brand-mark" aria-hidden="true"><i/><i/><i/><i/></span>
          <span><strong>Debit &amp; Credit</strong><small>by Money Coder</small></span>
        </div>
        <h1 dir={ar ? "rtl" : "ltr"}>{mission.title[locale]}</h1>
        <span className="dc-first-step" aria-label={say("Step " + step + " of 2", "الخطوة " + step + " من 2")}>{step} / 2</span>
        <div className="dc-first-header-actions">
          <Link className="dc-first-language" href={alternate} aria-label={say("Arabic", "English")}>{ar ? "EN" : "ع"}</Link>
          <Link className="dc-first-back" href={`/${locale}/journey`} dir={ar ? "rtl" : "ltr"}><Arrow aria-hidden="true"/>{say("Back to company", "العودة للشركة")}</Link>
        </div>
      </header>

      <section className="dc-first-scene" data-step={step} data-moved={moved}>
        <div className="dc-first-visual" dir="ltr">
          <div className="dc-first-safe-name" dir={ar ? "rtl" : "ltr"}><Scale aria-hidden="true"/><span>{say("Mizan Trading & Services", "ميزان للتجارة والخدمات")}</span></div>
          <div className="dc-first-drop" onDragOver={(event) => { if (!moved) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; } }}
            onDrop={(event) => { event.preventDefault(); if (event.dataTransfer.getData("text/plain") === "business-world-investment") move(); }} aria-hidden="true"/>
          <div className="dc-first-balance dc-first-company-balance" dir={ar ? "rtl" : "ltr"} aria-live="polite">
            <strong>{say("Company funds", "أموال الشركة")}</strong><b><bdi>{amount(moved ? 100000 : 0)}</bdi></b>
          </div>
          <div className="dc-first-balance dc-first-owner-balance" dir={ar ? "rtl" : "ltr"} aria-live="polite">
            <strong>{say("Owner’s funds", "أموال المالك")}</strong><b><bdi>{amount(moved ? 0 : 100000)}</bdi></b>
          </div>
          <div className="dc-first-token" draggable={!moved && step === 1 && !pending}
            onDragStart={(event) => { event.dataTransfer.setData("text/plain", "business-world-investment"); event.dataTransfer.effectAllowed = "move"; }}
            aria-hidden="true">
            <span className="dc-first-money-arrow">⟵</span><span className="dc-first-money"><bdi>{amount(100000)}</bdi></span>
          </div>
        </div>
        <div className="dc-first-prompt">
          <h2>{prompt.includes("100,000") ? <>{prompt.split("100,000")[0]}<strong className="dc-first-prompt-amount">100,000</strong>{prompt.split("100,000")[1]}</> : prompt}</h2>
        </div>

        <div className="dc-first-controls">
          {feedback && <div className="dc-first-feedback" data-correct={feedback.correct} role={feedback.correct ? "status" : "alert"}>
            {feedback.correct && <CheckCircle2 aria-hidden="true"/>}
            <span>{feedback.text}</span>
            {!feedback.correct && feedback.rejected && task && <>
              <span className="dc-first-hint-text">{say("Hint: think about what the company received and the owner's claim.", "تلميح: فكر في اللي دخل للشركة والحق اللي نشأ للمالك.")}</span>
              <details><summary>{say("Why?", "ليه؟")}</summary><p>{task.explanation[locale]}</p></details>
            </>}
          </div>}
          {choosing && <div className="dc-first-accounts" role="group" aria-label={say("Affected accounts", "الحسابات المتأثرة")}>
            {task?.choices?.map((choice) => {
              const selected = values.includes(choice.id);
              return <button key={choice.id} type="button" className="dc-first-account" aria-pressed={selected} disabled={pending}
                onClick={() => onDraft(selected ? values.filter((id) => id !== choice.id) : [...values, choice.id])}>
                <FoundationIcon kind={choice.icon ?? choice.id}/>
                <span>{choice.label[locale]}</span>
                {selected && <CheckCircle2 className="dc-first-account-check" aria-hidden="true"/>}
              </button>;
            })}
          </div>}

          {feedback?.correct ? (
            <button className="dc-first-primary" disabled={pending} onClick={onContinue}>{say("Next", "التالي")}</button>
          ) : ready && !completed ? (
            <button className="dc-first-primary" disabled={pending} onClick={() => void run(onFinish)}>{say("Collect reward · next mission", "استلم المكافأة · المهمة التالية")}</button>
          ) : completed ? (
            <Link className="dc-first-primary" href={`/${locale}/journey`}>{say("Back to your journey", "ارجع لشركتك")}</Link>
          ) : choosing ? (
            <button className="dc-first-primary" disabled={pending || !values.length} onClick={() => void run(() => onSubmit(values))}>{say("Check affected accounts", "تحقق من الحسابات")}</button>
          ) : !moved ? (
            <button className="dc-first-primary" disabled={pending} onClick={move}>{say("Move the investment", "انقل الاستثمار")}</button>
          ) : (
            <button className="dc-first-primary" disabled={pending} onClick={() => void run(() => onSubmit(["move"]))}>{say("I saw the movement · continue", "شاهدت الحركة · تابع")}</button>
          )}
          {!moved && step === 1 && <p className="dc-first-instruction">{say("Drag the amount into the company cashbox or press the button.", "اسحب المبلغ لخزنة الشركة أو اضغط على الزر.")}</p>}
          {storageWarning && <p className="dc-first-storage" role="status">{say("Storage unavailable; keep this tab open.", "التخزين المحلي غير متاح؛ اترك الصفحة مفتوحة.")}</p>}
        </div>

        <aside className="dc-first-help">
          {help && <div className="dc-first-help-popover">
            <p>{say("The owner and company are separate for accounting. Observe the funds before choosing the affected accounts.", "أموال المالك منفصلة محاسبيًا عن أموال الشركة. راقب حركة المبلغ ثم اختار الحسابات اللي اتأثرت.")}</p>
            <Link href={`/${locale}/academy?mission=business-world`}>{say("Company workshop", "ورشة الشركة")}</Link>
            <Link href={`/${locale}/bootcamp/accounting-reality`}>{say("Optional Accounting Reality practice", "واقع المحاسبة · تدريب اختياري")}</Link>
            <small>{say("Training activity, not professional evidence. Guest progress stays on this device.", "نشاط تدريبي، مش دليل مهني. تقدم الضيف محفوظ على الجهاز.")}</small>
          </div>}
          <button type="button" className="dc-first-help-button" aria-expanded={help} onClick={() => setHelp(!help)}><CircleHelp aria-hidden="true"/>{say("Help", "مساعدة")}</button>
        </aside>
      </section>
    </main>
  );
}
