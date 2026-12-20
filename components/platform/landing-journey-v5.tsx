"use client";

import { useState } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, ChartNoAxesCombined,
  Check, ClipboardList, FileText, GraduationCap, Landmark, Monitor, Package,
  Play, Target, Trophy,
} from "lucide-react";
import type { Locale } from "@/types";

type Persona = "student" | "graduate" | "working-accountant" | "experienced-accountant";
type PersonaRoute = { id: Persona; href: string };
type District = "bank" | "inventory" | "suppliers" | "reports";
type DistrictRoute = { id: District; href: string };
const art = "/landing/journey-v5/";
const msg = (locale: Locale, ar: string, en: string) => locale === "ar" ? ar : en;
const personaInfo = [
  { id: "student", Icon: BookOpen, ar: "طالب", en: "Student", arDetail: "ابدأ من أساسيات المحاسبة", enDetail: "Start with accounting basics" },
  { id: "graduate", Icon: GraduationCap, ar: "خريج", en: "Graduate", arDetail: "استعد لأول يوم شغل", enDetail: "Prepare for your first accounting job" },
  { id: "working-accountant", Icon: Monitor, ar: "محاسب شغال", en: "Working accountant", arDetail: "طوّر مهاراتك العملية", enDetail: "Improve your practical skills" },
  { id: "experienced-accountant", Icon: ChartNoAxesCombined, ar: "عايز أتطور", en: "Advance my skills", arDetail: "اختار هدفك المهني وتخصصك", enDetail: "Choose your career goal and specialism" },
] as const;

export function JourneyRoleSelector({ locale, personas, start }: { locale: Locale; personas: readonly PersonaRoute[]; start: string }) {
  const t = (ar: string, en: string) => msg(locale, ar, en);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [persona, setPersona] = useState<Persona>("student");
  const selected = personaInfo.find((item) => item.id === persona) ?? personaInfo[0];
  const href = personas.find((item) => item.id === persona)?.href ?? start;
  return <section className="j5-scene j5-role" id="features" aria-labelledby="j5-role-title">
    <span id="purpose" className="j5-anchor" />
    <div className="j5-role-stage">
      {/* Background photography contains no embedded UI or labels. */}
      <div className="j5-role-photo" aria-hidden="true" />
      <header className="j5-heading"><h2 id="j5-role-title">{t("كل مرحلة ليها بداية مختلفة", "Every career stage has a different beginning")}</h2><span aria-hidden="true" /></header>
      <div className="j5-role-options" role="group" aria-label={t("اختار مرحلتك المهنية", "Choose your career stage")}>
        {personaInfo.map(({ id, Icon, ar, en }) => <button key={id} type="button" className="j5-persona" aria-pressed={persona === id} onClick={() => setPersona(id)}>
          <Icon aria-hidden="true" /><span>{t(ar, en)}</span>{persona === id && <Check className="j5-selected-icon" aria-hidden="true" />}
        </button>)}
      </div>
      <div className="j5-role-progress">
        <div className="j5-route" aria-hidden="true">{personaInfo.map(({ id }) => <i key={id} data-selected={id === persona} />)}</div>
        <p className="j5-role-detail" role="status">{t(selected.arDetail, selected.enDetail)}</p>
        <a className="j5-gold" href={href}>{t("ابدأ رحلتك", "Start your journey")}<Arrow aria-hidden="true" /></a>
      </div>
    </div>
    <div className="j5-role-free"><a href={start}>{t("جرّب مهمة مجانية بدون اختيار مسار", "Try a free mission without choosing a path")}<Arrow aria-hidden="true" /></a></div>
  </section>;
}

export function JourneySimulation({ locale, experience }: { locale: Locale; experience: string }) {
  const t = (ar: string, en: string) => msg(locale, ar, en);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [choice, setChoice] = useState<"suppliers" | "bank" | null>(null);
  const correct = choice === "suppliers";
  const incorrect = choice === "bank";
  return <section className="j5-scene j5-simulation" id="practice-preview" aria-labelledby="j5-simulation-title">
    <div className="j5-sim-stage">
      <header className="j5-heading"><h2 id="j5-simulation-title">{t("بدل ما تحفظ القيد... عيش الموقف", "Instead of memorising the entry, experience the situation")}</h2><span aria-hidden="true" /></header>
      <div className="j5-sim-layout">
        <article className="j5-machine" dir={locale === "ar" ? "rtl" : "ltr"} aria-label={t("محاكاة شركة ميزان", "Mizan company simulator")}>
          <header className="j5-machine-top"><strong><Landmark aria-hidden="true" />{t("شركة ميزان", "Mizan Trading")}</strong><span className="j5-step-meter"><i /><i data-done={correct} /><i data-done={correct} /></span></header>
          <div className="j5-machine-body">
            <aside className="j5-missions">
              <strong>{t("مراحل المهمة", "Mission steps")}</strong>
              <ol><li data-complete="true"><Check aria-hidden="true" />{t("تحليل المستند", "Read the document")}</li><li data-complete={correct}>{correct ? <Check aria-hidden="true" /> : <Target aria-hidden="true" />}{t("تسجيل القيد", "Record entry")}</li><li data-complete={correct}>{correct ? <Check aria-hidden="true" /> : <Target aria-hidden="true" />}{t("تأكيد الأثر", "Check impact")}</li></ol>
            </aside>
            <div className="j5-machine-main">
              <h3><ClipboardList aria-hidden="true" />{t("فاتورة مشتريات بالأجل", "Credit purchase invoice")}</h3>
              <p className="j5-example-caption">{t("15,000 جنيه · جرد مستمر · بدون ضريبة في المثال", "EGP 15,000 · Perpetual inventory · No tax in this example")}</p>
              <table className="j5-ledger">
                <thead><tr><th scope="col">{t("الحساب", "Account")}</th><th scope="col">{t("مدين", "Debit")}</th><th scope="col">{t("دائن", "Credit")}</th></tr></thead>
                <tbody><tr><th scope="row">{t("المخزون", "Inventory")}</th><td>15,000</td><td>—</td></tr><tr><th scope="row">{correct ? t("الموردون", "Suppliers") : t("الحساب المقابل؟", "Other account?")}</th><td>—</td><td>{correct ? "15,000" : "…"}</td></tr></tbody>
              </table>
              <fieldset className="j5-answer"><legend>{t("اختار الحساب الدائن", "Choose the credit account")}</legend>
                <button type="button" aria-pressed={choice === "suppliers"} onClick={() => setChoice("suppliers")} data-choice="suppliers">{t("الموردون", "Suppliers")}</button>
                <button type="button" aria-pressed={choice === "bank"} onClick={() => setChoice("bank")} data-choice="bank">{t("البنك", "Bank")}</button>
              </fieldset>
              <p className="j5-feedback" data-state={correct ? "correct" : incorrect ? "retry" : "initial"} role="status">
                {correct ? <><Check aria-hidden="true" />{t("تم تسجيل القيد بنجاح", "Entry recorded correctly")}</> : incorrect ? t("راجع طريقة السداد: الشراء بالأجل، مش من البنك.", "Check payment terms: this is a credit purchase, not a bank payment.") : t("جرّب اختيار المعالجة بنفسك", "Try choosing the treatment yourself")}
              </p>
            </div>
          </div>
          <div className="j5-impact">
            <strong><ChartNoAxesCombined aria-hidden="true" />{t("الأثر على الشركة", "Company impact")}</strong>
            <span>{t("المخزون", "Inventory")}<b>{correct ? "+15,000" : "—"}</b></span>
            <span>{t("الموردون", "Suppliers")}<b>{correct ? "+15,000" : "—"}</b></span>
          </div>
        </article>
        <span className="j5-turn-arrow" aria-hidden="true"><ArrowLeft /></span>
        <figure className="j5-traditional" dir={locale === "ar" ? "rtl" : "ltr"}>
          <figcaption><Play aria-hidden="true" />{t("الطريقة التقليدية", "Traditional explanation")}</figcaption>
          <video controls playsInline preload="none" aria-label={t("شرح فاتورة مشتريات بالأجل", "Credit purchase explanation")} poster={art + "invoice-" + locale + ".webp"} src={art + "invoice-" + locale + ".mp4"} />
          <details><summary>{t("نص الشرح", "Explanation transcript")}</summary>
            <p>{t("وصل مخزون بـ15,000 جنيه بالأجل. المخزون زاد، والتزام المورد زاد بنفس القيمة؛ البنك لم يتغير. المثال بدون ضريبة.", "Inventory worth EGP 15,000 was received on credit. Inventory and the supplier liability increase equally; bank is unchanged. Tax is excluded.")}</p>
          </details>
        </figure>
      </div>
      <div className="j5-sim-cta"><a href={experience} className="j5-gold">{t("جرّب يوم عمل في شركة ميزان", "Try a workday in Mizan Trading")}<Arrow aria-hidden="true" /></a></div>
    </div>
  </section>;
}

const cityInfo = [
  { id: "bank", Icon: Landmark, ar: "البنك", en: "Bank" },
  { id: "inventory", Icon: Package, ar: "المخزون", en: "Inventory" },
  { id: "suppliers", Icon: BriefcaseBusiness, ar: "الموردون", en: "Suppliers" },
  { id: "reports", Icon: ChartNoAxesCombined, ar: "التقارير", en: "Reports" },
] as const;
export function JourneyCity({ locale, districts, directory, journal, customers }: { locale: Locale; districts: readonly DistrictRoute[]; directory: string; journal: string; customers: string }) {
  const t = (ar: string, en: string) => msg(locale, ar, en);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const supplier = districts.find(({ id }) => id === "suppliers")?.href ?? directory;
  return <section className="j5-scene j5-city" id="tracks" aria-labelledby="j5-city-title">
    <div className="j5-city-stage">
      <header className="j5-heading"><h2 id="j5-city-title">{t("كل مهمة تفتح لك عالم جديد", "Every mission opens a new world")}</h2><span aria-hidden="true" /></header>
      <div className="j5-city-map" aria-label={t("مدينة الحسابات", "Accounting City")}>
        <div className="j5-city-photo" aria-hidden="true" />
        {cityInfo.map(({ id, Icon, ar, en }) => <a className={"j5-city-pin j5-pin-" + id} key={id} href={districts.find((district) => district.id === id)?.href ?? directory}>
          <Icon aria-hidden="true" />{t(ar, en)}
        </a>)}
      </div>
      <aside className="j5-current-mission" aria-label={t("المهمة المقترحة", "Suggested mission")}>
        <h3><Target aria-hidden="true" />{t("المهمة المقترحة", "Suggested mission")}</h3>
        <FileText size={38} aria-hidden="true" /><strong>{t("راجع فاتورة مورد", "Review a supplier invoice")}</strong>
        <div className="j5-xp"><small><Trophy aria-hidden="true" />{t("مثال لمكافأة تدريبية", "Illustrative reward")}</small><b>120 XP</b></div>
        <a className="j5-gold" href={supplier}>{t("ابدأ المهمة", "Start mission")}<Arrow aria-hidden="true" /></a>
      </aside>
    </div>
    <div className="j5-city-links">
      <a href={directory}><BookOpen aria-hidden="true" />{t("دليل الحسابات", "Account guide")}</a>
      <a href={journal}><ClipboardList aria-hidden="true" />{t("القيود والدفاتر", "Journal and ledgers")}</a>
      <a href={customers}><BriefcaseBusiness aria-hidden="true" />{t("العملاء والتحصيل", "Customers and collections")}</a>
      <span><FileText aria-hidden="true" />{t("الضرائب · قيد المراجعة", "Tax · under review")}</span>
    </div>
  </section>;
}
