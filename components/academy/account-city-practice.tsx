"use client";

import { useEffect, useState } from "react";
import {
  accountByCode, gradePilot, pilotImpact, pilotByAccount,
} from "@/lib/accounting/account-city-pilot";
import { readPractice, writePractice } from "@/lib/student/guest-practice";
import type { Locale } from "@/types";

const key = "debit-credit-account-city-pilot-v1";
const modes = ["guided", "independent", "variation", "investigation"] as const;
const intervals = [1, 3, 7, 14, 30];
const day = 86_400_000;
type Mode = (typeof modes)[number];
type PracticeHistory = Record<string, { rounds: number; due: number }>;

export function AccountCityPractice({ code, locale, initialMode = "guided" }: { code: string; locale: Locale; initialMode?: Mode }) {
  const exercise = pilotByAccount.get(code)!;
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const [mode, setMode] = useState<Mode>(initialMode);
  const [debit, setDebit] = useState("");
  const [credit, setCredit] = useState("");
  const [amount, setAmount] = useState("");
  const [graded, setGraded] = useState<boolean | null>(null);
  const [saved, setSaved] = useState(true);
  const [worked, setWorked] = useState(false);
  const [history, setHistory] = useState<PracticeHistory>({});
  useEffect(() => {
    const handle = requestAnimationFrame(() => setHistory(readPractice(key, {})));
    return () => cancelAnimationFrame(handle);
  }, []);
  const independent = mode === "independent";
  const reverse = mode === "variation";
  const alternative = independent || reverse;
  const lesson = alternative ? exercise.variation : exercise.situation;
  const expected = alternative ? exercise.variationEntry : exercise.entry;
  const value = mode === "investigation" ? 15000 : 10000;
  const [reverseAnswer, setReverseAnswer] = useState("");
  const [attempted, setAttempted] = useState(false);
  const showImpact = graded === true || (worked && mode === "guided");
  const impacts = pilotImpact(expected, value);
  const pending = history[code];
  const declined = expected[1] === "4100" ? "1120" : "4100";
  const label = (id: string) => {
    const account = accountByCode.get(id)!;
    return ar ? account.nameAr : account.nameEn;
  };
  const selectable = [...new Set([...exercise.entry, ...exercise.variationEntry, "1100", "1110", "1120", "4100", "2100", "5100"])].sort();
  const fields = [
    ["assets", say("Assets", "الأصول")], ["liabilities", say("Liabilities", "الالتزامات")],
    ["equity", say("Equity", "حقوق الملكية")], ["revenue", say("Revenue", "الإيرادات")],
    ["expenses", say("Expenses", "المصروفات")], ["cash", say("Cash", "النقدية")],
    ["profit", say("Profit", "الربح")],
  ] as const;
  const format = new Intl.NumberFormat(ar ? "ar-EG" : "en-EG");
  function open(next: Mode) {
    setMode(next); setDebit(""); setCredit(""); setAmount(""); setGraded(null); setWorked(false);
    setReverseAnswer(""); setAttempted(false);
  }
  function recordReview(now: number) {
    const all = readPractice<PracticeHistory>(key, {});
    const previous = all[code];
    if (previous?.due > now) return;
    const rounds = Math.min(previous?.rounds ?? 0, intervals.length - 1);
    const next = { ...all, [code]: { rounds: rounds + 1, due: now + intervals[rounds] * day } };
    setSaved(writePractice(key, next));
    setHistory(next);
  }
  function checkEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const correct = reverse
      ? reverseAnswer === "alternate"
      : gradePilot(expected, [debit, credit], Number(amount), value);
    setAttempted(true);
    setGraded(correct);
    if (correct && (mode === "independent" || mode === "variation"))
      recordReview(performance.timeOrigin + event.timeStamp);
  }
  return <section className="ac-practice" aria-label={say("Account practice", "تدريب الحساب")}>
    <p>{exercise.purpose[locale]}</p>
    <nav aria-label={say("Practice modes", "أوضاع الممارسة")}>
      {modes.map((item, index) => <button type="button" key={item} aria-pressed={item === mode}
        onClick={() => open(item)}>{[
          say("Guided", "موجّه"), say("Independent", "مستقل"),
          say("What if?", "ماذا لو؟"), say("Correct an error", "صحّح الخطأ"),
        ][index]}</button>)}
    </nav>
    {pending?.due > 0 && <p>{say("Suggested review:", "المراجعة المقترحة:")}{" "}
      <time dateTime={new Date(pending.due).toISOString()}>{new Date(pending.due).toLocaleDateString(ar ? "ar-EG" : "en-GB")}</time>
    </p>}
    {reverse ? <p>{say("Which business event fits this entry?", "أي واقعة تفسّر القيد؟")}{" "}
      {say("Debit", "مدين")} {label(expected[0])} · {say("Credit", "دائن")} {label(expected[1])}{" "}
      <bdi>{format.format(value)} EGP</bdi></p> : <p>{lesson[locale]} <bdi>{format.format(value)} EGP</bdi></p>}
    {!alternative && <details open={mode === "guided"}><summary>{say("Supporting evidence", "المستند المؤيد")}</summary>
      <p>{exercise.document[locale]}</p></details>}
    {mode === "investigation" && <p>{say("Draft credit account:", "حساب الدائن في المسودة:")} {label(declined)}.
      {" "}{say("Replace the draft by entering the complete correct entry.", "استبدل المسودة بإدخال القيد الصحيح كاملًا.")}</p>}
    {mode === "guided" && attempted && <button type="button" onClick={() => setWorked((shown) => !shown)}>
      {say("Worked entry and effect", "القيد المحلول وأثره")}
    </button>}
    <form onSubmit={checkEntry}>
      {reverse ? <label>{say("Business event", "الواقعة")}<select required value={reverseAnswer} onChange={(event) => {
        setReverseAnswer(event.target.value); setGraded(null);
      }}><option value="">{say("Choose the event", "اختر الواقعة")}</option>
        <option value="base">{exercise.situation[locale]}</option><option value="alternate">{exercise.variation[locale]}</option>
      </select></label> : <>
      {([[say("Debit", "مدين"), debit, setDebit], [say("Credit", "دائن"), credit, setCredit]] as const).map(([title, value, update]) =>
        <label key={title}>{title}<select aria-label={title} required value={value} onChange={(event) => {
          update(event.target.value); setGraded(null);
        }}>
          <option value="">{say("Choose account", "اختر حسابًا")}</option>
          {selectable.map((id) => <option key={id} value={id}>{label(id)}</option>)}
        </select></label>)}
      <label>{say("Amount (EGP)", "المبلغ بالجنيه")}<input required type="number" min="1" step="1" value={amount}
        onChange={(event) => { setAmount(event.target.value); setGraded(null); }} /></label>
      </>}
      <button type="submit">{reverse ? say("Check the business event", "راجع الواقعة") : say("Check the journal entry", "راجع القيد")}</button>
    </form>
    {graded !== null && <p role="status">{graded
      ? say("Correct. Follow the changes below.", "القيد صحيح. تابع الأثر المحاسبي بالأسفل.")
      : say("Review whether the document shows a new transaction or a settlement. Check the affected accounts, their sides and the amount.",
        "راجع هل المستند يثبت عملية جديدة أم تسوية رصيد، ثم راجع الحسابات وأطرافها والمبلغ.")}</p>}
    {!saved && <p role="status">{say("Browser storage is unavailable.", "التخزين في المتصفح غير متاح.")}</p>}
    {showImpact && <>
      <table><caption>{say("Journal and ledger movement", "القيد وحركة الأستاذ")}</caption>
        <thead><tr><th>{say("Account", "الحساب")}</th><th>{say("Debit", "مدين")}</th><th>{say("Credit", "دائن")}</th>
          <th>{say("Change in normal balance", "التغيّر في الرصيد الطبيعي")}</th></tr></thead>
        <tbody>{impacts.rows.map((row) => <tr key={row.code}><th>{label(row.code)}</th><td>{format.format(row.debit)}</td>
          <td>{format.format(row.credit)}</td><td>{format.format(row.change)}</td></tr>)}</tbody></table>
      <dl>{fields.map(([id, title]) => <div key={id}><dt>{title}</dt><dd>{format.format(impacts.totals[id])}</dd></div>)}</dl>
      {code === "4100" && <p>{say("Revenue leg only above. For these goods, cost is EGP 6,000: debit cost of sales, credit inventory. Gross profit equals selling price less 6,000.",
        "الأثر بالأعلى لجانب الإيراد. تكلفة البضاعة هنا ٦٬٠٠٠ جنيه: مدين تكلفة المبيعات ودائن المخزون. مجمل الربح يساوي سعر البيع مطروحًا منه ٦٬٠٠٠.")}</p>}
      {code === "1300" && mode !== "variation" && <p>{say("Investing cash outflow for this qualifying purchase. Depreciation is a separate event.",
        "دفع نقدي ضمن الأنشطة الاستثمارية في الحالة. الإهلاك عملية منفصلة.")}</p>}
    </>}
    <small>{say("IFRS references for these fictional exercises:", "مراجع IFRS لهذه التمارين الافتراضية:")} {exercise.references.join(" · ")}</small>
  </section>;
}
