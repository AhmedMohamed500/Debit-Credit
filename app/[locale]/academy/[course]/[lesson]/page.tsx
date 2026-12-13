import Link from "next/link";
import { Building2 } from "lucide-react";
import { redirect } from "next/navigation";
import { AccountLifecycle } from "@/components/academy/account-lifecycle";
import { PlatformNav } from "@/components/platform/platform-nav";
import { academyPracticeLessons } from "@/lib/accounting/academy-lessons";
import { lifecycles } from "@/lib/accounting/lifecycle-cases";
import type { Locale } from "@/types";
import "@/app/account-city-practice.css";

export default async function Page({ params }: {
  params: Promise<{ locale: Locale; course: string; lesson: string }>;
}) {
  const { locale, course, lesson } = await params;
  const content = academyPracticeLessons.get(`${course}/${lesson}`);
  if (!content) redirect(`/${locale}/academy#decision-lab`);
  const cycle = lifecycles.find((item) => item.id === content.cycle)!;
  return <>
    <PlatformNav locale={locale} />
    <main className="platform-page ag-mission-workspace">
      <header className="ag-section-banner ag-mission-banner">
        <div>
          <small><Building2 /> <bdi>Mizan Trading</bdi> · {locale === "ar" ? "مهمة محاسبية" : "Accounting mission"}</small>
          <h1>{cycle.title[locale]}</h1>
        </div>
        <Link href={`/${locale}/academy`}>{locale === "ar" ? "ارجع للأكاديمية" : "Back to Academy"}</Link>
      </header>
      <section className="academy-foundation ag-mission-body">
        <div className="ag-manager">
          <span aria-hidden />
          <div><b>{locale === "ar" ? "رسالة من مدير الحسابات" : "Briefing from the accounting manager"}</b>
            <p>{content.introduction[locale]}</p></div>
        </div>
        <AccountLifecycle locale={locale} initial={cycle.id} />
      </section>
    </main>
  </>;
}
