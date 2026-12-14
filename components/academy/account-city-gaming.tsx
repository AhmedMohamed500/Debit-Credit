"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeftRight, BookOpen, BriefcaseBusiness, Building2, ChartNoAxesCombined, Check, ChevronDown, ChevronRight, FileSearch, Landmark, Lightbulb, ListFilter, Search, Star, Target } from "lucide-react";
import { accountGuideCategories, accountLearningGuide, type AccountGuideCategory, type AccountLearningGuideItem } from "@/data/account-learning-guide";
import { accountLessons } from "@/data/account-city-lessons";
import { addCityProgress, cityAccount, cityTotal, readAccountCityProgress, saveAccountCityProgress } from "@/lib/account-city";
import { accountTreatmentPending, references, treatmentPending, treatments } from "@/lib/accounting/account-content-assurance";
import { pilotByAccount } from "@/lib/accounting/account-city-pilot";
import { lifecycles } from "@/lib/accounting/lifecycle-cases";
import { accountSimulations, availableAccountingCase } from "@/lib/accounting/account-city-simulations";
import { GuidedAccountSimulation } from "./account-city-guided";
import { casesForAccount } from "@/lib/accounting/workbench";
import { readPractice, writePractice } from "@/lib/student/guest-practice";
import { missionReturn } from "@/lib/platform/student-navigation";
import { PlatformNav } from "@/components/platform/platform-nav";
import { GamingRail } from "@/components/platform/final-gaming-shell";
import type { Locale } from "@/types";
import { getAccountView, type OpenView } from "@/lib/accounting/account-city-navigation";
import { AccountCityLesson } from "./account-city-lesson";
import { AccountCityPractice } from "./account-city-practice";
import { AccountLifecycle } from "./account-lifecycle";
import { AccountingWorkbench } from "./accounting-workbench";
import { readSupplierProgress, SupplierSimulation, supplierCompletedSteps } from "./supplier-simulation";

const stages = [
  [BookOpen, "Understand the story", "افهم الحكاية", "Context and purpose", "فكرة الحساب وأهميته"],
  [ArrowLeftRight, "Move the account", "حرّك الحساب", "How balances change", "تأثير العمليات على الرصيد"],
  [BriefcaseBusiness, "Work as an accountant", "اشتغل محاسب", "Work through the transaction", "تسجيل العمليات المحاسبية"],
  [ChartNoAxesCombined, "See the result", "شوف النتيجة", "Review accounting effects", "عرض النتائج والآثار"],
  [ListFilter, "Change the conditions", "غيّر الظروف", "Try a changed case", "تجارب إضافية"],
  [Target, "Prove your understanding", "اثبت فهمك", "Check your understanding", "اختبار الفهم"],
] as const;

const favoriteKey = "debit-credit-account-city/favorites-v1";
const synonyms: Record<string, string> = {
  "2100": "موردين دائنون ذمم دائنة accounts payable suppliers creditors",
  "1120": "مدينون ذمم مدينة clients accounts receivable debtors",
  "1100": "نقدية خزينة كاش cash till",
  "1101": "عهدة مستديمة petty cash imprest",
  "1110": "البنوك المصرف cash at bank current account",
  "1131": "سلف الموردين دفعات الموردين prepaid suppliers supplier advances",
  "1200": "بضاعة مخزون merchandise stock",
  "5010": "تكلفة المبيعات cogs cost of goods sold",
};
const normalize = (value: string) => value.toLocaleLowerCase().normalize("NFKD")
  .replace(/[\u0300-\u036f\u064b-\u065f\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي")
  .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).trim();

function fromLocation() { return getAccountView(Object.fromEntries(new URLSearchParams(window.location.search))); }

export function AccountCityGaming({ locale, initial }: { locale: Locale; initial: OpenView }) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const [view, setView] = useState(initial);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<AccountGuideCategory | null>(() => cityAccount(initial.code)!.category);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState(0);
  const [supplier, setSupplier] = useState(() => ({ posted: 0, story: false, moved: false, reviewed: false, variation: false, challenge: false }));
  const [completion, setCompletion] = useState<{code:string; stages:readonly number[]}>({code:"",stages:[]});
  const [browserOpen, setBrowserOpen] = useState(true);
  const account = cityAccount(view.code)!;
  const held = accountTreatmentPending(account.code);
  const lesson = accountLessons.get(account.code);
  const exercise = pilotByAccount.get(account.code);
  const isSupplier = account.code === "2100";
  const simulation = accountSimulations.get(account.code);
  const updateCompletion = useCallback((steps: readonly number[]) => setCompletion({ code: view.code, stages: steps }), [view.code]);
  const completed = isSupplier ? supplierCompletedSteps(supplier) : stages.map((_, index) => completion.code === account.code && completion.stages.includes(index));
  const completeCount = completed.filter(Boolean).length;
  const showBrowser = browserOpen && !view.focused;
  const name = (item: AccountLearningGuideItem) => ar ? item.nameAr : item.nameEn;
  const title = name(account);
  const navLabel = say("Account learning stages", "مراحل تعلم الحساب");

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      const saved = readPractice<unknown>(favoriteKey, []);
      setFavorites(Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string" && Boolean(cityAccount(id))) : []);
      setSupplier(readSupplierProgress());
    });
    const pop = () => {
      const next = fromLocation();
      setView(next);
      setExpanded(cityAccount(next.code)!.category);
      setBrowserOpen(!next.focused);
    };
    window.addEventListener("popstate", pop);
    return () => { cancelAnimationFrame(handle); window.removeEventListener("popstate", pop); };
  }, []);

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      const progress = addCityProgress(addCityProgress(readAccountCityProgress(), "visited", account.category), "discovered", account.code);
      try { saveAccountCityProgress(progress); } catch { /* The catalog still works with blocked storage. */ }
      setDiscovered(progress.discovered.length);
    });
    return () => cancelAnimationFrame(handle);
  }, [account]);

  function navigate(next: OpenView, replace = false) {
    setView(next);
    const url = new URL(window.location.href);
    url.searchParams.set("account", next.code);
    url.searchParams.set("focus", String(next.stage + 1));
    url.searchParams.delete("document");
    if (next.transaction === null) url.searchParams.delete("case");
    else url.searchParams.set("case", String(next.transaction + 1));
    if (next.focused) url.searchParams.set("view", "simulation");
    else url.searchParams.delete("view");
    if (replace) window.history.replaceState(window.history.state, "", url);
    else window.history.pushState(window.history.state, "", url);
  }

  function changeMode() {
    setBrowserOpen(view.focused);
    navigate({ ...view, focused: !view.focused });
  }

  function selectAccount(item: AccountLearningGuideItem) {
    setExpanded(item.category);
    setQuery("");
    navigate({ ...view, code: item.code, transaction: null, stage: item.code === "2100" ? 2 : 0 });
    if (window.matchMedia("(max-width: 740px)").matches) document.querySelector("main.fg-account")?.scrollIntoView({ block: "start" });
  }

  function toggleFavorite() {
    const next = favorites.includes(account.code) ? favorites.filter((id) => id !== account.code) : [...favorites, account.code];
    setFavorites(next);
    writePractice(favoriteKey, next);
  }

  function changeStage(stage: number) { navigate({ ...view, stage }, true); }
  const term = normalize(query);
  const results = accountLearningGuide.filter((item) => (!favoritesOnly || favorites.includes(item.code)) &&
    (!term || normalize(`${item.code} ${item.nameAr} ${item.nameEn} ${synonyms[item.code] ?? ""}`).includes(term)));
  const source = treatments[account.code];
  const environment = isSupplier || ["1200", "5010"].includes(account.code) ? "warehouse"
    : ["1100", "1101", "1132"].includes(account.code) ? "treasury"
      : ["1110", "2300"].includes(account.code) ? "bank"
      : ["1140", "1141", "1390", "2210", "5300"].includes(account.code) ? "documents" : account.category;
  const returnLink = view.returnTo === "first-day" ? `/${locale}/game/first-shift` : view.returnTo === "arena" ? `/${locale}/arena` : missionReturn(view.returnTo, locale);

  return <main className="fg-world fg-account" data-focused={view.focused} data-account={account.code} dir={ar ? "rtl" : "ltr"}>
    <PlatformNav locale={locale} gameHeader />
    <div className="fg-city-layout">
      <GamingRail locale={locale} section="practice" />
      {showBrowser && <aside className="fg-browser fg-panel" id="fg-account-browser">
        <div className="fg-browser-title"><h2><Landmark aria-hidden />{say("Account City", "مدينة الحسابات")}</h2>
          <button type="button" className="fg-quiet fg-browser-close" onClick={() => setBrowserOpen(false)}>{say("Close", "إغلاق")}</button></div>
        <label className="fg-search"><Search aria-hidden />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder={say("Search an account…", "ابحث عن حساب…")} aria-label={say("Search the chart of accounts", "ابحث في دليل الحسابات")} />
        </label>
        <div className="fg-browser-filters">
          <button type="button" aria-pressed={!favoritesOnly} onClick={() => setFavoritesOnly(false)}>{say("All accounts", "كل الحسابات")}</button>
          <button type="button" aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(true)}>{say("Favorites", "المفضلة")}</button>
        </div>
        <div className="fg-catalog">
          {!results.length && <p>{say("No matching accounts.", "لا توجد حسابات مطابقة.")}</p>}
          {accountGuideCategories.map((category) => {
            const rows = results.filter((item) => item.category === category.id);
            if (!rows.length) return null;
            const open = Boolean(term) || favoritesOnly || expanded === category.id;
            return <section key={category.id}>
              <button type="button" className="fg-family" aria-expanded={open} aria-controls={`fg-family-${category.id}`}
                onClick={() => setExpanded(expanded === category.id ? null : category.id)}>
                <ChevronDown aria-hidden /><b>{category[locale]}</b><small>{rows.length}</small>
              </button>
              <ul id={`fg-family-${category.id}`} hidden={!open}>{rows.map((item) => <li key={item.code}>
                <button type="button" aria-current={item.code === account.code ? "true" : undefined} onClick={() => selectAccount(item)}>
                  <code>{item.code}</code><span>{name(item)}</span>{favorites.includes(item.code) && <Star aria-hidden />}
                </button>
              </li>)}</ul>
            </section>;
          })}
        </div>
        <section className="fg-city-progress">
          <h2>{say("Account City progress", "تقدم مدينة الحسابات")}</h2>
          <div className="fg-dial" style={{ "--fg-progress": `${Math.round(discovered / cityTotal * 100)}%` } as React.CSSProperties}><b>{Math.round(discovered / cityTotal * 100)}%</b></div>
          <p><bdi>{discovered}/{cityTotal}</bdi> {say("accounts explored", "حساب تم استكشافه")}</p>
        </section>
      </aside>}
      <div className="fg-account-content">
        <header className="fg-account-banner" data-environment={environment}>
          <div className="fg-account-topline">
            <nav aria-label={say("Account breadcrumb", "مسار الحساب")}>
              <span>{say("Account City", "مدينة الحسابات")}</span><ChevronRight aria-hidden /><span>{title}</span>
              {returnLink && <Link href={returnLink}>{say("Return to activity", "العودة إلى النشاط")}</Link>}
            </nav>
            <div className="fg-account-controls">
              {!view.focused && <button className={`fg-quiet ${browserOpen ? "fg-open-browser-mobile" : ""}`} onClick={() => { setBrowserOpen(true); requestAnimationFrame(() => document.getElementById("fg-account-browser")?.scrollIntoView({ block: "start" })); }} aria-controls={browserOpen ? "fg-account-browser" : undefined}>{say("Find accounts", "ابحث في الحسابات")}</button>}
              <button className="fg-quiet fg-focus-button" onClick={changeMode}>{view.focused ? say("Back to account browser", "ارجع لدليل الحسابات") : say("Focused simulation", "افتح المحاكاة المركّزة")}</button>
              <button type="button" className="fg-quiet fg-favorite" onClick={toggleFavorite} aria-pressed={favorites.includes(account.code)}
                aria-label={favorites.includes(account.code) ? say("Remove from favorites", "احذف من المفضلة") : say("Add to favorites", "أضف للمفضلة")}><Star aria-hidden /></button>
            </div>
          </div>
          <div className="fg-account-intro">
            <h1>{say("Chart of accounts", "دليل الحسابات")} — {title}</h1>
            <p className="fg-account-label"><bdi>{account.code}</bdi> · {ar ? account.categoryAr : accountGuideCategories.find((category) => category.id === account.category)?.en}
              {!held && <> · {say("Normal balance", "طبيعة الرصيد")} {ar ? account.normalAr : account.normalEn}</>}</p>
          </div>
          <nav className="fg-stage-navigation" aria-label={navLabel}>{stages.map(([Icon, en, arabic], index) =>
            <button key={en} type="button" aria-current={index === view.stage ? "step" : undefined} onClick={() => changeStage(index)}>
              <Icon aria-hidden /><span><b>{String(index + 1).padStart(2, "0")}</b>{ar ? arabic : en}</span>
            </button>)}</nav>
          <section className="fg-panel fg-account-definition"><h2><Lightbulb aria-hidden />{say("What is this account?", "إيه وظيفة الحساب؟")}</h2>
            <p>{isSupplier ? say("Trade Payables tracks amounts the company owes to suppliers for goods or services received on credit.", "الموردون حساب بيوضّح التزامات الشركة تجاه الموردين مقابل بضاعة أو خدمات استلمتها بالأجل.")
              : held ? treatmentPending[locale] : exercise?.purpose[locale] ?? lesson?.task[locale]}</p>
          </section>
        </header>
        <div className="fg-account-workshop">
          <aside className="fg-panel fg-stage-list">
            <h2><BookOpen aria-hidden />{say("Learning path for this account", "رحلة التعلم لهذا الحساب")}</h2>
            <ol>{stages.map(([, en, , detailEn, detailAr], index) => <li key={en}>
              <button type="button" aria-current={index === view.stage ? "step" : undefined} onClick={() => changeStage(index)}>
                <span>{completed[index] ? <Check aria-label={say("Completed", "مكتمل")} /> : index + 1}</span>{ar ? detailAr : detailEn}
              </button>
            </li>)}</ol>
            {simulation && <div className="fg-stage-progress">
              <div className="fg-dial" style={{ "--fg-progress": `${Math.round(completeCount / stages.length * 100)}%` } as React.CSSProperties}><b>{Math.round(completeCount / stages.length * 100)}%</b></div>
              <p><bdi>{completeCount}/{stages.length}</bdi> {say("stages completed", "مراحل مكتملة")}</p>
            </div>}
          </aside>
          <div className="fg-account-activity">
            {isSupplier ? <SupplierSimulation locale={locale} stage={view.stage} state={supplier} transaction={view.transaction}
                onChange={setSupplier} onSelectStage={changeStage} onSelectTransaction={(transaction) => navigate({ ...view, transaction }, true)} />
              : simulation ? <GuidedAccountSimulation key={account.code + ":" + view.stage} code={account.code} locale={locale} lesson={simulation}
                  stage={view.stage} position={view.transaction} setStage={changeStage} onProgress={updateCompletion}
                  setPosition={(transaction) => navigate({ ...view, transaction }, true)} />
                : <GenericAccount key={account.code + ":" + view.stage} account={account} locale={locale} stage={view.stage} />}
            {isSupplier && <details className="fg-panel fg-reference">
              <summary><FileSearch aria-hidden />{say("Additional account practice and references", "تدريب إضافي ومراجع الحساب")}</summary>
              <p><a href={references.inventory.url}>{references.inventory.label}</a> · <a href={references.financial.url}>{references.financial.label}</a></p>
              <AccountLifecycle locale={locale} code={account.code} />
            </details>}
            {!held && !simulation && source && <p className="fg-source"><a href={references[source.source].url}>{references[source.source].label}</a></p>}
          </div>
        </div>
      </div>
    </div>
  </main>;
}

function GenericAccount({ account, locale, stage }: { account: AccountLearningGuideItem; locale: Locale; stage: number }) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const [increase, setIncrease] = useState(true);
  const held = accountTreatmentPending(account.code);
  const lesson = accountLessons.get(account.code);
  const source = treatments[account.code];
  const pilot = pilotByAccount.get(account.code);
  const lifecycle = lifecycles.find((cycle) => cycle.code === account.code && [...cycle.opening, ...cycle.stages.flatMap((item) => item.entries)].every(({ code }) => !accountTreatmentPending(code)));
  const cases = casesForAccount(account.code).filter(availableAccountingCase);
  if (held) return <section className="fg-panel fg-stage-work" data-treatment="held"><AccountCityLesson account={account} locale={locale} /></section>;
  return <>
    <section className="fg-panel fg-stage-work">
      {stage === 0 && <><h2><BookOpen aria-hidden />{say("The business situation", "الموقف في الشغل")}</h2><p>{lesson?.task[locale]}</p>
        <details><summary>{say("Open the supporting evidence", "افتح المستند المؤيد")}</summary><p>{lesson?.evidence[locale]}</p></details>
      </>}
      {stage === 1 && <><h2><ArrowLeftRight aria-hidden />{say("Follow the account direction", "تابع اتجاه حركة الحساب")}</h2>
        <div className="fg-motion-controls"><button aria-pressed={increase} onClick={() => setIncrease(true)}>{say("Increase", "زيادة")}</button>
          <button aria-pressed={!increase} onClick={() => setIncrease(false)}>{say("Decrease", "نقص")}</button></div>
        <output>{increase === (account.normalEn === "Debit") ? say("Debit", "مدين") : say("Credit", "دائن")}</output>
        <p lang="ar" dir="rtl">{increase ? account.increaseEffectAr : account.decreaseEffectAr}</p>
      </>}
      {stage === 2 && (lifecycle ? <AccountLifecycle code={account.code} locale={locale} initial={lifecycle.id} /> : pilot ? <AccountCityPractice code={account.code} locale={locale} /> : <AccountCityLesson account={account} locale={locale} />)}
      {stage === 3 && <><h2><ChartNoAxesCombined aria-hidden />{say("Accounting effect and reporting", "الأثر المحاسبي والعرض")}</h2>
        {source ? <p>{source.recognition[locale]}</p> : <p lang="ar" dir="rtl">{account.statementAr}</p>}
        {lifecycle ? <AccountLifecycle code={account.code} locale={locale} initial={lifecycle.id} /> : pilot && <AccountCityPractice code={account.code} locale={locale} />}
        {!pilot && !source && <p>{say("The ledger impact depends on the facts and the other accounts in the actual entry.", "أثر العملية على الأستاذ بيتحدد بالوقائع وباقي الحسابات في القيد الفعلي.")}</p>}
      </>}
      {stage === 4 && <><h2><ListFilter aria-hidden />{say("Work through changed circumstances", "جرّب مع تغيّر ظروف العملية")}</h2>
        {pilot ? <AccountCityPractice code={account.code} locale={locale} initialMode="variation" />
          : cases.length > 0 ? <AccountingWorkbench cases={cases} locale={locale} scope={account.code} />
          : <p>{say("An assessed variation is not available for this account yet. Review the evidence in the account exercise.", "لسه مفيش حالة متغيرة بتقييم للحساب ده. راجع المستند في تمرين الحساب.")}</p>}
      </>}
      {stage === 5 && (pilot ? <AccountCityPractice code={account.code} locale={locale} initialMode="independent" /> : <AccountCityLesson account={account} locale={locale} />)}
    </section>
    <aside className="fg-panel fg-tip"><h2><Lightbulb aria-hidden />{say("Professional tip", "معلومة مهنية")}</h2><p>{source?.control[locale] ?? lesson?.evidence[locale]}</p></aside>
    <details className="fg-panel fg-reference"><summary><Building2 aria-hidden />{say("Account reference and extended practice", "مرجع الحساب والتدريب المتقدم")}</summary>
      <div lang="ar" dir="rtl"><p>{account.documentsAr}</p><p>{account.cycleAr}</p>{!source && <p>{account.exampleAr}</p>}</div>
      {lifecycle && <AccountLifecycle code={account.code} locale={locale} initial={lifecycle.id} />}
      {cases.length > 0 && <AccountingWorkbench cases={cases} locale={locale} scope={account.code} />}
    </details>
  </>;
}
