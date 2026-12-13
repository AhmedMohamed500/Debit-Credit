"use client";

import { useState } from "react";
import Link from "next/link";
import type { Locale } from "@/types";
import "@/app/open-access.css";

const candidates = [
  { id: "demo-1", name: ["Mariam Demo", "مريم — نموذج"], track: "ap", skill: ["Three-way matching", "المطابقة الثلاثية"], project: ["Reconciled a fictional supplier invoice to its order and goods receipt.", "طابقت فاتورة مورد افتراضية مع أمر الشراء وإذن الاستلام."] },
  { id: "demo-2", name: ["Omar Demo", "عمر — نموذج"], track: "treasury", skill: ["Bank reconciliation", "التسوية البنكية"], project: ["Separated timing differences from bank fees in a training workpaper.", "فصل فروق التوقيت عن رسوم البنك في ورقة تدريبية."] },
  { id: "demo-3", name: ["Nour Demo", "نور — نموذج"], track: "gl", skill: ["Trial balance review", "مراجعة ميزان المراجعة"], project: ["Traced a misplaced balance to the correct account in a simulated ledger.", "تتبعت رصيدًا غير مصنّف في أستاذ افتراضي."] },
] as const;

export function GuestEmployerDemo({ locale }: { locale: Locale }) {
  const ar = locale === "ar", language = ar ? 1 : 0;
  const say = (en: string, arabic: string) => ar ? arabic : en;
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("");
  const [onlyShortlist, setOnlyShortlist] = useState(false);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [compared, setCompared] = useState<string[]>([]);
  const [contact, setContact] = useState("");
  const visible = candidates.filter((item) => (!track || track === item.track) &&
    (!onlyShortlist || shortlist.includes(item.id)) &&
    [...item.name, ...item.skill].join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const toggle = (items: string[], id: string) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id];
  return <>
    <main className="cloud-page open-access">
      <section className="cloud-card">
        <Link href={`/${locale}/employers`}>{say("Back to employers", "العودة إلى بوابة الشركات")}</Link>
        <h1>{say("Employer portal demo", "تجربة بوابة الشركات")}</h1>
        <p>{say("Explore fictional candidates. Shortlists and contact simulations stay in this demo.", "استكشف مرشحين خياليين. القوائم وطلبات التواصل محاكاة داخل هذه الصفحة.")}</p>
        <label>{say("Search names or skills", "ابحث بالاسم أو المهارة")} <input value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label>{say("Accounting track", "المسار المحاسبي")} <select value={track} onChange={(event) => setTrack(event.target.value)}>
          <option value="">{say("All tracks", "كل المسارات")}</option>
          <option value="ap">{say("Accounts payable", "الموردون")}</option>
          <option value="treasury">{say("Treasury", "الخزينة")}</option>
          <option value="gl">{say("General ledger", "الحسابات العامة")}</option>
        </select></label>
        <label><input type="checkbox" checked={onlyShortlist} onChange={(event) => setOnlyShortlist(event.target.checked)} />
          {say("Shortlist only", "القائمة المختصرة فقط")}</label>
        {visible.length === 0 && <p role="status">{say("No matching demo candidates.", "لا يوجد مرشح تجريبي مطابق.")}</p>}
      </section>
      {visible.map((item) => <article key={item.id} className="cloud-card">
        <h2>{item.name[language]}</h2><p>{item.skill[language]}</p>
        <details><summary>{say("Review training project", "راجع المشروع التدريبي")}</summary><p>{item.project[language]}</p></details>
        <button type="button" aria-pressed={shortlist.includes(item.id)} onClick={() => setShortlist(toggle(shortlist, item.id))}>
          {shortlist.includes(item.id) ? say("Remove from shortlist", "أزل من القائمة") : say("Add to shortlist", "أضف للقائمة")}
        </button>
        <button type="button" aria-pressed={compared.includes(item.id)} onClick={() => setCompared(toggle(compared, item.id))}>
          {say("Compare candidate", "قارن المرشح")}
        </button>
        <button type="button" onClick={() => setContact(item.id)}>{say("Simulate contact request", "حاكِ طلب تواصل")}</button>
        {contact === item.id && <p role="status">{say("Demo request recorded on this screen. No message was sent.", "اتسجل طلب تجريبي على الشاشة. لم تُرسل رسالة.")}</p>}
      </article>)}
      {compared.length > 0 && <section className="cloud-card">
        <h2>{say("Candidate comparison", "مقارنة المرشحين")}</h2>
        <dl>{candidates.filter((item) => compared.includes(item.id)).map((item) => <div key={item.id}>
          <dt>{item.name[language]}</dt><dd>{item.skill[language]} · {item.project[language]}</dd>
        </div>)}</dl>
        <button type="button" onClick={() => setCompared([])}>{say("Clear comparison", "امسح المقارنة")}</button>
      </section>}
    </main>
  </>;
}
