import Link from "next/link";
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
    <main className="platform-page">
      <section className="academy-foundation">
        <Link href={`/${locale}/academy`}>{locale === "ar" ? "ارجع للأكاديمية" : "Back to Academy"}</Link>
        <h1>{cycle.title[locale]}</h1>
        <p>{content.introduction[locale]}</p>
        <AccountLifecycle locale={locale} initial={cycle.id} />
      </section>
    </main>
  </>;
}
