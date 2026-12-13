"use client";

import { useState } from "react";
import { ArrowLeftRight, CalendarDays, FileSearch, ListChecks, ShieldCheck } from "lucide-react";
import { accountLessons } from "@/data/account-city-lessons";
import { accountWorkedCases } from "@/data/account-city-worked-cases";
import { accountGuideCategories, accountLearningGuide, type AccountLearningGuideItem } from "@/data/account-learning-guide";
import { accountTreatmentPending, treatmentPending, words } from "@/lib/accounting/account-content-assurance";
import type { Locale } from "@/types";

const formats = {
  reconcile: { Icon: ListChecks, title: words("Reconcile the records", "طابق السجلات"), evidence: words("Open the reconciliation file", "افتح ملف المطابقة") },
  timeline: { Icon: CalendarDays, title: words("Follow the transaction", "تتبّع العملية"), evidence: words("Open the timeline evidence", "افتح مستند تتبّع العملية") },
  compare: { Icon: ArrowLeftRight, title: words("Distinguish similar transactions", "فرّق بين العمليات المتشابهة"), evidence: words("Open the evidence for comparison", "افتح مستند المقارنة") },
  inspect: { Icon: FileSearch, title: words("Inspect the source file", "افحص ملف العملية"), evidence: words("Open the supporting file", "افتح المستند المؤيد") },
  held: { Icon: ShieldCheck, title: words("Prepare the review file", "جهّز ملف المراجعة"), evidence: words("What should I gather?", "أجهّز إيه للمراجعة؟") },
};

const decisionCases = {
  "1102": {
    question: words("Which comes first in this deposit's trail?", "إيه أول مستند في تتبّع الإيداع ده؟"),
    choices: [words("Bank credit on the following day", "إضافة البنك في اليوم التالي"), words("Handover slip dated the day cash left the safe", "سند تسليم بتاريخ خروج النقدية من الخزينة")],
    correct: 1,
    feedback: words("The handover documents cash leaving the safe. The later bank credit confirms receipt.", "سند التسليم يثبت خروج النقدية من الخزينة. إضافة البنك اللاحقة تؤكد وصولها."),
  },
  "1132": {
    question: words("Which fact makes the payment an employee advance in this case?", "إيه المعلومة اللي تخلّي الدفعة سلفة موظف في الحالة دي؟"),
    choices: [words("The employee must repay it under a signed schedule", "الموظف ملزم برد المبلغ وفق جدول موقّع"), words("The amount is earned pay for hours already worked", "المبلغ أجر مكتسب عن ساعات اشتغلها بالفعل")],
    correct: 0,
    feedback: words("The repayment agreement establishes a recoverable balance. Earned pay is a different transaction.", "اتفاق الرد يثبت حق الشركة في استرداد السلفة. الأجر المكتسب عملية مختلفة."),
  },
  "1200": {
    question: words("The stock card shows 100 units; the signed count shows 96. What should you check first?", "بطاقة الصنف فيها ١٠٠ وحدة ومحضر الجرد فيه ٩٦. تراجع إيه الأول؟"),
    choices: [words("The selling price of the item", "سعر بيع الصنف"), words("Count accuracy and recent receipts and issues", "دقة العدّ وآخر أذون الاستلام والصرف")],
    correct: 1,
    feedback: words("Verify the count and timing of movements to confirm whether there is a true shortage.", "راجع العدّ وتوقيت دخول وخروج الوحدات عشان تعرف هل العجز حقيقي."),
  },
  "1300": {
    question: words("Which file supports a separate equipment asset in this case?", "أنهي ملف يدعم إثبات المعدة كأصل في الحالة دي؟"),
    choices: [words("An accepted new machine with documented cost and expected use for several years", "ماكينة جديدة مستلمة بتكلفة موثقة واستخدام متوقع لعدة سنوات"), words("A completed routine service on an existing machine", "صيانة دورية مكتملة لماكينة موجودة")],
    correct: 0,
    feedback: words("The accepted, measurable equipment brings future service potential. The routine visit is for keeping the old machine running.", "الماكينة المستلمة بتكلفة معلومة هتخدم المنشأة مستقبلًا. الزيارة الدورية هدفها الحفاظ على تشغيل الماكينة القديمة."),
  },
  "4200": {
    question: words("Which date supports completion of the service in this example?", "أنهي تاريخ يثبت اكتمال الخدمة في المثال؟"),
    choices: [words("3 May · an advance is collected", "٣ مايو · تحصيل دفعة مقدمة"), words("18 May · the completed service is accepted", "١٨ مايو · العميل قبل الخدمة بعد اكتمالها")],
    correct: 1,
    feedback: words("The customer accepted the completed work on 18 May. The earlier deposit shows payment timing.", "قبول الشغل المكتمل حصل ١٨ مايو. الدفعة السابقة بتوضح توقيت القبض."),
  },
  "5600": {
    question: words("The bank charged EGP 150 and the company has not posted it. Which side needs the adjustment?", "البنك خصم ١٥٠ جنيهًا والشركة لسه ما سجلتهاش. التسوية مطلوبة فين؟"),
    choices: [words("The company's books", "دفاتر الشركة"), words("The bank statement", "كشف البنك")],
    correct: 0,
    feedback: words("The statement already includes the fee. Record it in the books and confirm the reconciled balances.", "كشف البنك فيه الرسم بالفعل. سجّله في الدفاتر وراجع توازن الرصيد بعد التسوية."),
  },
} as const;

export function AccountCityLesson({ account, locale, children }: {
  account: AccountLearningGuideItem;
  locale: Locale;
  children?: React.ReactNode;
}) {
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [evidenceChoice, setEvidenceChoice] = useState("");
  const [evidenceChecked, setEvidenceChecked] = useState(false);
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const lesson = accountLessons.get(account.code);
  const held = accountTreatmentPending(account.code);
  const worked = held ? undefined : accountWorkedCases[account.code];
  const decision = held ? undefined : decisionCases[account.code as keyof typeof decisionCases];
  if (!lesson) return children;
  const format = formats[held ? "held" : lesson.mode === "held" ? "inspect" : lesson.mode];
  const evidenceExercise = !held && !worked && !decision;
  const alternatives = evidenceExercise ? accountLearningGuide
    .filter((item) => item.category === account.category && item.code !== account.code && !accountTreatmentPending(item.code))
    .sort((left, right) => Math.abs(Number(left.code) - Number(account.code)) - Math.abs(Number(right.code) - Number(account.code)))
    .map((item) => ({ code: item.code, lesson: accountLessons.get(item.code) }))
    .filter((item) => item.lesson && item.lesson.evidence[locale] !== lesson.evidence[locale])
    .slice(0, 2) : [];
  const sources = [{ code: account.code, lesson }, ...alternatives].sort((left, right) => left.code.localeCompare(right.code));
  const family = accountGuideCategories.find((category) => category.id === account.category);
  return <div className="ac-account-lesson" data-lesson-mode={lesson.mode} data-account-code={account.code}>
    <section className="ac-lesson-brief">
      <h3><format.Icon size={21} aria-hidden />{format.title[locale]}</h3>
      {held && <p className="ac-lesson-hold">{treatmentPending[locale]}</p>}
      <p>{lesson.task[locale]}</p>
      {!held && <dl className="ac-lesson-profile">
        <div><dt>{say("Account family", "نوع الحساب")}</dt><dd>{family?.[locale]}</dd></div>
        <div><dt>{say("Normal balance", "طبيعة الرصيد")}</dt><dd>{ar ? account.normalAr : account.normalEn}</dd></div>
      </dl>}
    </section>
    <details className="ac-lesson-evidence">
      <summary>{format.evidence[locale]}</summary>
      <div className="ac-lesson-document">
        <FileSearch aria-hidden size={21} />
        <span><small>{say("Source to check", "المستند اللي تراجعه")}</small><strong>{lesson.evidence[locale]}</strong></span>
      </div>
    </details>
    {decision && <fieldset className="ac-lesson-check ac-lesson-options">
      <legend>{decision.question[locale]}</legend>
      {decision.choices.map((choice, index) => <button key={choice.en} type="button"
        aria-pressed={evidenceChoice === String(index)} onClick={() => { setEvidenceChoice(String(index)); setEvidenceChecked(true); }}>
        {choice[locale]}
      </button>)}
      {evidenceChecked && <p role="status" data-correct={Number(evidenceChoice) === decision.correct}>
        {Number(evidenceChoice) === decision.correct ? decision.feedback[locale]
          : say("Look at what the document actually proves and try again.", "راجع المستند بيثبت إيه بالضبط وجرّب تاني.")}
      </p>}
    </fieldset>}
    {evidenceExercise && <form className="ac-lesson-check" onSubmit={(event) => {
      event.preventDefault();
      setEvidenceChecked(true);
    }}>
      {lesson.mode === "timeline" || lesson.mode === "compare" ? <fieldset className="ac-lesson-sources">
        <legend>{lesson.mode === "timeline" ? say("Which source helps you trace the event?", "أنهي مستند تتبّع منه العملية دي؟")
          : say("Which evidence helps you tell the two cases apart?", "أنهي مستند يساعدك تفرّق بين الحالتين؟")}</legend>
        {sources.map(({ code, lesson: source }) => <label key={code}>
          <input type="radio" name="account-evidence" value={code} required checked={evidenceChoice === code}
            onChange={() => { setEvidenceChoice(code); setEvidenceChecked(false); }} />
          <FileSearch size={17} aria-hidden /><span>{source?.evidence[locale]}</span>
        </label>)}
      </fieldset> : <label>{lesson.mode === "reconcile" ? say("Which source belongs in this reconciliation?", "أنهي مستند تبدأ به المطابقة دي؟")
        : say("Which file should you inspect for this task?", "أنهي ملف تفتحه عشان تراجع العملية دي؟")}
        <select required value={evidenceChoice}
          onChange={(event) => { setEvidenceChoice(event.target.value); setEvidenceChecked(false); }}>
          <option value="">{say("Choose the source", "اختار المستند")}</option>
          {sources.map((source) => <option key={source.code} value={source.code}>{source.lesson?.evidence[locale]}</option>)}
        </select>
      </label>}
      <button type="submit">{say("Check the evidence", "راجع المستند")}</button>
      {evidenceChecked && <p role="status" data-correct={evidenceChoice === account.code}>
        {evidenceChoice === account.code ? lesson.task[locale]
          : say("That document belongs to a different activity. Re-read the action described above and try again.", "المستند ده يخص حركة تانية. اقرأ المطلوب فوق وجرّب تاني.")}
      </p>}
    </form>}
    {worked && <>
      <ol className="ac-lesson-facts" aria-label={say("Worked case facts", "بيانات الحالة العملية")}>
        {worked.steps.map((step, index) => <li key={step.en}>
          {lesson.mode === "timeline" && <span aria-hidden>{index + 1}</span>}
          <span>{step[locale]}</span>
        </li>)}
      </ol>
      <form className="ac-lesson-check" onSubmit={(event) => {
        event.preventDefault();
        setResult(Number(answer) === worked.answer);
      }}>
        <label>{worked.prompt[locale]}<input type="number" inputMode="numeric" required min={0} step={1} value={answer}
          onChange={(event) => { setAnswer(event.target.value); setResult(null); }} /></label>
        <button type="submit">{say("Check my answer", "راجع إجابتي")}</button>
        {result !== null && <p role="status" data-correct={result}>{result ? worked.explanation[locale]
          : say("Try again. Compare the account movements in the case before entering the result.", "جرّب تاني. راجع الحركات في الحالة قبل إدخال النتيجة.")}</p>}
      </form>
    </>}
    {!held && children && <details className="ac-lesson-evidence ac-lesson-reference">
      <summary>{say("Account reference and extended practice", "مرجع الحساب والتدريب المتقدم")}</summary>
      <div>{children}</div>
    </details>}
  </div>;
}
