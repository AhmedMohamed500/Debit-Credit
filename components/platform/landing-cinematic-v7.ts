"use client";

import { createElement as h, useEffect, useState, type FormEvent, type ChangeEvent, type ReactNode } from "react";
import type { Locale } from "@/types";

const assets = "/landing/cinematic-v7/";
const t = (locale: Locale, ar: string, en: string) => locale === "ar" ? ar : en;
const n = (value: number) => value.toLocaleString("en-US");
const arrow = (locale: Locale) => locale === "ar" ? "←" : "→";
const rows = [
  ["إيجار", "Rent", 50000],
  ["رواتب", "Payroll", 20000],
  ["مرافق", "Utilities", 5000],
] as const;
const expenseTotal = rows.reduce((total, row) => total + row[2], 0);

function Scene({ id, name, title, intro, dark = false, children }: { id: string; name: string; title: string; intro?: string; dark?: boolean; children: ReactNode }) {
  return h("section", { id, className: "v7-scene v8-story v7-" + name + (dark ? " v7-dark" : ""), "aria-labelledby": id + "-heading" },
    h("div", { className: "v7-shell" },
      h("header", { className: "v7-heading" }, h("h2", { id: id + "-heading" }, title), intro && h("p", { className: "v8-intro" }, intro)),
      children,
    ),
  );
}

function Art({ name, className = "", width, height }: { name: string; className?: string; width: number; height: number }) {
  return h("img", { className: "v7-art " + className, src: assets + name + ".webp", alt: "", width, height, loading: "lazy", decoding: "async" });
}

function Action({ href, locale, children, secondary = false }: { href: string; locale: Locale; children: ReactNode; secondary?: boolean }) {
  return h("a", { href, className: secondary ? "v7-secondary" : "v7-gold" }, children, h("span", { "aria-hidden": true }, arrow(locale)));
}

function FileMark({ type = "XLS" }: { type?: "XLS" | "PDF" | "DOC" }) {
  return h("span", { className: "v7-file-mark v7-file-" + type.toLowerCase(), "aria-hidden": true }, type);
}

function Contrast({ locale, problem, solution }: { locale: Locale; problem: string; solution: string }) {
  return h("div", { className: "v8-contrast" },
    h("div", { className: "v8-problem" }, h("span", { "aria-hidden": true }, "−"), h("div", null, h("b", null, t(locale, "المشكلة", "The problem")), h("p", null, problem))),
    h("div", { className: "v8-solution" }, h("span", { "aria-hidden": true }, "✓"), h("div", null, h("b", null, t(locale, "الحل مع Debit & Credit", "The Debit & Credit solution")), h("p", null, solution))),
  );
}

function DeviceBar({ title, label }: { title: string; label?: string }) {
  return h("div", { className: "v8-device-bar" },
    h("span", { className: "v8-window-dots", "aria-hidden": true }, h("i"), h("i"), h("i")),
    h("b", null, title), label && h("small", null, label));
}

type LessonKind = "excel" | "invoice" | "bank";
const lessonSteps = {
  excel: [
    ["حدد نطاق مبالغ المصروفات من B2 إلى B4.", "Select the expense amounts in B2:B4."],
    ["في B5 اكتب =SUM(B2:B4).", "Enter =SUM(B2:B4) in B5."],
    ["الإجمالي الصحيح 75,000 جنيه.", "Total expenses are EGP 75,000."],
  ],
  invoice: [
    ["وصل مخزون بالأجل بقيمة 15,000 جنيه.", "Inventory of EGP 15,000 was purchased on credit."],
    ["المخزون أصل زاد؛ سجّله مدينًا.", "Inventory increased: debit inventory."],
    ["التزام المورد زاد؛ سجّله دائنًا. البنك لم يتغير.", "Credit suppliers. The bank balance is unchanged."],
  ],
  bank: [
    ["رصيد كشف البنك 215,000 جنيه.", "The bank statement balance is EGP 215,000."],
    ["اطرح الشيك الذي لم يُصرف: 15,000 جنيه.", "Deduct the outstanding cheque: EGP 15,000."],
    ["الرصيد المعدل 200,000 جنيه.", "The adjusted bank balance is EGP 200,000."],
  ],
} as const;

function ExpenseTable({ locale, result, highlight = false }: { locale: Locale; result: string; highlight?: boolean }) {
  return h("table", { className: "v7-expense-table", "aria-label": t(locale, "بيانات المصروفات التدريبية", "Sample expense worksheet") },
    h("thead", null,
      h("tr", { className: "v7-sheet-letters" }, h("td", null), h("td", null, "A"), h("td", null, "B")),
      h("tr", null, h("td", null, "1"), h("th", { scope: "col" }, t(locale, "البند", "Item")), h("th", { scope: "col" }, t(locale, "المبلغ", "Amount"))),
    ),
    h("tbody", null, ...rows.map(([ar, en, amount], i) => h("tr", { key: en },
      h("td", null, i + 2), h("th", { scope: "row" }, t(locale, ar, en)),
      h("td", { className: highlight ? "v7-selected-cell" : undefined, dir: "ltr" }, n(amount)),
    ))),
    h("tfoot", null, h("tr", null, h("td", null, "5"), h("th", { scope: "row" }, t(locale, "الإجمالي", "Total")), h("td", { dir: "ltr" }, h("output", null, result)))),
  );
}

/** Lightweight, opt-in illustrated lesson, no video download or autoplay. */
export function LessonPreview({ locale, kind, compact = false }: { locale: Locale; kind: LessonKind; compact?: boolean }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (step >= 2) return;
    const timer = window.setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === 2) setPlaying(false);
    }, 1900);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  const selectStep = (value: number) => { setPlaying(false); setStep(Math.max(0, Math.min(2, value))); };
  const toggle = () => {
    if (playing) { setPlaying(false); return; }
    if (step === 2) setStep(0);
    setPlaying(true);
  };
  const [ar, en] = lessonSteps[kind][step];
  const title = kind === "excel" ? t(locale, "شرح دالة SUM", "SUM formula demonstration") : kind === "invoice" ? t(locale, "شرح فاتورة الشراء", "Credit purchase explanation") : t(locale, "شرح التسوية البنكية", "Bank reconciliation explanation");
  return h("div", { className: "v7-lesson" + (compact ? " v7-lesson-compact" : ""), "data-lesson": kind, "aria-label": title },
    h("div", { className: "v7-lesson-window" },
      h("div", { className: "v7-lesson-top" }, h("b", null, title), h("span", null, t(locale, "مشاهدة", "Watch"))),
      kind === "excel" ?
        h("div", { className: "v7-lesson-sheet" },
          h("div", { className: "v7-formula-display", dir: "ltr" }, "B5  ƒx ", h("code", null, step >= 1 ? "=SUM(B2:B4)" : "=SUM(…)")),
          h(ExpenseTable, { locale, result: step === 2 ? n(expenseTotal) : "—", highlight: step >= 1 }),
        ) :
        h("div", { className: "v7-lesson-numbers" },
          ...(kind === "invoice" ? [
            [t(locale, "فاتورة بالأجل", "Credit invoice"), "15,000", 0],
            [t(locale, "مدين · المخزون", "Debit · Inventory"), "15,000", 1],
            [t(locale, "دائن · الموردون", "Credit · Suppliers"), "15,000", 2],
          ] as const : [
            [t(locale, "كشف البنك", "Bank statement"), "215,000", 0],
            [t(locale, "شيك لم يُصرف", "Outstanding cheque"), "−15,000", 1],
            [t(locale, "الرصيد المعدل", "Adjusted balance"), "200,000", 2],
          ] as const).map(([label, value, show]) => h("div", { key: label, className: step >= show ? "v7-lesson-number-visible" : "" }, h("span", null, label), h("b", { dir: "ltr" }, step >= show ? value : "—"))),
        ),
      h("div", { className: "v7-player-controls" },
        h("button", { type: "button", className: "v7-play", onClick: toggle, "aria-label": playing ? t(locale, "إيقاف الشرح", "Pause explanation") : step === 2 ? t(locale, "إعادة الشرح", "Replay explanation") : t(locale, "تشغيل الشرح", "Play explanation") }, playing ? "Ⅱ" : step === 2 ? "↻" : "▶"),
        h("div", { className: "v7-step-track", role: "group", "aria-label": t(locale, "خطوات الشرح", "Explanation steps") },
          ...[0, 1, 2].map(value => h("button", { key: value, type: "button", "aria-pressed": step === value, onClick: () => selectStep(value), "aria-label": t(locale, "الخطوة ", "Step ") + (value + 1), className: step >= value ? "v7-step-filled" : "" }, value + 1)),
        ),
        h("span", { className: "v7-step-count", dir: "ltr" }, (step + 1) + "/3"),
      ),
    ),
    h("p", { className: "v7-lesson-caption", role: "status" }, t(locale, ar, en)),
  );
}

export function ExcelTrainingShowcase({ locale, href }: { locale: Locale; href: string }) {
  const [formula, setFormula] = useState("");
  const [checked, setChecked] = useState(false);
  const valid = formula.replace(/\s/g, "").toUpperCase() === "=SUM(B2:B4)";
  const complete = checked && valid;
  return h(Scene, { id: "tools-lab", name: "excel", title: t(locale, "اتفرجت على Excel كتير... طب جرّبت تشتغل؟", "Watched Excel lessons? Now try the real work."), intro: t(locale, "مش كفاية تعرف الدالة. المهم تعرف تستخدمها في شغل الحسابات.", "Knowing a formula is not the same as using it at work."), children:
    h("div", { className: "v8-excel-story" },
      h("div", { className: "v8-excel-cinema" },
        h("div", { className: "v8-watch-side" },
          h("div", { className: "v8-mini-label" }, t(locale, "الطريقة التقليدية", "Traditional learning")),
          h("h3", null, t(locale, "شاهد واحفظ", "Watch and memorise")),
          h(LessonPreview, { locale, kind: "excel" }),
          h("p", { className: "v8-watch-note" }, t(locale, "فهمت الشرح، لكن لسه ما نفّذتش المهمة بنفسك.", "You understood the lesson, but have not completed the task.")),
        ),
        h("div", { className: "v8-transition", "aria-hidden": true }, h("span", null, arrow(locale))),
        h("div", { className: "v8-excel-experience" },
          h(Art, { name: "excel-person", className: "v8-excel-photo", width: 790, height: 575 }),
          h("article", { className: "v8-excel-lab" },
            h("div", { className: "v8-mini-label v8-positive" }, t(locale, "معمل التطبيق العملي", "Hands-on accounting lab")),
            h("div", { className: "v8-task-heading" }, h("span", null, t(locale, "مهمتك", "Your task")), h("h3", null, t(locale, "احسب إجمالي مصروفات الشهر", "Calculate monthly expenses"))),
            h("div", { className: "v7-laptop-frame v8-lab-frame" },
              h(DeviceBar, { title: t(locale, "معمل Excel المحاسبي", "Accounting Excel Lab"), label: "SUM" }),
              h("form", { className: "v7-excel-form", onSubmit: (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setChecked(true); } },
                h("div", { className: "v7-formula-input", dir: "ltr" }, h("b", null, "B5"), h("span", null, "ƒx"), h("input", {
                  value: formula, onChange: (event: ChangeEvent<HTMLInputElement>) => { setFormula(event.target.value); setChecked(false); },
                  placeholder: "=SUM(…)", autoComplete: "off", "aria-label": t(locale, "صيغة الخلية B5", "Cell B5 formula"),
                }), h("button", { type: "submit" }, t(locale, "تحقق", "Check"))),
                h(ExpenseTable, { locale, highlight: true, result: complete ? n(expenseTotal) : "—" }),
              ),
            ),
            h("div", { className: "v7-laptop-base", "aria-hidden": true }),
            h("div", { className: "v7-demo-result", "data-result": complete ? "correct" : checked ? "retry" : "initial", role: "status" },
              complete ? t(locale, "✓ تم إنجاز المهمة بنجاح · 75,000 جنيه", "✓ Mission completed · EGP 75,000") : checked ? t(locale, "راجع نطاق الخلايا B2:B4.", "Check the cell range B2:B4.") : t(locale, "اكتب الدالة في B5، واضغط تحقق عشان تشوف نتيجتك.", "Enter a formula in B5 and check your result.")),
            h(Action, { locale, href, children: t(locale, "جرّب تدريبات Excel المحاسبية", "Try accounting Excel exercises") }),
          ),
        ),
      ),
    ),
  });
}

type Persona = "student" | "graduate" | "working-accountant" | "experienced-accountant";
type PersonaRoute = { id: Persona; href: string };
const roles = [
  { id: "student", image: "role-student", ar: "طالب", en: "Student", detailAr: "ابدأ من أساسيات المحاسبة", detailEn: "Start with accounting fundamentals" },
  { id: "graduate", image: "role-graduate", ar: "خريج", en: "Graduate", detailAr: "استعد لأول يوم شغل", detailEn: "Prepare for your first accounting job" },
  { id: "working-accountant", image: "role-working", ar: "محاسب شغال", en: "Working accountant", detailAr: "طوّر مهاراتك العملية", detailEn: "Improve your practical skills" },
  { id: "experienced-accountant", image: "role-advance", ar: "عايز أتطور", en: "Advance my skills", detailAr: "اختار تخصصك وهدفك المهني", detailEn: "Choose your career goal and specialism" },
] as const;

export function JourneyRoleSelector({ locale, personas, start }: { locale: Locale; personas: readonly PersonaRoute[]; start: string }) {
  const [persona, setPersona] = useState<Persona>("student");
  const selected = roles.find(item => item.id === persona) ?? roles[0];
  const href = personas.find(item => item.id === persona)?.href ?? start;
  return h(Scene, { id: "features", name: "roles", title: t(locale, "مش كلنا بنبدأ من نفس المكان", "We do not all start from the same place"), intro: t(locale, "بدل كورس واحد للجميع، اختار أنت فين عشان تبدأ من المستوى اللي يناسبك.", "Instead of one course for everyone, start at the stage that suits you."), children:
    h("div", { className: "v7-role-layout" },
      h("span", { id: "purpose", className: "v7-anchor" }),
      h("div", { className: "v7-role-grid", role: "group", "aria-label": t(locale, "اختار مرحلتك المهنية", "Choose your career stage") },
        ...roles.map(item => h("button", {
          key: item.id, type: "button", className: "j5-persona v7-persona", "aria-pressed": persona === item.id, onClick: () => setPersona(item.id),
        }, h(Art, { name: item.image, width: 381, height: 548 }),
          h("span", { className: "v7-persona-name" }, t(locale, item.ar, item.en)),
          persona === item.id && h("span", { className: "v7-persona-tick", "aria-hidden": true }, "✓"),
        )),
      ),
      h("div", { className: "j5-role-progress v7-role-progress" },
        h("p", { role: "status" }, t(locale, selected.detailAr, selected.detailEn)),
        h("a", { className: "j5-gold v7-gold", href }, t(locale, "ابدأ رحلتك", "Start your journey"), " ", arrow(locale)),
        h("a", { className: "v7-text-link", href: start }, t(locale, "جرّب مهمة مجانية بدون اختيار مسار", "Try a free mission without choosing a path")),
      ),
    ),
  });
}

export function JourneySimulation({ locale, experience }: { locale: Locale; experience: string }) {
  const [choice, setChoice] = useState<"suppliers" | "bank" | null>("suppliers");
  const [trying, setTrying] = useState(false);
  const correct = choice === "suppliers";
  const incorrect = choice === "bank";
  const status = correct ? "correct" : incorrect ? "retry" : "initial";
  const choose = (value: "suppliers" | "bank") => { setChoice(value); setTrying(true); };
  return h(Scene, { id: "practice-preview", name: "simulation", dark: true, title: t(locale, "حافظ القيد... لكن بتتلخبط قدام الفاتورة؟", "Know the entries, but get stuck on an invoice?"), intro: t(locale, "هنا هتعيش يوم محاسب: تستلم المستند، تسجل القيد، وتشوف تأثيره على الشركة.", "Live a day as an accountant: receive a document, post the entry and see its impact."), children:
    h("div", { className: "v8-sim-story" },
      h("div", { className: "v8-sim-stage" },
        h(Art, { name: "office-desk", className: "v8-office-background", width: 760, height: 471 }),
        h("div", { className: "v8-invoice-stack" },
          h("div", { className: "v8-step-title" }, h("span", null, "01"), t(locale, "استلم المستند", "Receive the document")),
          h("article", { className: "v7-invoice v8-paper-invoice" },
            h("div", { className: "v8-paper-clip", "aria-hidden": true }),
            h("small", null, t(locale, "شركة ميزان · مستند تدريبي", "Mizan Trading · Sample document")),
            h("h3", null, t(locale, "فاتورة شراء", "Purchase invoice")),
            h("div", { className: "v8-invoice-meta" }, h("span", null, "INV-015"), h("span", null, "15/01/2026")),
            h("p", null, t(locale, "بضاعة مشتراة بالأجل", "Inventory purchased on credit")),
            h("div", { className: "v7-invoice-amount" }, h("span", null, t(locale, "القيمة الإجمالية", "Total amount")), h("b", { dir: "ltr" }, "15,000 EGP")),
            h("small", null, t(locale, "جرد مستمر · مثال بدون ضريبة", "Perpetual inventory · no tax in this sample")),
          ),
        ),
        h("div", { className: "v8-transition", "aria-hidden": true }, arrow(locale)),
        h("div", { className: "v8-workstation" },
          h("div", { className: "v8-step-title" }, h("span", null, "02"), t(locale, "سجّل العملية", "Record the transaction")),
          h("article", { className: "v7-journal v8-journal-device" },
            h(DeviceBar, { title: t(locale, "دفتر اليومية · شركة ميزان", "Journal · Mizan Trading"), label: "GL" }),
            h("div", { className: "v8-journal-body" },
              h("table", { className: "j5-ledger v7-ledger" },
                h("thead", null, h("tr", null, h("th", { scope: "col" }, t(locale, "الحساب", "Account")), h("th", { scope: "col" }, t(locale, "مدين", "Debit")), h("th", { scope: "col" }, t(locale, "دائن", "Credit")))),
                h("tbody", null,
                  h("tr", null, h("th", { scope: "row" }, t(locale, "المخزون", "Inventory")), h("td", { dir: "ltr" }, "15,000"), h("td", null, "—")),
                  h("tr", { className: correct ? "v8-posted" : "" }, h("th", { scope: "row" }, correct ? t(locale, "الموردون", "Suppliers") : t(locale, "الحساب المقابل؟", "Other account?")), h("td", null, "—"), h("td", { dir: "ltr" }, correct ? "15,000" : "…")),
                )),
              h("fieldset", { className: "v7-choices" },
                h("legend", null, t(locale, "الحساب الدائن في الشراء بالأجل", "Credit account for a credit purchase")),
                h("button", { type: "button", "data-choice": "suppliers", "aria-pressed": correct, onClick: () => choose("suppliers") }, t(locale, "الموردون", "Suppliers")),
                h("button", { type: "button", "data-choice": "bank", "aria-pressed": incorrect, onClick: () => choose("bank") }, t(locale, "البنك", "Bank"))),
              h("p", { className: "j5-feedback v7-feedback", "data-state": status, role: "status" },
                correct ? (trying ? t(locale, "✓ سجلت القيد بشكل صحيح", "✓ Entry recorded correctly") : t(locale, "✓ مثال محلول: المخزون مدين والموردون دائن", "✓ Worked example: debit inventory and credit suppliers")) : incorrect ? t(locale, "الشراء بالأجل، مش من البنك.", "This purchase was on credit, not from the bank.") : t(locale, "اختار الحساب المقابل من الاختيارات.", "Choose the other account.")),
              h("button", { type: "button", className: "v8-quiet-button", onClick: () => { setChoice(null); setTrying(true); } }, t(locale, "↻ جرّب القيد بنفسك", "↻ Try the entry yourself")),
            ),
          ),
          h("div", { className: "v7-laptop-base", "aria-hidden": true }),
        ),
        h("div", { className: "v8-transition", "aria-hidden": true }, arrow(locale)),
        h("div", { className: "v8-result-stage" },
          h("div", { className: "v8-step-title" }, h("span", null, "03"), t(locale, "شوف أثر قرارك", "See your impact")),
          h("aside", { className: "v7-mission-result v8-result-card", "data-result": status },
            h("div", { className: "v7-result-symbol", "aria-hidden": true }, correct ? "✓" : "◎"),
            h("h3", null, correct ? t(locale, "القيد متوازن", "Entry balances") : t(locale, "نتيجة المهمة", "Mission result")),
            h("div", { className: "j5-impact v7-impact" },
              h("span", null, t(locale, "المخزون", "Inventory"), h("b", { dir: "ltr" }, correct ? "+15,000" : "—")),
              h("span", null, t(locale, "الموردون", "Suppliers"), h("b", { dir: "ltr" }, correct ? "+15,000" : "—")),
              h("span", null, t(locale, "البنك", "Bank"), h("b", { dir: "ltr" }, correct ? "0" : "—"))),
            h("span", { className: "v7-example-note" }, t(locale, "مثال تدريبي فقط", "Illustrative training exercise"))),
        ),
      ),
      h(Contrast, { locale, problem: t(locale, "حفظ قيود من غير مستند أو سياق عملي.", "Memorising entries without a document or a real context."), solution: t(locale, "محاكاة لشركة، بتنفّذ فيها دورة العمل وتفهم أثر القيد.", "Simulate a company workflow and understand each entry's impact.") }),
      h("div", { className: "v7-stage-action" }, h(Action, { locale, href: experience, children: t(locale, "جرّب يوم عمل في شركة ميزان", "Try a workday in Mizan Trading") })),
    ),
  });
}

type District = "bank" | "inventory" | "suppliers" | "reports";
type DistrictRoute = { id: District; href: string };
const districtsInfo = [
  { id: "bank", ar: "البنك", en: "Bank", missionAr: "طابق كشف البنك", missionEn: "Reconcile the bank statement", detailAr: "راجع الحركات وحدد العمليات غير المطابقة.", detailEn: "Review transactions and find unmatched entries." },
  { id: "inventory", ar: "المخزون", en: "Inventory", missionAr: "راجع حساب المخزون", missionEn: "Review inventory", detailAr: "افهم طبيعة المخزون وأثر حركته على الحسابات.", detailEn: "Understand inventory and its accounting effect." },
  { id: "suppliers", ar: "الموردون", en: "Suppliers", missionAr: "راجع فاتورة مورد", missionEn: "Review a supplier invoice", detailAr: "راجع المستند وسجّل العملية في الحساب الصحيح.", detailEn: "Review the document and record the transaction correctly." },
  { id: "reports", ar: "التقارير", en: "Reports", missionAr: "راجع قائمة مالية", missionEn: "Review a financial statement", detailAr: "صنّف الأرصدة وافهم أثرها على القوائم.", detailEn: "Classify balances and understand the statement impact." },
] as const;

export function JourneyCity({ locale, districts, directory, journal, customers }: { locale: Locale; districts: readonly DistrictRoute[]; directory: string; journal: string; customers: string }) {
  const [district, setDistrict] = useState<District>("suppliers");
  const selected = districtsInfo.find(item => item.id === district) ?? districtsInfo[2];
  const href = districts.find(item => item.id === district)?.href ?? directory;
  const icons: Record<District, string> = {bank:"▥", inventory:"▣", suppliers:"▤", reports:"▥"};
  const tasks: Record<District, readonly [string,string,string,string,string,string]> = {
    bank: ["استلم كشف البنك","طابق الحركات","فسّر الفروق","Receive the bank statement","Match transactions","Explain differences"],
    inventory: ["راجع حركة البضاعة","حدد الحساب","راجع أثر المخزون","Review inventory movements","Identify the account","Review inventory impact"],
    suppliers: ["راجع فاتورة المورد","سجل العملية","راجع أثر القيد","Review the invoice","Record the transaction","Review the impact"],
    reports: ["راجع الأرصدة","صنف الحسابات","اقرأ القائمة المالية","Review balances","Classify accounts","Read financial statements"],
  };
  return h(Scene, { id: "tracks", name: "city", title: t(locale, "الحسابات مش جزر منفصلة... دي مدينة واحدة", "Accounts are not isolated. They form one city."), intro: t(locale, "كل مبنى بيمثل جزء من دورة الشغل. اختار مكانك واكتشف المهمة اللي بتربط الحسابات ببعض.", "Choose a district and explore how accounts connect through practical work."), children:
    h("div", { className: "v8-city-story" },
      h("div", { className: "v8-city-frame" },
        h("div", { className: "v7-city-map", role: "group", "aria-label": t(locale, "مدينة الحسابات", "Accounting City") },
          h("img", { className: "v7-city-image", src: "/landing/journey-v5/city-recovery.webp", alt: "", width: 1774, height: 887, loading: "lazy", decoding: "async" }),
          ...districtsInfo.map(item => h("button", { key: item.id, className: "j5-city-pin v7-pin v7-pin-" + item.id, type: "button", "aria-pressed": item.id === district, onClick: () => setDistrict(item.id) }, h("span", { "aria-hidden": true }, icons[item.id]), t(locale, item.ar, item.en))),
        ),
        h("aside", { className: "v7-city-mission v8-city-mission" },
          h("div", { className: "v8-mission-loc" }, h("span", { "aria-hidden": true }, icons[district]), t(locale, selected.ar, selected.en)),
          h("h3", null, t(locale, selected.missionAr, selected.missionEn)),
          h("p", null, t(locale, selected.detailAr, selected.detailEn)),
          h("ol", { className: "v8-mission-steps" }, ...tasks[district].slice(locale === "ar" ? 0 : 3, locale === "ar" ? 3 : 6).map((item,i) => h("li", { key: item }, h("span", null, i+1), item))),
          h(Action, { locale, href, children: t(locale, "ابدأ المهمة", "Start mission") }),
        ),
      ),
      h("nav", { className: "j5-city-links v7-city-links", "aria-label": t(locale, "أقسام المحاسبة", "Accounting areas") },
        h("a", { href: directory }, t(locale, "دليل الحسابات", "Account guide")),
        h("a", { href: journal }, t(locale, "القيود والدفاتر", "Journal and ledgers")),
        h("a", { href: customers }, t(locale, "العملاء والتحصيل", "Customers and collections")),
        h("span", null, t(locale, "الضرائب · قيد المراجعة", "Tax · under review"))),
      h(Contrast, { locale, problem: t(locale, "بتتعلم كل حساب لوحده ومش فاهم علاقته بباقي الحسابات.", "Learn each account in isolation without understanding the connections."), solution: t(locale, "مدينة واحدة تربط المخزون والموردين والبنك والتقارير بمهام عملية.", "One city connects inventory, suppliers, banking and reporting through practical missions.") }),
    ),
  });
}

export function CompetitionShowcase({ locale, practice, leaderboard, challenges }: { locale: Locale; practice: string; leaderboard: string; challenges: string }) {
  const [answer, setAnswer] = useState<number | null>(null);
  const correct = answer === 200000;
  return h(Scene, { id: "arena-preview", name: "arena", dark: true, title: t(locale, "زهقت من إنك تتعلم لوحدك؟", "Tired of learning on your own?"), intro: t(locale, "حوّل المراجعة لتحدي مهارة. حل حالة، اتعلم من غلطك، ونافس لما تكون جاهز.", "Turn revision into a skill challenge. Solve a case, learn from feedback and compete when ready."), children:
    h("div", { className: "v8-arena-story" },
      h("div", { className: "v8-arena-board" },
        h("aside", { className: "v8-competitor v8-competitor-right" },
          h(Art, { name: "arena-right", className: "v8-contestant-image", width: 305, height: 471 }),
          h("div", { className: "v8-player-caption" }, h("strong", null, t(locale, "اتعلم", "Learn")), h("span", null, t(locale, "افهم الحالة والخطأ", "Understand the case")))),
        h("article", { className: "v7-challenge v8-challenge" },
          h("div", { className: "v8-challenge-head" }, h("span", { className: "v8-trophy", "aria-hidden": true }, "♜"), h("div", null, h("small", null, t(locale, "تحدي تجريبي · تسوية بنكية", "Sample challenge · bank reconciliation")), h("h3", null, t(locale, "طابق رصيد البنك", "Reconcile the bank balance")))),
          h("p", null, t(locale, "شيك بقيمة 15,000 جنيه اتسجّل في الدفاتر ولم يُصرف بعد.", "An EGP 15,000 cheque is recorded but has not cleared.")),
          h("div", { className: "v7-challenge-values" },
            h("div", null, h("span", null, t(locale, "كشف الحساب", "Bank statement")), h("b", { dir: "ltr" }, "215,000")),
            h("div", null, h("span", null, t(locale, "شيك لم يُصرف", "Outstanding cheque")), h("b", { dir: "ltr" }, "−15,000")),
            h("div", { className: correct ? "v8-bank-outcome v8-solved" : "v8-bank-outcome" }, h("span", null, t(locale, "الرصيد المعدل", "Adjusted balance")), h("b", { dir: "ltr" }, correct ? "200,000" : "؟"))),
          h("fieldset", { className: "v7-choices" }, h("legend", null, t(locale, "اختار الرصيد المعدل", "Choose the adjusted balance")),
            ...[200000, 215000].map(amount => h("button", { key: amount, type: "button", "aria-pressed": answer === amount, onClick: () => setAnswer(amount) }, n(amount)))),
          h("p", { className: "v7-feedback", "data-state": answer === null ? "initial" : correct ? "correct" : "retry", role: "status" }, answer === null ? t(locale, "اختبر نفسك في مهمة حقيقية.", "Test yourself with a practical task.") : correct ? t(locale, "✓ صحيح! الرصيد المعدل 200,000.", "✓ Correct! Adjusted balance: 200,000.") : t(locale, "اطرح الشيك المعلّق من رصيد كشف البنك.", "Deduct the outstanding cheque from the bank statement balance.")),
          h("details", { className: "v7-inline-lesson" }, h("summary", null, t(locale, "شاهد شرح التسوية", "Watch the explanation")), h(LessonPreview, { locale, kind: "bank", compact: true })),
        ),
        h("aside", { className: "v8-competitor v8-competitor-left" },
          h(Art, { name: "arena-left", className: "v8-contestant-image", width: 305, height: 471 }),
          h("div", { className: "v8-player-caption" }, h("strong", null, t(locale, "نافس", "Compete")), h("span", null, t(locale, "قارن أداءك بالآخرين", "Compare your performance")))),
      ),
      h("div", { className: "v8-arena-path" },
        h("div", null, h("span", { "aria-hidden": true }, "✓"), h("b", null, t(locale, "حل تحدي", "Solve a challenge"))),
        h("div", null, h("span", { "aria-hidden": true }, "↻"), h("b", null, t(locale, "تصحيح وتطوير", "Feedback and improvement"))),
        h("div", null, h("span", { "aria-hidden": true }, "↑"), h("a", { href: leaderboard }, t(locale, "لوحة الترتيب الرسمية", "Official leaderboard"))),
        h(Action, { locale, href: practice, children: t(locale, "ادخل ساحة التحديات", "Enter the arena") })),
      h("p", { className: "v8-arena-note" }, t(locale, "المنافسات والترتيب الرسمي بعد تسجيل الدخول.", "Official competition and standings require sign-in."), " · ", h("a", { href: challenges }, t(locale, "المهام والتحديات", "Missions and challenges"))),
      h(Contrast, { locale, problem: t(locale, "تطور من غير هدف، ومش عارف مستواك الحقيقي.", "Work through courses without a goal or feedback."), solution: t(locale, "مهام وتحديات فيها تصحيح لحظي، ومنافسة تقيس بيها مستواك.", "Challenges with instant feedback and opportunities to measure your skills.") }),
    ),
  });
}

const projects = [
  { type: "XLS", name: "Bank Reconciliation", ar: "التسويات البنكية", en: "Bank reconciliation", detailAr: "ورقة تدريبية لمطابقة كشف البنك مع الدفاتر.", detailEn: "A sample workpaper matching the statement and ledger.", bullet: "Reconciled a bank statement and identified outstanding payments.", numbers: [["Bank statement","215,000"],["Outstanding cheque","−15,000"],["Adjusted balance","200,000"]] },
  { type: "PDF", name: "Month-End Close", ar: "الإقفال الشهري", en: "Month-end close", detailAr: "قائمة مراجعة تدريبية لإقفال الفترة.", detailEn: "A sample period-close checklist.", bullet: "Prepared a period-end checklist and reviewed adjusting entries.", numbers: [["Accruals","Reviewed"],["Prepayments","Reviewed"],["Trial balance","Checked"]] },
  { type: "XLS", name: "Financial Analysis", ar: "التحليل المالي", en: "Financial analysis", detailAr: "مثال تدريبي لتحليل القوائم المالية.", detailEn: "A sample financial statement analysis.", bullet: "Analysed sample income statement balances and margins.", numbers: [["Revenue","100,000"],["Cost of sales","60,000"],["Gross profit","40,000"]] },
] as const;

function MiniWorksheet({ index }: { index: number }) {
  const project = projects[index] ?? projects[0];
  return h("div", { className: "v8-mini-sheet", dir: "ltr", "aria-hidden": true },
    h("div", { className: "v8-mini-sheet-head" }, h("span", null, "✓"), h("b", null, project.name)),
    ...project.numbers.map(([label,value]) => h("div", { key: label, className: "v8-mini-sheet-row" }, h("span", null, label), h("b", null, value))));
}

export function CareerShowcase({ locale, career, cv, employer }: { locale: Locale; career: string; cv: string; employer: string }) {
  const [project, setProject] = useState(0);
  const current = projects[project] ?? projects[0];
  return h(Scene, { id: "career-center", name: "career", dark: true, title: t(locale, "محتار تكتب إيه في الـ CV؟", "Not sure what to put on your CV?"), intro: t(locale, "حوّل المهام المحاسبية اللي اتدرّبت عليها إلى سيرة ذاتية إنجليزية وملف أعمال يوضح مهاراتك.", "Turn your accounting practice into an English CV and a portfolio that shows your skills."), children:
    h("div", { className: "v8-career-story v9-career-story" },
      h("div", { className: "v9-career-journey" },
        h("div", { className: "v9-career-context" },
          h("div", { className: "v8-cv-before" },
            h(Art, { name: "career-person", className: "v8-career-photo", width: 694, height: 457 }),
            h("div", { className: "v8-cv-question" }, h("h3", null, t(locale, "عندي كورسات... بس أكتب إيه عن خبرتي؟", "I have courses… but what experience can I show?")))),
          h("div", { className: "v9-practice-flow" },
            h("h3", null, t(locale, "من مهمة تدريبية إلى دليل مهارة", "From practice to skill evidence")),
            h("ol", null,
              ...[t(locale, "نفّذ مهمة", "Complete a mission"), t(locale, "احفظ مشروعك", "Keep your work"), t(locale, "ابنِ سيرتك", "Build your CV")].map((label,i) => h("li", { key: i }, h("span", { "aria-hidden": true }, "✓"), h("b", null, label))))),
          h("div", { className: "v8-career-projects", role: "group", "aria-label": t(locale, "نماذج المشاريع", "Sample projects") },
            h("p", { className: "v9-project-prompt" }, t(locale, "اختار مشروع وشوف أثره في الـ CV", "Select a project to see it in the CV")),
            ...projects.map((item,i) => h("button", { key: item.name, type: "button", "aria-pressed": project === i, onClick: () => setProject(i) }, h(FileMark, { type: item.type }), h("span", null, t(locale, item.ar, item.en)), h("span", { "aria-hidden": true }, project === i ? "✓" : "›"))))),
        h("div", { className: "v9-career-result" },
          h("div", { className: "v9-result-title" }, h("h3", null, t(locale, "ملفك المهني بعد التدريب", "Your career profile after practice")), h("span", null, t(locale, "نموذج توضيحي", "Illustrative sample"))),
          h("div", { className: "v9-career-devices" },
            h("div", { className: "trio-ats v8-cv-laptop v9-cv-viewer" },
              h("div", { className: "v9-viewer-bar" }, h("span", null, "▤ ", t(locale, "معاينة CV", "CV preview")), h("span", { dir: "ltr" }, "English · ATS")),
              h("div", { className: "v9-paper-stage" },
                h("article", { className: "trio-ats-paper v7-cv-paper v9-cv-paper", dir: "ltr" },
                  h("small", null, "Sample CV · Training profile"),
                  h("h3", null, "Ahmed Mansour"),
                  h("p", { className: "v7-cv-job" }, "Accounting Trainee"),
                  h("h4", null, "Professional Summary"),
                  h("p", null, "Commerce graduate with practical training in accounting workflows, period-end reporting and financial analysis."),
                  h("h4", null, "Practical Training Projects"),
                  ...projects.map((item,i) => h("div", { key: item.name, className: "v9-cv-project" + (project === i ? " v8-cv-highlight" : "") },
                    h("b", null, item.name), h("p", null, item.bullet))),
                  h("h4", null, "Core Skills"),
                  h("p", null, "Excel · Bank Reconciliation · Journal Entries · Financial Reporting"),
                  h("h4", null, "Education"), h("p", null, "Bachelor of Commerce · Accounting"))),
              h("a", { className: "v7-gold v7-cv-action", href: cv }, t(locale, "ابنِ سيرتك الذاتية", "Build your CV"))),
            h("div", { className: "v9-portfolio-column" },
              h("div", { className: "v7-phone v8-portfolio-phone v9-portfolio-phone" },
                h("div", { className: "v7-phone-notch", "aria-hidden": true }),
                h("div", { className: "v9-phone-heading" }, h("h3", null, t(locale, "ملف أعمالي", "My portfolio")), h("small", null, t(locale, "مشاريع تدريبية", "Training projects"))),
                h("div", { className: "v9-phone-selected" },
                  h("strong", null, t(locale, current.ar, current.en)), h(MiniWorksheet, { index: project }),
                  h("p", null, t(locale, current.detailAr, current.detailEn))),
                ...projects.map((item,i) => h("div", { key: item.name, className: "v7-phone-file" + (project === i ? " v8-phone-active" : "") }, h(FileMark, { type: item.type }), h("span", null, t(locale, item.ar, item.en)), h("b", { "aria-hidden": true }, project === i ? "✓" : "·"))),
                h("a", { className: "v7-phone-link", href: career }, t(locale, "افتح ملف أعمالك", "Open your portfolio"))),
              h("p", { className: "v9-portfolio-benefit", role: "status" }, t(locale, "مش مجرد كلام في الـ CV؛ مشروعات تقدر تعرضها لصاحب العمل.", "More than CV claims: work samples you can show an employer.")))),
          h("div", { className: "v9-result-footer" }, h("a", { href: employer, className: "v7-text-link" }, t(locale, "شوف إزاي صاحب العمل بيشوف مشروعاتك", "See how employers view your projects"))))),
    ),
  });
}

export function EmployerShowcase({ locale, employer }: { locale: Locale; employer: string }) {
  const [project, setProject] = useState(0);
  const current = projects[project] ?? projects[0];
  return h(Scene, { id: "companies", name: "employer", title: t(locale, "بتوظف محاسب؟ الـ CV لوحده مش كفاية", "Hiring an accountant? A CV alone is not enough."), intro: t(locale, "بدل ما تعتمد على الكلام المكتوب في السيرة الذاتية، راجع أمثلة من مهارات المرشح قبل المقابلة.", "Review examples of a candidate's skills before the interview, not just the words on a CV."), children:
    h("div", { className: "v8-employer-story" },
      h("div", { className: "v8-employer-layout" },
        h("div", { className: "v8-employer-portrait" },
          h(Art, { name: "employer-team", className: "v8-employer-photo", width: 760, height: 494 }),
          h("div", { className: "v8-employer-caption" },
            h("span", { className: "v8-mini-label" }, t(locale, "المشكلة", "The problem")),
            h("h3", null, t(locale, "مين فعلًا يعرف يشتغل؟", "Who can actually do the work?")),
            h("p", null, t(locale, "سير متشابهة، والمهارات العملية مش واضحة.", "Similar CVs, unclear practical skills.")))),
        h("article", { className: "v8-portal-dashboard" },
          h("header", { className: "v8-portal-top" }, h("div", null, h("small", null, t(locale, "بوابة الشركات", "Employer portal")), h("h3", null, t(locale, "راجع شغل المرشح", "Review candidate work"))), h("span", null, t(locale, "عرض تجريبي", "Demo"))),
          h("div", { className: "v8-candidate" }, h("div", { className: "v8-initials", "aria-hidden": true }, "AM"), h("div", null, h("b", null, "Ahmed Mansour"), h("small", null, t(locale, "متدرب محاسبة · نموذج افتراضي", "Accounting trainee · fictional example")))),
          h("div", { className: "v8-employer-evidence", role: "group", "aria-label": t(locale, "أعمال المرشح", "Candidate work") },
            ...projects.map((item,i) => h("button", { key: item.name, type: "button", "aria-pressed": project === i, onClick: () => setProject(i) }, h(MiniWorksheet, { index: i }), h("div", null, h("b", null, item.name), h("small", null, t(locale, item.ar, item.en))), h("span", { className: "v8-review-arrow", "aria-hidden": true }, project === i ? "✓" : arrow(locale))))),
          h("div", { className: "v8-work-review", role: "status" }, h("strong", null, t(locale, "معاينة المشروع", "Project preview"), ": ", t(locale, current.ar, current.en)), h("p", null, t(locale, current.detailAr, current.detailEn))),
          h(Action, { locale, href: employer, children: t(locale, "استكشف بوابة الشركات", "Explore the employer portal") }),
          h("small", { className: "v8-consent-note" }, t(locale, "الأعمال هنا نماذج تدريبية؛ المشاركة والتواصل بموافقة صاحب الملف.", "These are training examples; sharing and contact require candidate consent."))),
      ),
    ),
  });
}
