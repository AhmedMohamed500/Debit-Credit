"use client";

import Link from "next/link";
import { useState } from "react";
import { Medal, Trophy } from "lucide-react";
import { PlatformNav } from "@/components/platform/platform-nav";
import { competitionPracticeCases, scoreChallenge } from "@/lib/local-competition/v2";
import type { LocalPlayerProfile } from "@/lib/local-competition/model";
import type { Locale } from "@/types";
import "@/app/open-access.css";

const profile: LocalPlayerProfile = {
  id: "guest", displayName: "Guest", persona: "student", track: "foundation", level: 1,
  createdAt: "", updatedAt: "", data: {},
};
const cases = competitionPracticeCases("2026-12-11", profile);
const accounts = [
  ["equipment", "Equipment", "المعدات"], ["suppliers", "Suppliers", "الموردون"],
  ["bank", "Bank", "البنك"], ["customers", "Customers", "العملاء"],
  ["officeExpense", "Office expense", "مصروف المكتب"], ["cash", "Cash", "الصندوق"],
  ["bank-charges", "Bank charges", "رسوم بنكية"],
] as const;

export function GuestCompetition({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const [active, setActive] = useState(cases[0].caseId);
  const challenge = cases.find((item) => item.caseId === active)!;
  return <>
    <PlatformNav locale={locale} />
    <div>
      <main className="cloud-page open-access ag-competition">
        <header className="ag-section-banner ag-competition-banner">
          <h1><Trophy />{say("Competition practice", "تدريب المنافسة")}</h1>
          <p>{say("Solve the competition cases at your own pace. Results here are personal practice.", "حل حالات المنافسة بالسرعة اللي تناسبك. النتيجة هنا تدريب شخصي.")}</p>
        </header>
        <div className="ag-arena">
          <section className="cloud-card ag-arena-select">
          <h2>{say("Practice cases", "حالات التدريب")}</h2>
          <label>{say("Choose a case", "اختر حالة")} <select value={active} onChange={(event) => setActive(event.target.value)}>
            {cases.map((item) => <option key={item.caseId} value={item.caseId}>{item.title[locale]}</option>)}
          </select></label>
          </section>
          <aside className="ag-arena-rank">
            <h2><Medal />{say("Official standings", "الترتيب الرسمي")}</h2>
            <Link className="ag-gold" href={`/${locale}/login?next=${encodeURIComponent(`/${locale}/competition`)}`}>{say("Sign in for official competition", "سجّل الدخول للمنافسة الرسمية")}</Link>
          </aside>
          <CompetitionWork key={active} challenge={challenge} locale={locale} />
        </div>
      </main>
    </div>
  </>;
}

function CompetitionWork({ locale, challenge }: { locale: Locale; challenge: (typeof cases)[number] }) {
  const ar = locale === "ar";
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const [inspected, setInspected] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof scoreChallenge>>();
  return <section className="cloud-card ag-arena-work">
    <header><h2>{challenge.title[locale]}</h2><p>{challenge.context[locale]}</p></header>
    <div className="ag-arena-evidence">
    <h3>{say("Supporting documents", "المستندات المؤيدة")}</h3>
    {challenge.documents.map((doc) => <details key={doc.id} onToggle={(event) => {
      if (event.currentTarget.open) setInspected((previous) => [...new Set([...previous, doc.id])]);
    }}><summary>{doc.title[locale]}</summary><p>{doc.summary[locale]}</p></details>)}
    </div>
    <form onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const action = data.get("action");
      if (action !== "post" && action !== "hold" && action !== "investigate") return;
      setAttempts(attempts + 1);
      setResult(scoreChallenge(challenge, {
        action, inspected, attempts: attempts + 1, debit: String(data.get("debit")),
        credit: String(data.get("credit")), amount: Number(data.get("amount")),
      }, profile, false, new Date().toISOString()));
    }}>
      <label>{say("Decision", "القرار")} <select name="action">
        <option value="post">{say("Post", "رحّل")}</option><option value="hold">{say("Hold", "أوقف")}</option>
        <option value="investigate">{say("Investigate", "تحقق")}</option>
      </select></label>
      {(["debit", "credit"] as const).map((side) => <label key={side}>
        {side === "debit" ? say("Debit", "مدين") : say("Credit", "دائن")} <select name={side}
          aria-label={side === "debit" ? say("Debit", "مدين") : say("Credit", "دائن")} required defaultValue="">
          <option value="">{say("Choose an account", "اختر حسابًا")}</option>
          {accounts.map(([id, en, a]) => <option key={id} value={id}>{say(en, a)}</option>)}
        </select>
      </label>)}
      <label>{say("Amount (EGP)", "المبلغ بالجنيه")} <input name="amount" required type="number" min="1" step="1" /></label>
      <button type="submit">{say("Check my practice", "راجع إجابتي")}</button>
    </form>
    {result && <div role="status">
      <p>{say("Practice score", "نتيجة التدريب")} <bdi>{result.score}/100</bdi></p>
      <p>{result.dimensions.accuracy === 100 ? say("The entry is accurate.", "القيد دقيق.") : say("Review the accounts, sides and amount.", "راجع الحسابات وأطراف القيد والمبلغ.")}</p>
      <p>{result.dimensions.judgment === 100 ? say("Posting is supported by the reviewed file.", "الترحيل مؤيد بالمستندات التي راجعتها.") : say("Open and verify each source before posting.", "افتح كل مستند وراجعه قبل الترحيل.")}</p>
    </div>}
  </section>;
}
