"use client";
import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import {
  diagnoseJournal,
  impactKeys,
  similarJournal,
} from "@/lib/student/correction-coach";
import { studentAccounts, type StudentCommand } from "@/lib/student/unit";
import "@/app/correction-coach.css";
type Locale = "ar" | "en";
const labels = {
  assets: { ar: "الأصول", en: "Assets" },
  liabilities: { ar: "الالتزامات", en: "Liabilities" },
  equity: { ar: "حقوق الملكية", en: "Equity" },
  revenue: { ar: "الإيراد", en: "Revenue" },
  expense: { ar: "المصروف", en: "Expense" },
  profit: { ar: "الربح", en: "Profit" },
};
export function LearningCorrection({
  locale,
  message,
  hint,
  explanation,
}: {
  locale: Locale;
  message: string;
  hint: string;
  explanation: string;
}) {
  const ar = locale === "ar";
  return (
    <section className="dc-coach" role="alert" dir={ar ? "rtl" : "ltr"}>
      <h3>
        {ar
          ? "خلينا نفهم الخطأ قبل ما نعيد المحاولة"
          : "Understand the error before retrying"}
      </h3>
      <p>{message}</p>
      <details>
        <summary>{ar ? "تلميح من المدرب" : "Coach hint"}</summary>
        <p>{hint}</p>
      </details>
      <details>
        <summary>
          {ar ? "افهم المعالجة الصحيحة" : "Understand the correct treatment"}
        </summary>
        <p>{explanation}</p>
      </details>
      <small>
        {ar
          ? "جرّب الإجابة مرة أخرى. لا تُضاف طوبة أو مهارة نتيجة محاولة خاطئة."
          : "Try the answer again. An incorrect attempt adds neither a brick nor a skill."}
      </small>
    </section>
  );
}
const generalHints: Record<string, { ar: string; en: string }> = {
  "document-control": {
    ar: "قارن فاتورة المورد بأمر الشراء وإذن الاستلام، وتحقق من الرقم المكرر قبل التسجيل.",
    en: "Compare the invoice with the purchase order and receipt; check duplicated references before posting.",
  },
  "ledger-cash": {
    ar: "اجمع الحركات المقبولة للنقدية، المدين زيادة والدائن نقص.",
    en: "Use accepted cash entries; debit increases cash and credit decreases it.",
  },
  "trial-balance": {
    ar: "راجع الأرصدة النهائية لكل حساب لا إجمالي حركاته، ثم تحقق من تساوي الطرفين.",
    en: "Review each closing balance rather than gross movements, then check both sides.",
  },
  "classification-error": {
    ar: "تتبع طبيعة العملية والمستند؛ توازن القيد لا يعني أن الوصف والحساب صحيحان.",
    en: "Trace the substance and document; a balanced entry can still be misclassified.",
  },
  worksheet: {
    ar: "راجع نطاق الخلايا والمعادلات واتجاه الفرق.",
    en: "Check cell ranges, formulas and the direction of the variance.",
  },
};
export function CorrectionCoach({
  locale,
  step,
  answer,
}: {
  locale: Locale;
  step: string;
  answer: StudentCommand["answer"];
}) {
  const ar = locale === "ar",
    t = (a: string, e: string) => (ar ? a : e);
  const [reveal, setReveal] = useState(false);
  const [practice, setPractice] = useState(false);
  const [debit, setDebit] = useState(""),
    [credit, setCredit] = useState(""),
    [amount, setAmount] = useState("");
  const [practiceResult, setPracticeResult] = useState<boolean | null>(null);
  const variant = similarJournal(step);
  const result = diagnoseJournal(step, answer);
  if (!result)
    return (
      <section className="dc-coach" role="status">
        <h3>{t("راجع سبب الخطأ", "Review the cause of the error")}</h3>
        <p>
          {generalHints[step]?.[locale] ??
            t(
              "راجع المستند والبيانات من جديد.",
              "Review the document and the data.",
            )}
        </p>
        <small>
          {t(
            "أعد المحاولة؛ تقدمك محفوظ.",
            "Retry; your existing progress is retained.",
          )}
        </small>
      </section>
    );
  const { expected, actual, correct, checks } = result;
  const hint = !checks.amount
    ? t("راجع قيمة المستند المؤيد، وليس أي مبلغ آخر في الملف.","Use the supported amount on the source document.")
    : !checks.debit
    ? t("ما الذي حصلت عليه الشركة أو ما الالتزام الذي انخفض؟","What did the company receive, or which liability decreased?")
    : t("هل دفعت الشركة الآن أم نشأ التزام؟ راجع طريقة السداد.","Did the company pay now or incur a liability? Check the payment terms.");
  const format = (v: number) =>
    new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-GB", {
      signDisplay: "exceptZero",
    }).format(v);
  return (
    <section className="dc-coach" role="alert" dir={ar ? "rtl" : "ltr"}>
      <h3>
        <TriangleAlert aria-hidden />
        {checks.amount && !checks.credit && checks.debit
          ? t("راجع الحساب الدائن","Review the credit account")
          : t("راجع القيد قبل الترحيل","Review the entry before posting")}
      </h3>
      <div className="dc-coach-checks">
        {(
          [
            ["debit", t("الحساب المدين", "Debit account")],
            ["credit", t("الحساب الدائن", "Credit account")],
            ["amount", t("قيمة العملية", "Amount")],
          ] as const
        ).map(([k, name]) => (
          <span key={k} data-correct={checks[k]}>
            {checks[k] ? "✓" : "!"} {name} ·{" "}
            {checks[k] ? t("صحيح", "Correct") : t("راجع", "Review")}
          </span>
        ))}
      </div>
      <p><strong>{t("تلميح","Hint")} · </strong>{hint}</p>
      {reveal && <p>
        {t("ارجع للمستند:", "Return to the source:")}{" "}
        {expected.evidence[locale]}
      </p>}
      {reveal && <p>{t("الأصول والالتزامات وحقوق الملكية تظهر في المركز المالي. الإيراد والمصروف يحددان أثر العملية على الربح في قائمة الدخل.","Assets, liabilities and equity affect financial position. Revenue and expenses determine profit in the income statement.")}</p>}
      {actual && (
        <div className="dc-coach-impact">
          <h4>
            {t(
              "الأثر الافتراضي لقيدك (لم يُرحّل)",
              "Hypothetical impact of your entry (not posted)",
            )}
          </h4>
          <table>
            <thead>
              <tr>
                <th>{t("البند", "Line")}</th>
                <th>{t("قيدك", "Your draft")}</th>
                {reveal && <th>{t("القيد الصحيح", "Correct entry")}</th>}
              </tr>
            </thead>
            <tbody>
              {impactKeys.map((k) => (
                <tr key={k}>
                  <th>{labels[k][locale]}</th>
                  <td>
                    <bdi>{format(actual[k])}</bdi>
                  </td>
                  {reveal && (
                    <td>
                      <bdi>{format(correct[k])}</bdi>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <small>
            {t(
              "التغيرات بالجنيه المصري لهذه العملية فقط، وليست الأرصدة الكاملة.",
              "EGP changes from this transaction only, not total balances.",
            )}
          </small>
        </div>
      )}
      <button
        className="dc-coach-reveal"
        type="button"
        onClick={() => setReveal((v) => !v)}
      >
        {reveal
          ? t("إخفاء الحل", "Hide solution")
          : t("اعرض المعالجة وراجع الأثر", "Show treatment and impact")}
      </button>
      {reveal && (
        <p>
          <b>{t("القيد الصحيح:", "Correct entry:")}</b> {t("مدين", "Debit")}{" "}
          {studentAccounts[expected.debit][locale]} · {t("دائن", "Credit")}{" "}
          {studentAccounts[expected.credit][locale]} ·{" "}
          <bdi>{expected.amount.toLocaleString("en-GB")}</bdi> EGP.
        </p>
      )}
      {reveal && variant && (
        <div className="dc-coach-practice">
          <button
            className="dc-coach-reveal"
            type="button"
            onClick={() => setPractice((v) => !v)}
          >
            {practice
              ? t("إخفاء التدريب المشابه", "Hide similar practice")
              : t("اختبر فهمك بحالة مشابهة", "Try a similar case")}
          </button>
          {practice && (
            <>
              <h4>{t("حالة جديدة للتدريب فقط", "New practice-only case")}</h4>
              <p>{variant.evidence[locale]}</p>
              <div className="dc-coach-practice-fields">
                <label>
                  {t("مدين", "Debit")}
                  <select
                    value={debit}
                    onChange={(e) => {
                      setDebit(e.target.value);
                      setPracticeResult(null);
                    }}
                  >
                    <option value="">
                      {t("اختر الحساب", "Select account")}
                    </option>
                    {Object.entries(studentAccounts).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label[locale]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("دائن", "Credit")}
                  <select
                    value={credit}
                    onChange={(e) => {
                      setCredit(e.target.value);
                      setPracticeResult(null);
                    }}
                  >
                    <option value="">
                      {t("اختر الحساب", "Select account")}
                    </option>
                    {Object.entries(studentAccounts).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label[locale]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("القيمة (جنيه)", "Amount (EGP)")}
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setPracticeResult(null);
                    }}
                  />
                </label>
              </div>
              <button
                className="dc-coach-reveal"
                type="button"
                disabled={!debit || !credit || !amount.trim()}
                onClick={() =>
                  setPracticeResult(
                    debit === variant.debit &&
                      credit === variant.credit &&
                      Number(amount) === variant.amount,
                  )
                }
              >
                {t("تحقق من الحالة الجديدة", "Check similar case")}
              </button>
              {practiceResult !== null && (
                <p role="status">
                  {practiceResult
                    ? t(
                        "فهمت الفكرة! ارجع للمهمة الأساسية.",
                        "Great! Return to the original task.",
                      )
                    : t(
                        "راجع المستند والحسابات والقيمة من جديد.",
                        "Recheck the document, accounts and amount.",
                      )}
                </p>
              )}
              <small>
                {t(
                  "هذا تدريب إضافي محلي، لا يمنح نقاطًا أو دليل مهارة.",
                  "Extra local practice only; no XP or skill evidence.",
                )}
              </small>
            </>
          )}
        </div>
      )}
      <small>
        {t(
          "عد لنفس المهمة وصحّح الإجابة. لا ترحيل أو بناء أو دليل مهارة قبل القبول.",
          "Correct the original task. No posting, construction or evidence before acceptance.",
        )}
      </small>
    </section>
  );
}
