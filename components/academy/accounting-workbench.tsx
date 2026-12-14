"use client";

import { useEffect, useState } from "react";
import { FileText, Lightbulb, Scale } from "lucide-react";
import { accountByCode } from "@/lib/accounting/account-city-pilot";
import { references } from "@/lib/accounting/account-content-assurance";
import { gradeWorkbench, ledgerImpact, needsJournal, type AccountingCase, type Decision, type Line } from "@/lib/accounting/workbench";
import { emptyMastery, masteryKey, masteryStatus, recordMastery, type Mastery } from "@/lib/accounting/mastery";
import { readPractice, writePractice } from "@/lib/student/guest-practice";
import type { Locale } from "@/types";

const blank = (): Line => ({ code: "", side: "debit", amount: 0 });
const decisions = ["post", "hold", "correct", "review-estimate", "reject", "escalate"] as const;
const statuses = {
  new: ["Not practiced", "لم تبدأ"], learning: ["Learning", "بتتعلّم"],
  practiced: ["Practiced successfully", "تدريب ناجح"], review: ["Ready for review", "حان وقت المراجعة"],
  demonstrated: ["Understood varied cases in local practice", "طبّقت الفهم في حالات متنوعة محليًا"],
};

export function AccountingWorkbench({ cases, locale, scope }: { cases: AccountingCase[]; locale: Locale; scope: string }) {
  const [active, setActive] = useState(cases[0].id);
  const scenario = cases.find((item) => item.id === active) ?? cases[0];
  return <section className="ac-practice" aria-label={locale === "ar" ? "معمل القيود والقرار" : "Accounting decision lab"}>
    <label>{locale === "ar" ? "ملف العمل" : "Work file"} <select value={active} onChange={(event) => setActive(event.target.value)}>
      {cases.map((item) => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}
    </select></label>
    <CaseFile key={scenario.id} scenario={scenario} locale={locale} scope={scope} />
  </section>;
}

export function CaseFile({ scenario, locale, scope, onAccepted, saveDraft = false }: {
  scenario: AccountingCase; locale: Locale; scope: string; onAccepted?: () => void; saveDraft?: boolean;
}) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const [opened, setOpened] = useState(false);
  const [hint, setHint] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [decision, setDecision] = useState<Decision | "">("");
  const [rows, setRows] = useState<Line[]>([blank(), { ...blank(), side: "credit" }]);
  const [result, setResult] = useState("");
  const [badge, setBadge] = useState<keyof typeof statuses>("new");
  const [due, setDue] = useState(0);
  const [why, setWhy] = useState("");
  const [whyChecked, setWhyChecked] = useState(false);
  const [reverse, setReverse] = useState("");
  const [reverseChecked, setReverseChecked] = useState(false);
  const key = `${masteryKey}/${scope}`;
  const draftKey = `${key}/draft/${scenario.id}`;
  const [loadedDraft, setLoadedDraft] = useState(false);
  useEffect(() => {
    if (!saveDraft) return;
    const draft = readPractice<{ decision: Decision | ""; rows: Line[] } | null>(draftKey, null);
    if (draft && Array.isArray(draft.rows) && draft.rows.length >= 2 && draft.rows.length <= 8) {
      setDecision(draft.decision); setRows(draft.rows);
    }
    setLoadedDraft(true);
  }, [draftKey, saveDraft]);
  useEffect(() => {
    if (saveDraft && loadedDraft) writePractice(draftKey, { decision, rows });
  }, [draftKey, loadedDraft, saveDraft, decision, rows]);
  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      const stored = readPractice<Mastery>(key, emptyMastery);
      setBadge(masteryStatus(stored, performance.timeOrigin + performance.now()));
      setDue(stored.due);
    });
    return () => cancelAnimationFrame(handle);
  }, [key]);
  const labels = [
    say("Post supported entry", "رحّل القيد المؤيد"), say("Hold and request clarification", "أوقف واطلب توضيحًا"),
    say("Correct the opening books", "صحّح افتتاح الدفاتر"), say("Apply a revised estimate", "طبّق تقديرًا معدّلًا"),
    say("Reject the duplicate posting", "ارفض ترحيل النسخة المكررة"), say("Escalate for investigation", "صعّد للتحقيق"),
  ];
  const reasonOptions = [
    ["date", say("Use the earliest document date as the posting date in every case.", "استخدم أول تاريخ مستند كموعد الترحيل في كل الحالات.")],
    ["supported", scenario.reason[locale]],
    ["balance", say("Equal debits and credits are sufficient evidence.", "تساوي المدين والدائن دليل كافٍ للترحيل.")],
  ];
  const firstOption = scenario.id.length % reasonOptions.length;
  const orderedReasons = [...reasonOptions.slice(firstOption), ...reasonOptions.slice(0, firstOption)];
  const explained = whyChecked && why === "supported";
  const accounts = [...new Set([...scenario.entries, ...(scenario.alternatives ?? []).flat()].map(({ code }) => code)
    .concat("1110", "2100", "1200", "3150", "4100", "4200", "2123", "5010"))].sort();
  const name = (code: string) => ar ? accountByCode.get(code)?.nameAr : accountByCode.get(code)?.nameEn;
  const impacts = ledgerImpact(scenario.opening ?? [], explained && needsJournal(decision) ? rows : []);
  const format = new Intl.NumberFormat(ar ? "ar-EG" : "en-EG");
  const number = (value: number) => format.format(value);
  const debitTotal = rows.filter((row) => row.side === "debit").reduce((total, row) => total + row.amount, 0);
  const creditTotal = rows.filter((row) => row.side === "credit").reduce((total, row) => total + row.amount, 0);
  const steps = [
    say("Inspect documents", "فحص المستندات"),
    say("Decide", "اتخاذ القرار"),
    say("Prepare journal", "تجهيز القيد"),
    say("Review response", "مراجعة الإجابة"),
    say("Explain and complete", "تفسير وإتمام"),
  ];
  const journalReady = rows.every((row) => row.code && row.amount > 0);
  const activeStep = result === "correct" ? 4 : !opened ? 0 : !decision ? 1 : needsJournal(decision) && !journalReady ? 2 : 3;
  const signed = (value: number) => value === 0 ? "—" : `${number(Math.abs(value))} ${value > 0 ? say("Dr", "مدين") : say("Cr", "دائن")}`;
  function update(index: number, change: Partial<Line>) {
    setRows((current) => current.map((item, key) => index === key ? { ...item, ...change } : item));
    setResult("");
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answer = needsJournal(decision) ? rows : [];
    const grade = gradeWorkbench(scenario, decision, answer);
    setAttempted(true);
    setResult(grade);
    setWhy(""); setWhyChecked(false);
    if (grade !== "correct") save(grade, false, event.timeStamp);
  }
  function save(grade: string, independent: boolean, timestamp: number) {
    const now = performance.timeOrigin + timestamp;
    const next = recordMastery(readPractice<Mastery>(key, emptyMastery), scenario.id, grade, independent, now);
    writePractice(key, next);
    setBadge(masteryStatus(next, now));
    setDue(next.due);
  }
  const feedback: Record<string, string> = {
    evidence: say("Open the evidence before deciding.", "افتح المستند قبل اختيار القرار."),
    decision: say("Check what the documents establish as of the posting date.", "راجع ما تثبته المستندات في تاريخ الترحيل."),
    amount: say("Choose each account and enter a positive whole amount.", "اختر حساب كل سطر وأدخل مبلغًا صحيحًا موجبًا."),
    unbalanced: say("Debit and credit totals differ. Reconcile the lines before posting.", "إجماليا المدين والدائن مختلفان. طابق السطور قبل الترحيل."),
    treatment: say("Your entry balances. Review recognition, cost and the counterpart under the facts.", "قيدك متوازن. راجع الاعتراف والتكلفة والطرف المقابل حسب الوقائع."),
    correct: say("The decision and entry match the evidence.", "القرار والقيد متفقان مع المستندات."),
  };
  return <article className="ag-case-file">
    {scope.startsWith("lifecycle/") && <ol className="ag-case-steps" aria-label={say("Mission steps", "خطوات المهمة")}>
      {steps.map((label, index) => <li key={label} aria-current={index === activeStep && !explained ? "step" : undefined} data-reached={index < activeStep || explained}>
        <bdi>{index + 1}</bdi><span>{label}</span>
      </li>)}
    </ol>}
    <div className="ag-case-layout">
    <section className="ag-case-document" aria-label={say("Source document", "المستند المؤيد")}>
      <details onToggle={(event) => { if (event.currentTarget.open) setOpened(true); }}>
        <summary>{say("Open the source file", "افتح الملف المؤيد")}</summary>
        <div className="ag-document-sheet">
          <b><FileText aria-hidden /> Mizan Trading</b>
          <p>{scenario.evidence[locale]}</p>
        </div>
      </details>
      <div className="ag-document-art" aria-hidden />
      {attempted && <button type="button" disabled={hint} onClick={(event) => {
        setHint(true);
        save("hint", false, event.timeStamp);
      }}><Lightbulb aria-hidden />{say("Evidence hint", "تلميح على المستند")}</button>}
      {hint && <p>{scenario.missing[locale]}</p>}
    </section>
    <div className="ag-case-editor">
    <h3>{scenario.title[locale]}</h3>
    <p>{statuses[badge][ar ? 1 : 0]}{due > 0 && ` · ${new Date(due).toLocaleDateString(ar ? "ar-EG" : "en-GB")}`}</p>
    <form onSubmit={(event) => {
      if (!opened) { event.preventDefault(); setResult("evidence"); return; }
      submit(event);
    }}>
      <label>{say("Accounting decision", "القرار المحاسبي")}<select aria-label={say("Accounting decision", "القرار المحاسبي")} required
        value={decision} onChange={(event) => { setDecision(event.target.value as Decision); setResult(""); }}>
        <option value="">{say("Choose a decision", "اختر القرار")}</option>
        {decisions.map((item, index) => <option key={item} value={item}>{labels[index]}</option>)}
      </select></label>
      {(decision === "" || needsJournal(decision)) && <fieldset className="ac-journal-lines" disabled={decision === ""}><legend>{say("Journal entry", "قيد اليومية")}</legend>
        <div className="ag-journal-heading" aria-hidden="true">
          <span>{say("Account", "الحساب")}</span><span>{say("Side", "الطرف")}</span>
          <span>{say("Debit", "مدين")}</span><span>{say("Credit", "دائن")}</span>
        </div>
        {rows.map((item, index) => <div className="ag-journal-row" key={index}>
          <label>{say("Account", "الحساب")} {index + 1}<select aria-label={`${say("Account", "الحساب")} ${index + 1}`} required value={item.code} onChange={(event) => update(index, { code: event.target.value })}>
            <option value="">{say("Choose account", "اختر الحساب")}</option>
            {accounts.map((code) => <option key={code} value={code}>{name(code)}</option>)}
          </select></label>
          <label>{say("Side", "الطرف")} {index + 1}<select value={item.side} onChange={(event) => update(index, { side: event.target.value as Line["side"] })}>
            <option value="debit">{say("Debit", "مدين")}</option><option value="credit">{say("Credit", "دائن")}</option>
          </select></label>
          <label className={`ag-journal-amount is-${item.side}`}>{say("Amount", "المبلغ")} {index + 1}<input type="number" min="1" max="999999999" required value={item.amount || ""}
            onChange={(event) => update(index, { amount: Number(event.target.value) })} /></label>
          {rows.length > 2 && <button type="button" onClick={() => { setRows(rows.filter((_, key) => key !== index)); setResult(""); }}>{say("Remove line", "احذف السطر")}</button>}
        </div>)}
        <output className="ag-journal-totals">
          <span>{say("Total debit", "إجمالي المدين")} <bdi>{number(debitTotal)}</bdi></span>
          <span>{say("Total credit", "إجمالي الدائن")} <bdi>{number(creditTotal)}</bdi></span>
          {debitTotal > 0 && debitTotal === creditTotal && <span>{say("Balanced", "متوازن")}</span>}
        </output>
        {rows.length < 8 && <button type="button" onClick={() => { setRows([...rows, blank()]); setResult(""); }}>{say("Add a journal line", "أضف سطر قيد")}</button>}
      </fieldset>}
      <button type="submit">{say("Check my decision and entry", "راجع قراري والقيد")}</button>
    </form>
    {result && <p role="status">{feedback[result]}</p>}
    </div>
    <aside className="ag-case-reference">
      <b><Scale aria-hidden /> {say("Accounting reference", "المرجع المحاسبي")}</b>
      <a href={references[scenario.source].url}>{references[scenario.source].label}</a>
    </aside>
    </div>
    {result === "correct" && <>
      <label>{say("Explain why", "اشرح السبب")}<select value={why} onChange={(event) => { setWhy(event.target.value); setWhyChecked(false); }}>
        <option value="">{say("Choose the reason", "اختر السبب")}</option>
        {orderedReasons.map(([id, reason]) => <option key={id} value={id}>{reason}</option>)}
      </select></label>
      <button type="button" disabled={!why || whyChecked} onClick={(event) => {
        setWhyChecked(true);
        if (why === "supported") {
          save("correct", !hint && !readPractice<Mastery>(key, emptyMastery).errors[scenario.id], event.timeStamp);
          onAccepted?.();
        }
        else save("reason", false, event.timeStamp);
      }}>{say("Check my explanation", "راجع تفسيري")}</button>
      {whyChecked && <p role="status">{explained ? scenario.reason[locale] : say("Identify the fact that changes recognition or measurement.", "حدّد الواقعة اللي بتغيّر الاعتراف أو القياس.")}</p>}
      {explained && impacts.rows.length > 0 && <>
        <div className="ac-ledger-scroll"><table><caption>{say("Opening, movement and closing by account", "رصيد الافتتاح والحركة والإقفال لكل حساب")}</caption>
          <thead><tr>{[say("Account", "الحساب"), say("Opening", "الافتتاح"), say("Debit", "مدين"), say("Credit", "دائن"), say("Closing", "الإقفال")].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead>
          <tbody>{impacts.rows.map((row) => <tr key={row.code}><th>{name(row.code)}</th><td>{signed(row.opening)}</td>
            <td>{number(row.debit)}</td><td>{number(row.credit)}</td><td>{signed(row.closing)}</td></tr>)}</tbody>
        </table></div>
        {impacts.totals.purchases ? <p>{say("Purchases clearing movement", "حركة تجميع المشتريات")} {number(impacts.totals.purchases)}. {say("Determine inventory and profit at period end.", "حدّد المخزون والربح في نهاية الفترة.")}</p> :
          <dl>{([
            ["assets", say("Assets", "الأصول")], ["liabilities", say("Liabilities", "الالتزامات")],
            ["equity", say("Equity", "حقوق الملكية")], ["cash", say("Cash", "النقدية")], ["profit", say("Profit", "الربح")],
            ["revenue", say("Revenue", "الإيراد")], ["expenses", say("Expenses", "المصروفات")],
          ] as const).map(([id, label]) => <div key={id}><dt>{label}</dt><dd>{number(impacts.totals[id])}</dd></div>)}</dl>}
      </>}
      {explained && scenario.reverse && <details>
        <summary>{say("Reverse journal challenge", "تحدّي القيد العكسي")}</summary>
        <label>{say("Which business event does this entry describe?", "القيد يصف أنهي واقعة؟")}
          <select value={reverse} onChange={(event) => { setReverse(event.target.value); setReverseChecked(false); }}>
            <option value="">{say("Choose an event", "اختر الواقعة")}</option>
            {scenario.reverse.choices.map((answer, index) => <option key={answer.en} value={index}>{answer[locale]}</option>)}
          </select>
        </label>
        <button type="button" disabled={!reverse} onClick={() => setReverseChecked(true)}>{say("Check the event", "راجع الواقعة")}</button>
        {reverseChecked && <p role="status">{Number(reverse) === scenario.reverse.correct ?
          say("The event matches the journal.", "الواقعة تطابق القيد.") :
          say("Trace the movement between the two receivable accounts.", "تتبّع الحركة بين حسابَي الذمم المدينة.")}</p>}
      </details>}
    </>}
  </article>;
}
