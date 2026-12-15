"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ClipboardList, Landmark, PackageCheck, Receipt, RotateCcw, Wallet } from "lucide-react";
import { accountByCode } from "@/lib/accounting/account-city-pilot";
import { references } from "@/lib/accounting/account-content-assurance";
import { projectReality, readRealityRun, realityAccounts, realityEvents, realityStorageKey, submitReality, type RealityMode, type RealitySave } from "@/lib/accounting/reality-pilot";
import { readPractice, writePractice } from "@/lib/student/guest-practice";
import type { Line } from "@/lib/accounting/workbench";
import type { Locale } from "@/types";

const icons = [Wallet, PackageCheck, Landmark, Receipt, ClipboardList];
const newSave = (): RealitySave => ({ guided: { posted: 0, revealed: false }, independent: { posted: 0, revealed: false } });
const loadSave = (): RealitySave => {
  const stored = readPractice<Partial<RealitySave>>(realityStorageKey, {});
  return { guided: readRealityRun(stored.guided), independent: readRealityRun(stored.independent) };
};
const format = new Intl.NumberFormat("en-EG");
const money = (value: number) => format.format(value || 0);
const accountMetrics = new Map<string, keyof ReturnType<typeof labels>>([
  ["1110", "bank"], ["1200", "inventory"], ["2100", "payables"],
  ["2123", "contract"], ["3100", "capital"], ["4200", "revenue"],
]);

function labels(locale: Locale) {
  const ar = locale === "ar";
  return {
    bank: ar ? "البنك" : "Bank",
    inventory: ar ? "المخزون" : "Inventory",
    payables: ar ? "الموردون" : "Trade payables",
    contract: ar ? "التزامات العقود" : "Contract liabilities",
    capital: ar ? "رأس المال" : "Capital",
    revenue: ar ? "إيراد الخدمات" : "Service revenue",
    profit: ar ? "الربح قبل الضريبة" : "Profit before tax",
  };
}

function accountName(code: string, locale: Locale) {
  const account = accountByCode.get(code);
  return (locale === "ar" ? account?.nameAr : account?.nameEn) ?? code;
}

export function AccountingReality({ locale, standalone = false }: { locale: Locale; standalone?: boolean }) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const names = labels(locale);
  const [mode, setMode] = useState<RealityMode>("guided");
  const [save, setSave] = useState(newSave);
  const [ready, setReady] = useState(false);
  const [memoryOnly, setMemoryOnly] = useState(false);
  const [review, setReview] = useState<number | null>(null);
  const [failure, setFailure] = useState<ReturnType<typeof submitReality> | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const nextControl = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const run = save[mode];
  const finished = run.posted === realityEvents.length && review === null;
  const index = review ?? Math.min(run.posted, realityEvents.length - 1);
  const event = realityEvents[index];
  const Icon = icons[index];
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const ledger = projectReality(run.posted);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setSave(loadSave());
      setMode(readPractice<unknown>(realityStorageKey + "/mode", "guided") === "independent" ? "independent" : "guided");
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (memoryOnly) return;
    function refresh(event: StorageEvent) {
      if (event.key !== realityStorageKey) return;
      setSave(loadSave());
      setReview(null);
      setFailure(null);
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [memoryOnly]);

  useEffect(() => {
    if (review !== null) nextControl.current?.focus();
  }, [review]);

  function persist(next: RealitySave) {
    setSave(next);
    setMemoryOnly(!writePractice(realityStorageKey, next));
  }

  function switchMode(nextMode: RealityMode) {
    setMode(nextMode);
    setReview(null);
    setFailure(null);
    setConfirmReset(false);
    writePractice(realityStorageKey + "/mode", nextMode);
  }

  function reveal() {
    const latest = memoryOnly ? save : loadSave();
    if (latest[mode].posted !== index) return setSave(latest);
    persist({ ...latest, [mode]: { ...latest[mode], revealed: true } });
  }

  function submit(lines: Line[] = [], prediction?: number) {
    const latest = memoryOnly ? save : loadSave();
    const result = submitReality(latest[mode], index, mode, lines, prediction);
    if (result.status === "correct") {
      persist({ ...latest, [mode]: result.next });
      setReview(index);
      setFailure(null);
      return;
    }
    setSave(latest);
    setFailure(result);
  }

  function submitForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    submit((["debit", "credit"] as const).map((side) => ({
      code: String(fields.get(side)),
      side,
      amount: Number(fields.get(side + "Amount")),
    })), Number(fields.get("prediction")));
  }

  function advance() {
    setReview(null);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function reset() {
    const latest = memoryOnly ? save : loadSave();
    persist({ ...latest, [mode]: newSave()[mode] });
    setReview(null);
    setFailure(null);
    setConfirmReset(false);
    requestAnimationFrame(() => heading.current?.focus());
  }

  const upset = failure?.status === "treatment" ? failure.hypothetical : null;
  const changed = upset ? Object.entries(upset.measures).filter(([key, value]) => value !== ledger.measures[key as keyof typeof names]) : [];
  const relevant = review !== null ? event.entries.flatMap(({ code }) => {
    const metric = accountMetrics.get(code);
    return metric ? [metric] : [];
  }) : mode === "guided" ? [event.metric] : [];
  const before = review === null ? ledger.measures : projectReality(review).measures;

  return <main className="reality" aria-busy={!ready} data-mode={mode} data-posted={run.posted}>
    <header className="reality-nav">
      <div><a className="reality-back" href={standalone ? `https://debit-credit-nine.vercel.app/${locale}` : `/${locale}/bootcamp?mission=business-world&practice=free`}><BookOpen aria-hidden />{standalone ? "Debit & Credit" : say("Accounting foundations", "أساسيات المحاسبة")}</a>
        <span className="reality-company">Mizan Trading &amp; Services</span></div>
      <a className="reality-language" href={`/${ar ? "en" : "ar"}/bootcamp/accounting-reality${standalone ? "/" : ""}`} lang={ar ? "en" : "ar"}>{ar ? "English" : "العربية"}</a>
    </header>
    <div className="reality-wrap">
      <div className="reality-intro">
        <div><p>{say("Accounting Reality", "واقع المحاسبة")}</p><h1 tabIndex={-1} ref={heading}>{finished ? say("Review the company books", "راجع دفاتر الشركة") : event.title[locale]}</h1></div>
        <div className="reality-modes" role="group" aria-label={say("Practice mode", "طريقة التدريب")}>
          <button type="button" disabled={!ready} aria-pressed={mode === "guided"} onClick={() => switchMode("guided")}>{say("Guided", "تجربة موجّهة")}</button>
          <button type="button" disabled={!ready} aria-pressed={mode === "independent"} onClick={() => switchMode("independent")}>{say("Independent", "تدريب مستقل")}</button>
        </div>
      </div>
      <div className="reality-progress">
        <span>{finished ? say("Five events posted", "تم ترحيل العمليات الخمس") : say("Business event", "عملية الشركة")}</span>
        <progress value={run.posted} max={realityEvents.length} aria-label={say("Posted events", "العمليات المرحّلة")} />
        <bdi>{finished ? realityEvents.length : index + 1} / {realityEvents.length}</bdi>
      </div>

      {finished ? <section className="reality-finish">
        <CheckCircle2 aria-hidden /><h2>{say("The company is in balance", "دفاتر الشركة متوازنة")}</h2>
        <p>{say("You moved from opening the company to earning its first service revenue.", "بدأت بتأسيس الشركة ووصلت لإثبات أول إيراد خدمة.")}</p>
        <dl className="reality-summary">
          <Fact label={say("Assets", "الأصول")} value={ledger.totals.assets} />
          <Fact label={say("Liabilities", "الالتزامات")} value={ledger.totals.liabilities} />
          <Fact label={say("Equity", "حقوق الملكية")} value={ledger.totals.equity} />
          <Fact label={names.profit} value={ledger.totals.profit} />
        </dl>
        <bdi className="reality-equation">{money(ledger.totals.assets)} = {money(ledger.totals.liabilities)} + {money(ledger.totals.equity)} EGP</bdi>
        {mode === "guided" && <button className="reality-primary" type="button" onClick={() => switchMode("independent")}>{say("Try independently", "ابدأ التدريب المستقل")}<Arrow aria-hidden /></button>}
      </section> : <article className="reality-event" key={mode + event.id} data-event={event.id}>
        <div className="reality-scene" data-art={event.art} data-action={run.revealed || review !== null}>
          <span className="reality-location"><Icon aria-hidden />{event.location[locale]}</span>
          {relevant.length > 0 && <div className="reality-scene-accounts" aria-label={say("Current book balances", "الأرصدة المرحّلة الحالية")}>
            {relevant.map((key) => <span key={key}>{names[key]}<bdi>{review !== null && <del>{money(before[key])}</del>}{money(ledger.measures[key])} EGP</bdi></span>)}
          </div>}
        </div>
        <div className="reality-task">
          {review !== null ? <>
            <h2><CheckCircle2 aria-hidden />{say("Entry posted", "القيد اترحّل")}</h2>
            <p>{event.reason[locale]}</p>
            <EntryTable locale={locale} lines={event.entries} />
            <button ref={nextControl} type="button" className="reality-primary" onClick={advance}>
              {run.posted === realityEvents.length ? say("Review final results", "راجع النتائج النهائية") : say("Continue to next event", "كمّل للعملية التالية")}<Arrow aria-hidden />
            </button>
          </> : <>
            <h2>{event.action[locale]}</h2>
            <p>{run.revealed ? event.evidence[locale] : say("Open the business document to see what happened.", "افتح مستند العملية وشوف إيه اللي حصل.")}</p>
            {!run.revealed ? <button type="button" className="reality-primary" disabled={!ready} onClick={reveal}><Icon aria-hidden />{event.action[locale]}</button>
              : <>
                <div className="reality-document"><Icon aria-hidden />{event.document[locale]} <bdi>{event.ref}</bdi></div>
                {mode === "guided" ? <button type="button" className="reality-primary" onClick={() => submit()}>{say("Post and see what changes", "رحّل وشوف إيه اللي هيتغيّر")}<Arrow aria-hidden /></button>
                  : <form className="reality-form" onSubmit={submitForm} onChange={() => failure && setFailure(null)}>
                    {(["debit", "credit"] as const).map((side) => {
                      const sideLabel = side === "debit" ? say("Debit", "مدين") : say("Credit", "دائن");
                      return <div className="reality-form-line" key={side}>
                        <label>{sideLabel}<select name={side} required defaultValue=""><option value="">{say("Choose an account", "اختار حساب")}</option>{realityAccounts.map((code) => <option key={code} value={code}>{accountName(code, locale)}</option>)}</select></label>
                        <label>{sideLabel} · EGP<input name={side + "Amount"} type="number" min={1} max={999999999} required inputMode="numeric" /></label>
                      </div>;
                    })}
                    <label>{say("Predict the amount after posting", "توقّع القيمة بعد الترحيل")} · {names[event.metric]}<input name="prediction" type="number" required inputMode="numeric" /></label>
                    {failure && <div className="reality-feedback" role="status"><strong>{say("Review and retry", "راجع وجرّب تاني")}</strong><p>
                      {failure.status === "unbalanced" ? say("Debit and credit totals differ. Balance the entry first.", "مجموع المدين مختلف عن الدائن. وازن القيد الأول.")
                        : failure.status === "prediction" ? say("Check the opening balance and the direction of the change. The entry is still pending.", "راجع الرصيد قبل العملية واتجاه الحركة. القيد لسه ما اترحّلش.")
                        : failure.status === "treatment" ? event.misconception[locale]
                        : failure.status === "closed" ? say("The current event changed. Open its document again.", "العملية الحالية اتغيّرت. افتح مستندها من جديد.")
                        : say("Choose two distinct accounts and enter positive whole amounts.", "اختار حسابين مختلفين واكتب مبالغ صحيحة موجبة.")}</p>
                      {upset && changed.length > 0 && <><span>{say("Hypothetical balances only", "أرصدة افتراضية للتوضيح فقط")}</span><dl>{changed.map(([key, value]) => <Fact key={key} label={names[key as keyof typeof names]} value={value} />)}</dl></>}
                    </div>}
                    <button className="reality-primary" type="submit">{say("Check and post", "راجع القيد ورحّله")}<Arrow aria-hidden /></button>
                  </form>}
              </>}
          </>}
        </div>
      </article>}
      <Books locale={locale} ledger={ledger} />
      <details className="reality-panel">
        <summary>{say("Scenario assumptions and sources", "افتراضات الحالة والمراجع")}</summary>
        <p>{say("Fictional learning case. Zero opening balances, perpetual inventory, no tax, discounts or service costs. The qualifying contract allocates EGP 3,000 to each of two distinct services. The first is recognized on completion.", "حالة تدريب افتراضية. الأرصدة الافتتاحية صفر، والجرد مستمر، وبدون ضرائب أو خصومات أو تكاليف للخدمة. العقد المستوفي للشروط يخصص ٣٬٠٠٠ جنيه لكل خدمة من خدمتين متميزتين، ويُثبت إيراد الأولى عند اكتمالها.")}</p>
        <ul>{(["framework", "inventory", "revenue"] as const).map((key) => <li key={key}><a href={references[key].url}>{references[key].label}</a></li>)}</ul>
      </details>
      {memoryOnly && <p role="status">{say("Browser storage is unavailable. Progress is available for this visit.", "التخزين في المتصفح غير متاح. التقدم متاح خلال الزيارة الحالية.")}</p>}
      {run.posted + Number(run.revealed) > 0 && <div className="reality-reset">
        {confirmReset ? <><span>{say("Restart this mode from the first event?", "تبدأ الوضع الحالي من أول عملية؟")}</span><button type="button" onClick={reset}>{say("Restart this mode", "ابدأ الوضع من جديد")}</button><button type="button" onClick={() => setConfirmReset(false)}>{say("Cancel", "إلغاء")}</button></>
          : <button type="button" onClick={() => setConfirmReset(true)}><RotateCcw aria-hidden />{say("Restart practice", "إعادة التدريب")}</button>}
      </div>}
    </div>
  </main>;
}

function Fact({ label, value }: { label: string; value: number }) {
  return <div><dt>{label}</dt><dd><bdi>{money(value)} EGP</bdi></dd></div>;
}

function EntryTable({ locale, lines }: { locale: Locale; lines: readonly Line[] }) {
  const ar = locale === "ar";
  return <table><thead><tr><th scope="col">{ar ? "الحساب" : "Account"}</th><th scope="col">{ar ? "مدين" : "Debit"}</th><th scope="col">{ar ? "دائن" : "Credit"}</th></tr></thead>
    <tbody>{lines.map(({ code, side, amount }) => <tr key={side}><th scope="row">{accountName(code, locale)}</th>
      <td><bdi>{side === "debit" ? money(amount) : "—"}</bdi></td><td><bdi>{side === "credit" ? money(amount) : "—"}</bdi></td></tr>)}</tbody></table>;
}

function Books({ locale, ledger }: { locale: Locale; ledger: ReturnType<typeof projectReality> }) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  return <details className="reality-panel" data-books>
    <summary><BookOpen aria-hidden />{say("Company books and reports", "دفاتر الشركة والتقارير")}</summary>
    <details><summary>{say("Journal", "دفتر اليومية")}</summary>
      {realityEvents.slice(0, ledger.journal.length / 2).map(({ id, ref, title, entries }) => <section key={id}>
        <h3><bdi>{ref}</bdi> · {title[locale]}</h3><EntryTable locale={locale} lines={entries} /></section>)}
      {ledger.journal.length === 0 && <p>{say("No entries posted yet.", "لسه مفيش قيود مرحّلة.")}</p>}
    </details>
    <details><summary>{say("Ledger and trial balance", "الأستاذ وميزان المراجعة")}</summary>
      <div className="reality-table-wrap" tabIndex={0} role="region" aria-label={say("Ledger table", "جدول الأستاذ")}>
        <table><thead><tr>{[say("Account", "الحساب"), say("Debit movement", "حركة مدين"), say("Credit movement", "حركة دائن"), say("Debit balance", "رصيد مدين"), say("Credit balance", "رصيد دائن")].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{ledger.rows.map(({ code, debit, credit, closing }) => <tr key={code}><th scope="row">{accountName(code, locale)}</th>
            {[debit, credit, Math.max(closing, 0), Math.max(-closing, 0)].map((value, col) => <td key={col}><bdi>{money(value)}</bdi></td>)}</tr>)}</tbody>
          <tfoot><tr><th scope="row" colSpan={3}>{say("Trial balance totals", "إجماليات ميزان المراجعة")}</th><td><bdi>{money(ledger.trial.debit)}</bdi></td><td><bdi>{money(ledger.trial.credit)}</bdi></td></tr></tfoot>
        </table>
      </div>
    </details>
    <details><summary>{say("Income statement and financial position", "قائمة الدخل والمركز المالي")}</summary>
      <h3>{say("Income statement", "قائمة الدخل")}</h3><dl>
        <Fact label={labels(locale).revenue} value={ledger.totals.revenue} />
        <Fact label={say("Expenses", "المصروفات")} value={ledger.totals.expenses} />
        <Fact label={labels(locale).profit} value={ledger.totals.profit} />
      </dl>
      <h3>{say("Financial position", "المركز المالي")}</h3><dl>
        {(["bank", "inventory", "payables", "contract", "capital"] as const).map((key) => <Fact key={key} label={labels(locale)[key]} value={ledger.measures[key]} />)}
        <Fact label={say("Total assets", "إجمالي الأصول")} value={ledger.totals.assets} />
        <Fact label={say("Total liabilities", "إجمالي الالتزامات")} value={ledger.totals.liabilities} />
        <Fact label={say("Total equity", "إجمالي حقوق الملكية")} value={ledger.totals.equity} />
      </dl>
    </details>
  </details>;
}
