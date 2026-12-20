"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, ChartNoAxesCombined, Check, Circle, ClipboardList, FileSpreadsheet, FileText, Gamepad2, Trophy } from "lucide-react";
import type { Locale } from "@/types";

const media = "/landing/reference-three/";
const text = (locale: Locale, ar: string, en: string) => locale === "ar" ? ar : en;

function WindowBar({ children }: { children: ReactNode }) {
  return <div className="trio-window-bar"><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><strong>{children}</strong></div>;
}

function Video({ clip, locale }: { clip: "excel" | "bank"; locale: Locale }) {
  const excel = clip === "excel";
  const title = excel ? text(locale, "شرح دالة SUM وتطبيقها في المحاسبة", "Using SUM in accounting") : text(locale, "مراجعة كشف الحساب البنكي", "Reviewing a bank statement");
  const transcript = excel
    ? text(locale, "من معمل Excel، اجمع الأصول في B6 بالصيغة ‎=SUM(B2:B5)‎. ثم اجمع الالتزامات وحقوق الملكية في B11 بالصيغة ‎=SUM(B8:B10)‎. مثال المصروفات بجانب الفيديو يستخدم نطاقًا مختلفًا.", "In the Excel lab, total assets in B6 with =SUM(B2:B5). Then total liabilities and equity in B11 with =SUM(B8:B10). The expense exercise beside this video uses a different range.")
    : text(locale, "في ورقة التسوية البنكية، اختر تحويل العميل BNK-301 في كشف البنك، ثم GL-108 في دفتر الشركة لمطابقة نفس العملية.", "In the bank reconciliation workpaper, select statement transaction BNK-301, then ledger entry GL-108 to match the customer transfer.");
  return <figure className="trio-video">
    <figcaption><span>{excel ? text(locale, "مشاهدة", "Watch") : text(locale, "تدريب فردي", "Solo practice")}</span><strong>{title}</strong></figcaption>
    <video aria-label={title} controls playsInline preload="none" poster={media + clip + "-" + locale + ".webp"} src={media + clip + "-" + locale + ".mp4"} />
    <details><summary>{text(locale, "خطوات الفيديو", "Video steps")}</summary><p>{transcript}</p></details>
  </figure>;
}

const expenses = [
  ["إيجار", "Rent", 40000], ["رواتب", "Payroll", 18000], ["مرافق", "Utilities", 12000], ["مستلزمات", "Supplies", 5000],
  ["تشغيل", "Operations", 15000], ["نقل", "Transport", 27000], ["صيانة", "Maintenance", 23000], ["أخرى", "Other", 60000],
] as const;
const total = expenses.reduce((sum, expense) => sum + expense[2], 0);
const number = (amount: number) => amount.toLocaleString("en-US");

export function ExcelTrainingShowcase({ locale, href }: { locale: Locale; href: string }) {
  const t = (ar: string, en: string) => text(locale, ar, en);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [formula, setFormula] = useState("");
  const [checked, setChecked] = useState(false);
  const valid = formula.toUpperCase().replace(/\s/g, "") === "=SUM(E3:E10)";
  return <section className="trio-three trio-excel" id="tools-lab" aria-labelledby="v3-tools">
    <div className="trio-stage">
      <header className="trio-heading"><h2 id="v3-tools">{t("اتفرجت على Excel كتير... طب جرّبت تشتغل؟", "Watched a lot of Excel lessons? Try doing the work.")}</h2></header>
      <div className="trio-excel-layout">
        <div className="trio-sheet">
          <WindowBar>{t("تدريب Excel للمحاسبين", "Excel training for accountants")}</WindowBar>
          <div className="trio-address" dir="ltr"><span>‹　›　↻</span><span>Debit &amp; Credit / Excel Lab</span><FileSpreadsheet aria-hidden="true" /></div>
          <form className="trio-sheet-body" onSubmit={(event) => { event.preventDefault(); setChecked(true); }}>
            <aside className="trio-sheet-steps">
              <strong><ClipboardList aria-hidden="true" />{t("المهمة الحالية", "Current task")}</strong>
              <p>{t("حلّل مصروفات الشهر واحسب الإجمالي.", "Review the month’s expenses and calculate the total.")}</p>
              <ul>
                <li><Check aria-hidden="true" />{t("راجع عمود المبلغ E.", "Review the amounts in column E.")}</li>
                <li><Check aria-hidden="true" />{t("استخدم SUM لجمع الصفوف من 3 إلى 10.", "Use SUM to add rows 3 through 10.")}</li>
                <li>{checked && valid ? <Check aria-hidden="true" /> : <Circle aria-hidden="true" />}{t("تحقق من الإجمالي في E11.", "Check the total in E11.")}</li>
              </ul>
              <button type="submit">{t("تحقق من الصيغة", "Check formula")}</button>
              <p className="trio-result" data-result={checked ? (valid ? "correct" : "retry") : "initial"} role="status">{checked && (valid ? t("صحيح. الإجمالي 200,000 جنيه.", "Correct. Total expenses are EGP 200,000.") : t("راجع نطاق الخلايا من E3 إلى E10.", "Check that your range runs from E3 to E10."))}</p>
            </aside>
            <div className="trio-workbook">
              <div className="trio-formula" dir="ltr"><span>E11</span><i>ƒx</i><input aria-label={t("صيغة الخلية E11", "Cell E11 formula")} value={formula} placeholder="=SUM(…)" autoComplete="off" onChange={(event) => { setFormula(event.target.value); setChecked(false); }} /></div>
              <table aria-label={t("بيانات مصروفات تدريبية", "Sample expense worksheet")}>
                <thead><tr className="trio-letters"><td /><td>E</td><td>D</td><td>C</td></tr><tr><td>2</td><th scope="col">{t("المبلغ (جنيه)", "Amount (EGP)")}</th><th scope="col">{t("البند", "Item")}</th><th scope="col">{t("التاريخ", "Date")}</th></tr></thead>
                <tbody>{expenses.map(([ar, en, amount], i) => <tr key={en}><td>{i + 3}</td><td>{number(amount)}</td><th scope="row">{t(ar, en)}</th><td dir="ltr">05/{String(i + 8).padStart(2, "0")}</td></tr>)}</tbody>
                <tfoot><tr><td>11</td><td><output>{checked && valid ? number(total) : "—"}</output></td><th colSpan={2}>{t("إجمالي المصروفات", "Total expenses")}</th></tr></tfoot>
              </table>
            </div>
          </form>
        </div>
        <Video clip="excel" locale={locale} />
      </div>
      <div className="trio-excel-footer"><p>{t("بدل ما تكتفي بالمشاهدة، نفّذ بنفسك على ملفات تدريبية واطّلع على النتيجة فورًا.", "Put the lesson into practice on training worksheets and see your result immediately.")}</p><a className="ol-gold" href={href}>{t("ابدأ التمرين", "Start the exercise")}<Arrow aria-hidden="true" /></a></div>
    </div>
  </section>;
}

export function CompetitionShowcase({ locale, practice, leaderboard, challenges }: { locale: Locale; practice: string; leaderboard: string; challenges: string }) {
  const t = (ar: string, en: string) => text(locale, ar, en);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [answer, setAnswer] = useState<number | null>(null);
  const steps = [t("أساسيات التسوية", "Reconciliation basics"), t("حالة عملية كاملة", "Full case"), t("تحدٍ تنافسي", "Arena challenge"), t("مستوى متقدم", "Advanced practice")];
  return <section className="trio-three trio-arena" id="arena-preview" aria-labelledby="v3-arena">
    <div className="trio-stage">
      <header className="trio-heading"><h2 id="v3-arena">{t("التطوير مش رحلة مملة", "Make professional growth engaging")}</h2><p>{t("من تدريب فردي إلى تحديات ومنافسة.", "From individual practice to challenges and competition.")}</p></header>
      <div className="trio-arena-layout">
        <div className="trio-game">
          <WindowBar><Gamepad2 aria-hidden="true" />{t("ساحة التحدي المحاسبي", "Accounting Arena")}</WindowBar>
          <div className="trio-game-body">
            <aside className="trio-arena-links">
              <strong><Trophy aria-hidden="true" />{t("المتسابقون", "Competitors")}</strong>
              <a href={leaderboard}>{t("لوحة المتصدرين", "Leaderboard")}</a>
              <p>{t("الترتيب الرسمي متاح بعد تسجيل الدخول.", "Sign in to see official rankings.")}</p>
              <a href={challenges}>{t("المهام والتحديات", "Missions and challenges")}</a>
            </aside>
            <div className="trio-bank-case">
              <span className="trio-gold-label">{t("مثال تدريبي · متوسط", "Sample exercise · intermediate")}</span>
              <div className="trio-bank-paper">
                <h3>{t("تحدي تسوية حساب البنك", "Bank reconciliation challenge")}</h3>
                <p>{t("شيك بقيمة 15,000 جنيه اتسجّل في دفاتر الشركة ولسه ما اتصرفش. كام رصيد البنك بعد التسوية؟", "A cheque for EGP 15,000 is in the books and has not cleared. What’s the adjusted bank balance?")}</p>
                <dl><div><dt>{t("كشف الحساب", "Bank statement")}</dt><dd>215,000</dd></div><div><dt>{t("دفاتر الشركة", "Company books")}</dt><dd>200,000</dd></div></dl>
                <div className="trio-answer" role="group" aria-label={t("اختار الرصيد بعد التسوية", "Choose the adjusted balance")}>
                  {[200000, 215000].map(amount => <button key={amount} type="button" aria-pressed={answer === amount} onClick={() => setAnswer(amount)}>{number(amount)}</button>)}
                </div>
                <p className="trio-result" data-result={answer === null ? "initial" : answer === 200000 ? "correct" : "retry"} role="status">{answer === null ? null : answer === 200000 ? t("صحيح. اطرح الشيك المعلّق من رصيد الكشف.", "Correct. Subtract the outstanding cheque from the statement balance.") : t("راجع أثر الشيك المعلّق على رصيد الكشف.", "Review how the outstanding cheque affects the statement balance.")}</p>
              </div>
            </div>
            <aside className="trio-arena-steps">
              <strong>{t("رحلة التطور", "Practice path")}</strong>
              <ol>{steps.map((step, i) => <li key={step}><span aria-hidden="true">{i + 1}</span>{step}</li>)}</ol>
              <a className="ol-gold" href={practice}>{t("تحدي جديد", "New challenge")}<Arrow aria-hidden="true" /></a>
            </aside>
          </div>
        </div>
        <Video clip="bank" locale={locale} />
      </div>
    </div>
  </section>;
}

export function CareerShowcase({ locale, career, cv, employer }: { locale: Locale; career: string; cv: string; employer: string }) {
  const t = (ar: string, en: string) => text(locale, ar, en);
  const files = [
    ["Bank_Reconciliation.xlsx", t("ورقة بتطابق بين كشف البنك ودفتر الشركة.", "A workpaper matching the bank statement against the ledger.")],
    ["Month_End_Close.pdf", t("مثال لقائمة مراجعة الإقفال الشهري.", "An example month-end close checklist.")],
    ["Financial_Analysis.xlsx", t("مثال على تحليل أرقام القوائم المالية.", "An example financial statement analysis.")],
  ] as const;
  const milestones = [t("Excel المحاسبي", "Accounting Excel"), t("التسويات البنكية", "Bank reconciliation"), t("إقفال الفترة", "Period close"), t("التقارير المالية", "Financial reporting")];
  return <section className="trio-three trio-career" id="career-center" aria-labelledby="v3-career-title">
    <div className="trio-stage">
      <header className="trio-heading"><h2 id="v3-career-title">{t("خلي كل مهمة تضيف حاجة لمستقبلك", "Make every task count toward your future")}</h2></header>
      <div className="trio-career-flow">
        <article>
          <div className="trio-doc trio-cv-paper"><strong>{t("سيرة ذاتية عامة", "Traditional CV")}</strong><small>{t("نموذج توضيحي", "Illustrative sample")}</small><b>Ahmed Mansour</b><p>{t("بكالوريوس تجارة · محاسبة", "Bachelor of Commerce · Accounting")}</p><b>{t("المهارات", "Skills")}</b><p>Excel · Accounting</p></div>
          <h3 className="trio-gold-label">{t("بداية الرحلة", "Starting out")}</h3><p>{t("سيرة ذاتية تقليدية بخبرة محدودة.", "A traditional CV with limited experience.")}</p>
        </article>
        <article>
          <div className="trio-doc trio-files">{files.map(([file, copy]) => <details key={file}><summary><FileSpreadsheet aria-hidden="true" /><bdi>{file}</bdi><Check aria-hidden="true" /></summary><p>{copy}</p></details>)}</div>
          <h3 className="trio-gold-label">{t("أدلة على المهارات", "Evidence of skills")}</h3><p>{t("نماذج لمخرجات التسويات والإقفال والتحليل المالي.", "Sample work from reconciliation, close and financial analysis.")}</p>
        </article>
        <article className="trio-ats">
          <div className="trio-doc trio-ats-paper" dir="ltr"><small>Sample CV</small><strong>Ahmed Mansour</strong><b>Accounting Trainee</b><h3>Professional Summary</h3><p>Commerce graduate with simulated practice in reconciliations and reporting.</p><h3>Practical Projects</h3><p>Matched bank transactions in a training workpaper.</p><h3>Skills</h3><p>Excel · Bank Reconciliation · Financial Reporting</p></div>
          <h3><a className="trio-gold-label" href={cv}>{t("سيرة ذاتية جاهزة لسوق العمل", "Open the ATS-friendly CV")}</a></h3><p>{t("صيغة ATS تعرض مهاراتك وأعمالك التدريبية المؤهلة.", "An ATS-friendly format for your eligible work and skills.")}</p>
        </article>
        <article className="trio-phone">
          <div className="trio-phone-shell"><strong><BriefcaseBusiness aria-hidden="true" />{t("ملف الأعمال", "Portfolio")}</strong>
            {files.map(([file], i) => <span key={file}><FileText aria-hidden="true" />{milestones[i + 1]}</span>)}
          </div>
          <h3><a className="trio-gold-label" href={career}>{t("ملف أعمال رقمي", "Open your portfolio")}</a></h3><p>{t("اعرض نماذج من شغلك واختر إيه اللي تشاركه.", "Show examples of your work and choose what to share.")}</p>
        </article>
        <article className="trio-employer-device">
          <div className="trio-laptop"><div><h3><BriefcaseBusiness aria-hidden="true" />{t("من منظور صاحب العمل", "The employer’s view")}</h3><p>{t("أمثلة الأعمال بتوضح المهارات اللي اتدرّبت عليها وطريقة تطبيقها.", "Work samples show what a candidate practised and how they applied it.")}</p><a href={employer}>{t("استكشف بوابة الشركات", "Explore the employer portal")}</a></div></div>
        </article>
      </div>
      <div className="trio-career-road">
        <ol>{milestones.map((item) => <li key={item}><i aria-hidden="true" />{item}</li>)}</ol><a className="ol-gold" href={career}><ChartNoAxesCombined aria-hidden="true" />{t("مهارات أقوى وفرص أفضل", "Stronger skills, better opportunities")}</a>
      </div>
    </div>
  </section>;
}
