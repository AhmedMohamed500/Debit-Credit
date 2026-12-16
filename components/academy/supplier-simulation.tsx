"use client";

import { useEffect, useState } from "react";
import { ArrowLeftRight, BookOpen, Boxes, Check, ClipboardList, FileText, Landmark, Lightbulb, RotateCcw, Target, TrendingUp } from "lucide-react";
import { supplierOpening, supplierProjection, supplierTip, supplierTransactions, supplierVariation, submitSupplierTransaction } from "@/lib/accounting/account-city-supplier";
import { projectAccountSimulation } from "@/lib/accounting/account-city-simulations";
import { gradeWorkbench, ledgerImpact, type Line } from "@/lib/accounting/workbench";
import { accountByCode } from "@/lib/accounting/account-city-pilot";
import { readPractice, writePractice } from "@/lib/student/guest-practice";
import type { Locale } from "@/types";

type SimulationState = {
  posted: number;
  moved: boolean;
  story: boolean;
  reviewed: boolean;
  variation: boolean;
  challenge: boolean;
};
export const supplierProgressKey = "debit-credit-account-city/supplier-sequence-v1";
const countFormat = new Intl.NumberFormat("en-EG");
const egp = (value: number) => countFormat.format(value);

export function readSupplierProgress(): SimulationState {
  const value = readPractice<Partial<SimulationState>>(supplierProgressKey, {});
  return {
    posted: Number.isInteger(value?.posted) && value.posted! >= 0 && value.posted! <= supplierTransactions.length ? value.posted! : 0,
    story: value?.story === true, moved: value?.moved === true, reviewed: value?.reviewed === true,
    variation: value?.variation === true, challenge: value?.challenge === true,
  };
}

export function supplierCompletedSteps(state: SimulationState) {
  return [state.story, state.moved, state.posted === supplierTransactions.length, state.reviewed, state.variation, state.challenge];
}

const actions = [Boxes, Landmark, RotateCcw] as const;

export function SupplierSimulation({ locale, stage, state, transaction, onChange, onSelectStage, onSelectTransaction }: {
  locale: Locale; stage: number; state: SimulationState; onChange: (state: SimulationState) => void;
  transaction: number | null; onSelectStage: (stage: number) => void; onSelectTransaction: (transaction: number) => void;
}) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const selected = Math.min(transaction ?? state.posted, state.posted, supplierTransactions.length - 1);
  const [example, setExample] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [challengeResult, setChallengeResult] = useState<boolean | null>(null);
  const [motion, setMotion] = useState(0);
  const [predicted, setPredicted] = useState("");
  const [predictionResult, setPredictionResult] = useState<boolean | null>(null);
  const [storyResult, setStoryResult] = useState<boolean | null>(null);
  const [variationSolved, setVariationSolved] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const current = supplierTransactions[selected];
  const accepted = selected < state.posted;
  const projection = projectAccountSimulation(supplierOpening, supplierTransactions, state.posted);
  const supplier = projection.rows.find((line) => line.code === "2100");
  const closing = supplier?.closing ?? 0;
  const label = (id: string) => {
    const account = accountByCode.get(id)!;
    return ar ? account.nameAr : account.nameEn;
  };

  function persist(latest: SimulationState) {
    const saved = writePractice(supplierProgressKey, latest);
    setSaveFailed(!saved);
    onChange(latest);
  }

  function mark(field: Exclude<keyof SimulationState, "posted">) {
    persist({ ...(saveFailed ? state : readSupplierProgress()), [field]: true });
  }

  function post(lines: Line[]) {
    const latest = saveFailed ? state : readSupplierProgress();
    const outcome = submitSupplierTransaction(latest.posted, selected, lines);
    if (outcome.result === "correct") { onSelectTransaction(selected); persist({ ...latest, posted: outcome.postedCount }); }
    return outcome.result === "order" ? say("Review the current transaction sequence.", "راجع ترتيب العمليات الحالية.")
      : outcome.result === "correct" ? current.reason[locale]
      : say("Review which account changes, its debit or credit direction, and the amount on the evidence.", "راجع الحساب اللي بيتغيّر، اتجاهه مدين ولا دائن، والمبلغ المثبت في المستند.");
  }

  function reset() {
    const latest = saveFailed ? state : readSupplierProgress();
    persist({ ...latest, posted: 0 });
    onSelectTransaction(0);
    setExample(false);
    setAnswer(null);
    writePractice(supplierProgressKey + "/draft", {});
    setChallengeResult(null);

  }

  const movement = Math.abs(supplierProjection(motion).rows.find((line) => line.code === "2100")?.closing ?? 0);
  const quizReady = state.posted === supplierTransactions.length;
  const challengeOptions = [3000, 7000, 10000, 15000];
  const journal = accepted || example ? current.entries : [];

  return <div className="fg-supplier" data-posted={state.posted}>
    {stage === 0 && <section className="fg-panel fg-stage-work">
      <h2><BookOpen aria-hidden />{say("The story behind the supplier balance", "حكاية رصيد المورد")}</h2>
      <p>{say("Mizan receives goods today and pays later. The invoice and receiving records show what the company owes until payment or an accepted return.", "ميزان بتستلم البضاعة النهارده وبتدفع بعدين. الفاتورة وإذن الاستلام بيثبتوا المبلغ المستحق لحد السداد أو قبول المرتجع.")}</p>
      <form className="fg-account-answer" onSubmit={(event) => { event.preventDefault(); const supported = new FormData(event.currentTarget).get("recognition") === "receipt"; setStoryResult(supported); if (supported) mark("story"); }}>
        <label>{say("When does the supplier obligation arise?", "إمتى ينشأ الالتزام للمورد؟")}<select name="recognition" required defaultValue="">
          <option value="">{say("Choose an event", "اختار الواقعة")}</option>
          <option value="order">{say("When an order is placed, before delivery", "عند إصدار أمر الشراء قبل التسليم")}</option>
          <option value="receipt">{say("When control transfers and payment is due under the credit purchase", "عند انتقال السيطرة واستحقاق الثمن وفق الشراء الآجل")}</option>
        </select></label><button className="fg-gold">{say("Check evidence", "راجع المستند")}</button>
      </form>
      {storyResult !== null && <p role="status">{storyResult ? say("Correct. The receipt and invoice support the obligation.", "صحيح. الاستلام والفاتورة بيدعموا إثبات الالتزام.") : say("Consider when the company received the goods and the obligation arose.", "راجع إمتى الشركة استلمت البضاعة وإمتى نشأ الالتزام.")}</p>}
    </section>}
    {stage === 1 && <section className="fg-panel fg-stage-work">
      <h2><ArrowLeftRight aria-hidden />{say("Move the supplier balance", "حرّك رصيد المورد")}</h2>
      <div className="fg-motion-controls">{[say("Opening", "افتتاحي"), ...supplierTransactions.map((item) => item.title[locale])].map((title, index) =>
        <button key={title} aria-pressed={motion === index} onClick={() => { setMotion(index); setPredicted(""); setPredictionResult(null); }}>{title}</button>)}</div>
      {motion > 0 && <form className="fg-account-answer" onSubmit={(event) => { event.preventDefault(); const correct = Number(predicted) === movement; setPredictionResult(correct); if (correct) mark("moved"); }}>
        <label>{say("Predict the supplier closing balance", "توقّع رصيد المورد بعد الحركة")}<input type="number" required min={0} value={predicted} onChange={(event) => setPredicted(event.target.value)} /></label>
        <button className="fg-gold">{say("Check balance", "راجع الرصيد")}</button>
      </form>}
      {predictionResult !== null && <p role="status">{predictionResult ? say("Correct · credit balance", "صحيح · رصيد دائن") + " " + egp(movement) : say("Review purchases, payments and returns, then try again.", "راجع المشتريات والسداد والمرتجعات وجرّب تاني.")}</p>}
      <p>{motion === 0 ? say("No opening supplier balance.", "رصيد المورد الافتتاحي صفر.") : supplierTransactions[motion - 1][predictionResult ? "reason" : "evidence"][locale]}</p>
      <meter hidden={motion > 0 && !predictionResult} min={0} max={15000} value={movement} aria-label={say("Simulated supplier balance", "رصيد المورد في العرض")} />
    </section>}
    {(stage === 2 || stage === 3) && <>
      <section className="fg-panel fg-transaction-deck">
        <h2><ClipboardList aria-hidden />{say("Transaction simulation · work through the documents in order", "محاكاة عملية · نفّذ العمليات بالترتيب")}</h2>
        <div className="fg-transactions">
          {supplierTransactions.map((item, index) => {
            const Icon = actions[index];
            return <button key={item.id} type="button" data-tone={["green", "blue", "purple"][index]}
              aria-pressed={index === selected} disabled={index > state.posted}
              onClick={() => { onSelectTransaction(index); setExample(false); }}>
              <Icon aria-hidden /><span><b>{item.title[locale]}</b><strong><bdi>{egp(item.entries[0].amount)} EGP</bdi></strong></span>
              <i>{index < state.posted ? <Check aria-label={say("Posted", "تم الترحيل")} /> : index + 1}</i>
            </button>;
          })}
        </div>
      </section>

    </>}
    {stage === 4 && <section className="fg-panel fg-stage-work">
      <h2><Boxes aria-hidden />{supplierVariation.title[locale]}</h2>
      <p>{supplierVariation.evidence[locale]}</p>
      <details><summary>{say("Inspect supporting evidence", "افحص المستند المؤيد")}</summary><p>{supplierVariation.missing[locale]}</p></details>
      <EntryForm draftId={supplierVariation.id} locale={locale} extraCodes={["1131", "2100", "1200"]} onSubmit={(lines) => {
        const correct = gradeWorkbench(supplierVariation, "post", lines) === "correct";
        setVariationSolved(correct);
        if (correct) mark("variation");
        return correct ? supplierVariation.reason[locale] : say("Check whether the company received or controlled the inventory yet.", "راجع هل البضاعة وصلت أو انتقلت السيطرة للشركة لسه.");
      }} />
      {variationSolved && <p><bdi>{egp(ledgerImpact(supplierOpening, supplierVariation.entries).totals.cash)} EGP</bdi> · {say("Bank movement in the separate case", "حركة البنك في الحالة المنفصلة")}</p>}
    </section>}
    <div className="fg-financial-grid">
      <section className="fg-panel"><h2><BookOpen aria-hidden />{say("Journal entry", "القيد المحاسبي")}</h2>
        {journal.length ? <><p>{current.title[locale]}{example && !accepted && <small> · {say("Worked example", "مثال محلول")}</small>}</p>
          <LedgerTable locale={locale} columns={[say("Account", "الحساب"), say("Debit", "مدين"), say("Credit", "دائن")]}
            rows={journal.map((line) => [label(line.code), line.side === "debit" ? egp(line.amount) : "—", line.side === "credit" ? egp(line.amount) : "—"])} /></>
          : <p>{say("Post a valid entry to see it here.", "رحّل قيد صحيح علشان تشوفه هنا.")}</p>}
        {stage === 2 && <div className="fg-journal-work" data-accepted={accepted}>
        <div className="fg-work-heading"><h3><FileText aria-hidden />{current.title[locale]}</h3>
          <button type="button" className="fg-quiet" onClick={() => setExample((shown) => !shown)} aria-pressed={example}>
            {example ? say("Close worked example", "اقفل المثال المحلول") : say("Show worked example", "اعرض مثال محلول")}
          </button>
        </div>
        <details><summary>{say("Inspect supporting evidence", "افحص المستند المؤيد")}</summary><p>{current.evidence[locale]}</p><p>{current.missing[locale]}</p></details>
        {accepted ? <div className="fg-posted"><p role="status">{current.reason[locale]}</p>
          {state.posted < supplierTransactions.length ? <button className="fg-gold" onClick={() => { onSelectTransaction(state.posted); setExample(false); }}>
            {say("Next transaction", "العملية التالية")}
          </button> : <button className="fg-gold" onClick={() => { onSelectStage(3); }}>{say("Review the result", "راجع النتيجة")}</button>}
        </div> : <EntryForm key={current.id} draftId={current.id} locale={locale} extraCodes={["4100", "5100", "1131"]} onSubmit={post} />}
        </div>}
      </section>
      <section className="fg-panel"><h2><Landmark aria-hidden />{say("Trade Payables ledger", "دفتر أستاذ الموردين")}</h2>
        <LedgerTable locale={locale} columns={[say("Description", "البيان"), say("Debit", "مدين"), say("Credit", "دائن")]}
          rows={[[say("Opening balance", "رصيد افتتاحي"), "0", "0"], ...supplierTransactions.slice(0, state.posted).map((item) => {
            const line = item.entries.find(({ code }) => code === "2100")!;
            return [item.title[locale], line.side === "debit" ? egp(line.amount) : "—", line.side === "credit" ? egp(line.amount) : "—"];
          }), [say("Total movements", "إجمالي الحركة"), egp(supplier?.debit ?? 0), egp(supplier?.credit ?? 0)]]} />
        <p className="fg-closing" data-closing={Math.abs(closing)}>{say("Closing balance", "الرصيد النهائي")} <bdi>{egp(Math.abs(closing))} EGP</bdi> {closing < 0 && say("(credit)", "(دائن)")}</p>
      </section>
      <section className="fg-panel"><h2><TrendingUp aria-hidden />{say("Financial impact", "الأثر على القوائم")}</h2>
        <div className="fg-impact">
          <section aria-labelledby="supplier-position-heading">
            <h3 id="supplier-position-heading"><Landmark aria-hidden />{say("Financial position", "قائمة المركز المالي")}</h3>
            <dl>
              <ImpactAmount label={say("Total assets", "إجمالي الأصول")} value={projection.closing.assets} />
              <ImpactAmount label={say("Total liabilities", "إجمالي الالتزامات")} value={projection.closing.liabilities} />
              <ImpactAmount label={say("Total equity", "إجمالي حقوق الملكية")} value={projection.closing.equity} />
            </dl>
          </section>
          <section aria-labelledby="supplier-income-heading">
            <h3 id="supplier-income-heading"><TrendingUp aria-hidden />{say("Income statement", "قائمة الدخل")}</h3>
            <dl><ImpactAmount label={say("Profit change", "التغيّر في الربح")} value={projection.totals.profit} /></dl>
          </section>
          <details>
            <summary>{say("Bank and inventory details", "تفاصيل البنك والمخزون")}</summary>
            <dl>
              <ImpactAmount label={say("Inventory movement", "حركة المخزون")} value={projection.rows.find((line) => line.code === "1200")?.closing ?? 0} />
              <ImpactAmount label={say("Bank movement", "حركة البنك")} value={projection.totals.cash} />
              <ImpactAmount label={say("Bank closing balance", "رصيد البنك النهائي")} value={projection.rows.find((line) => line.code === "1110")?.closing ?? 0} />
            </dl>
          </details>
        </div>
      </section>
    </div>
    <div className="fg-exercise-footer">
      <aside className="fg-panel fg-tip"><h2><Lightbulb aria-hidden />{say("Professional tip", "معلومة مهنية")}</h2><p>{supplierTip[locale]}</p></aside>
      <section className="fg-panel fg-challenge">
        <h2><Target aria-hidden />{say("Quick challenge", "تحدي سريع")}</h2>
        {quizReady ? <form onSubmit={(event) => {
          event.preventDefault();
          if (answer === null) return;
          const correct = answer === Math.abs(closing) + 8000;
          setChallengeResult(correct);
          if (correct && stage === 3) mark("reviewed");

        }}>
          <fieldset><legend>{say("After another EGP 8,000 credit purchase, what is the supplier balance?", "بعد شراء بضاعة إضافية بالأجل بـ ٨٬٠٠٠ جنيه، كام يبقى رصيد المورد؟")}</legend>
            <div>{challengeOptions.map((value) => <label key={value} data-result={answer === value && challengeResult !== null ? (challengeResult ? "correct" : "retry") : undefined}>
              <input type="radio" name="supplier-challenge" value={value} required checked={answer === value}
                onChange={() => { setAnswer(value); setChallengeResult(null); }} /><bdi>{egp(value)} EGP</bdi>
            </label>)}</div>
          </fieldset>
          <details><summary>{say("Hint", "تلميح")}</summary><p>{say("A purchase on credit increases the liability. Start from the posted closing balance.", "الشراء بالأجل بيزود الالتزام. ابدأ من الرصيد النهائي المرحّل.")}</p></details>
          <button type="submit" className="fg-gold">{say("Check answer", "راجع الإجابة")}</button>
          {challengeResult !== null && <p role="status">{challengeResult
            ? say("Correct. EGP 7,000 credit plus a new liability of EGP 8,000 gives EGP 15,000 credit.",
              "صح. الرصيد الدائن ٧٬٠٠٠ جنيه زائد الالتزام الجديد ٨٬٠٠٠ جنيه يساوي ١٥٬٠٠٠ جنيه دائن.")
            : say("Try again. This purchase adds to the previous liability.", "جرّب تاني. الشراء ده بيزود الالتزام السابق.")}</p>}
        </form> : <p>{say("Post all three transactions to unlock the balance challenge.", "رحّل العمليات الثلاث علشان تفتح تحدي الرصيد.")}</p>}
        {stage === 5 && quizReady && <IndependentChallenge locale={locale} onCorrect={() => mark("challenge")} />}
      </section>
    </div>
    {saveFailed && <p role="status">{say("Browser storage is unavailable. Practice continues for this visit.", "التخزين في المتصفح غير متاح. تقدر تكمل التدريب خلال الزيارة الحالية.")}</p>}
    {state.posted > 0 && <button type="button" className="fg-quiet" onClick={reset}><RotateCcw aria-hidden />{say("Reset transaction ledger", "ابدأ دفتر العمليات من جديد")}</button>}
  </div>;
}

function ImpactAmount({ label, value }: { label: string; value: number }) {
  return <div><dt>{label}</dt><dd><bdi>{egp(value)} EGP</bdi></dd></div>;
}

function IndependentChallenge({ locale, onCorrect }: { locale: Locale; onCorrect: () => void }) {
  const ar = locale === "ar";
  const [answer, setAnswer] = useState("");
  return <fieldset className="fg-independent">
    <legend>{ar ? "إنهاء الفترة: فيه صورة تانية من فاتورة سُجّلت بالفعل. تتصرف إزاي؟" : "Period close: a second copy of a posted invoice arrives. What do you do?"}</legend>
    <button type="button" onClick={() => setAnswer("retry")}>{ar ? "رحّل النسختين" : "Post both copies"}</button>
    <button type="button" onClick={() => { setAnswer("correct"); onCorrect(); }}>{ar ? "طابق المستندات وأوقف المكرر" : "Match the evidence and hold the duplicate"}</button>
    {answer && <p role="status">{answer === "correct" ? (ar ? "صحيح. التزام واحد يقابله قيد واحد بعد مطابقة الاستلام والفاتورة." : "Correct. Matching receipt and invoice confirms one liability and one entry.")
      : (ar ? "راجع رقم الفاتورة وإذن الاستلام قبل أي ترحيل." : "Check the invoice number and receipt before posting.")}</p>}
  </fieldset>;
}

type EntryDraft = { debit: string; credit: string; amount: string };
const emptyDraft: EntryDraft = { debit: "", credit: "", amount: "" };

function EntryForm({ locale, extraCodes, draftId, onSubmit }: { locale: Locale; extraCodes: string[]; draftId: string; onSubmit: (lines: Line[]) => string }) {
  const ar = locale === "ar";
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState(emptyDraft);
  const draftKey = supplierProgressKey + "/draft";
  useEffect(() => {
    const handle = requestAnimationFrame(() => setDraft(readPractice<Record<string, EntryDraft>>(draftKey, {})?.[draftId] ?? emptyDraft));
    return () => cancelAnimationFrame(handle);
  }, [draftId, draftKey]);
  function update(field: keyof EntryDraft, value: string) {
    const next = { ...draft, [field]: value };
    setDraft(next);
    setMessage("");
    writePractice(draftKey, { ...readPractice<Record<string, EntryDraft>>(draftKey, {}), [draftId]: next });
  }
  const choices = [...new Set(["1110", "1200", "2100", ...extraCodes])].sort();
  return <form className="fg-entry" onSubmit={(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const amount = Number(data.get("amount"));
    setMessage(onSubmit([
      { code: String(data.get("debit")), side: "debit", amount },
      { code: String(data.get("credit")), side: "credit", amount },
    ]));
  }}>
    {(["debit", "credit"] as const).map((side) => <label key={side}>{side === "debit" ? (ar ? "الحساب المدين" : "Debit account") : (ar ? "الحساب الدائن" : "Credit account")}
      <select name={side} required value={draft[side]} onChange={(event) => update(side, event.target.value)}><option value="">{ar ? "اختر حسابًا" : "Choose an account"}</option>
        {choices.map((id) => <option key={id} value={id}>{ar ? accountByCode.get(id)?.nameAr : accountByCode.get(id)?.nameEn}</option>)}
      </select>
    </label>)}
    <label>{ar ? "المبلغ بالجنيه" : "Amount (EGP)"}<input type="number" name="amount" value={draft.amount} onChange={(event) => update("amount", event.target.value)} inputMode="numeric" min={1} step={1} required /></label>
    <button type="submit" className="fg-gold">{ar ? "راجع القيد ورحّله" : "Check and post entry"}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}

function LedgerTable({ locale, columns, rows }: { locale: Locale; columns: string[]; rows: string[][] }) {
  return <div className="fg-table" tabIndex={0} role="region" aria-label={columns.join(", ")} dir={locale === "ar" ? "rtl" : "ltr"}>
    <table><thead><tr>{columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{rows.map(([name, ...values]) => <tr key={name}><th scope="row">{name}</th>
        {values.map((value, index) => <td key={columns[index + 1]}><bdi>{value}</bdi></td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}
