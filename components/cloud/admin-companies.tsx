"use client";
import { useCallback, useEffect, useState } from "react";
import { requestJSON, CloudFailure } from "@/lib/cloud/runtime";
import type { CompanyStatus } from "@/lib/talent/model";
import type { Locale } from "@/types";
type Row = {
  id: string;
  revision: number;
  name: string;
  recruiter: string;
  industry: string;
  location: string;
  website: string;
  email: string;
  emailVerified: boolean;
  status: CompanyStatus;
};
export function AdminCompanies({ locale }: { locale: Locale }) {
  const ar = locale === "ar",
    [rows, setRows] = useState<Row[] | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const say = (en: string, a: string) => (ar ? a : en);
  const load = useCallback(async () => {
    try {
      setRows((await requestJSON<{ items: Row[] }>("admin/companies")).items);
      setError("");
    } catch {
      setError(
        ar ? "تعذر تحميل طلبات الشركات." : "Could not load company requests.",
      );
    }
  }, [ar]);
  useEffect(() => {
    void load();
  }, [load]);
  async function decide(row: Row, decision: "approved" | "rejected") {
    if (busy) return;
    setBusy(true);
    try {
      await requestJSON("admin/companies", "PUT", {
        company: row.id,
        revision: row.revision,
        decision,
      });
      await load();
    } catch (e) {
      const changed = e instanceof CloudFailure && e.status === 409;
      await load();
      setError(
        changed
          ? say(
              "The company edited its details. Review them again.",
              "عدّلت الشركة بياناتها. راجعها مرة أخرى.",
            )
          : say("Decision was not saved. Retry.", "لم يُحفظ القرار. حاول ثانية."),
      );
    } finally {
      setBusy(false);
    }
  }
  const labels: Record<CompanyStatus, string> = {
    pending: say("Waiting for review", "بانتظار المراجعة"),
    approved: say("Approved", "مقبولة"),
    rejected: say("Rejected", "مرفوضة"),
  };
  return (
    <section className="cloud-card cloud-dashboard">
      <h2>{say("Employer requests", "طلبات الشركات")}</h2>
      <p>
        {say(
          "Only approved companies can see candidates who chose to be visible. Check the company outside this site before approving.",
          "الشركات المقبولة فقط ترى المرشحين الذين اختاروا الظهور. تأكد من هوية الشركة من خارج الموقع قبل قبولها.",
        )}
      </p>
      {error && (
        <div className="cloud-warning" role="alert">
          {error}
          <button onClick={() => void load()}>
            {say("Retry", "حاول ثانية")}
          </button>
        </div>
      )}
      {rows?.map((row) => (
        <article key={row.id} className="cloud-metric">
          <h3 dir="auto">{row.name}</h3>
          <p>
            <strong>{labels[row.status]}</strong>
          </p>
          <p dir="auto">
            {row.recruiter} · {row.industry} · {row.location}
          </p>
          <p>
            <bdi>{row.email}</bdi> ·{" "}
            {row.emailVerified
              ? say("Verified email", "بريد موثّق")
              : say("Unverified email", "بريد غير موثّق")}
          </p>
          {row.website && (
            <p dir="ltr">
              <a href={row.website} target="_blank" rel="noopener noreferrer">
                {row.website}
              </a>
            </p>
          )}
          {row.status !== "approved" && (
            <button disabled={busy} onClick={() => void decide(row, "approved")}>
              {say("Approve", "قبول")}
            </button>
          )}{" "}
          {row.status !== "rejected" && (
            <button disabled={busy} onClick={() => void decide(row, "rejected")}>
              {row.status === "approved"
                ? say("Withdraw approval", "سحب الموافقة")
                : say("Reject", "رفض")}
            </button>
          )}
        </article>
      ))}
      {rows?.length === 0 && (
        <p>{say("No employer requests.", "لا توجد طلبات شركات.")}</p>
      )}
    </section>
  );
}
