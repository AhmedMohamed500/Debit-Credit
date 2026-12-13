import { MarketingLanding } from "@/components/platform/marketing-landing";
import type { Locale } from "@/types";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { GameHub } from "@/components/platform/game-hub";
import { backendConfigured } from "@/lib/server/security/env";
import { requireUser } from "@/lib/server/auth/guards";
import { HttpError } from "@/lib/server/security/http";
import { personalFor } from "@/lib/server/profiles/personal";
import "@/app/student.css";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const title = locale === "ar" ? "رحلة محاسبية تفاعلية" : "An Interactive Accounting Journey";
  const description = locale === "ar"
    ? "تعلم المحاسبة بالممارسة داخل شركات افتراضية، وطوّر مهاراتك من الأساسيات إلى القوائم المالية."
    : "Practise accounting inside fictional companies, from the fundamentals to financial statements.";
  return {
    title,
    description,
    alternates: { canonical: `/${locale}`, languages: { ar: "/ar", en: "/en" } },
    openGraph: {
      type: "website", siteName: "Debit & Credit", title, description,
      url: `/${locale}`, locale: locale === "ar" ? "ar_EG" : "en_US",
      images: [{ url: "/landing/final-v2/hero.webp", width: 1920, height: 819, alt: title }],
    },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  let user = null;
  if (backendConfigured()) {
    try {
      user = await requireUser(await headers());
    } catch (error) {
      if (!(error instanceof HttpError && error.status === 401)) throw error;
    }
  }
  if (!user) return <MarketingLanding locale={locale} />;
  const personal = await personalFor(user.id);
  if (!personal.data)
    redirect(
      `/${locale}/student-profile?next=${encodeURIComponent(`/${locale}`)}`,
    );
  return <GameHub locale={locale} showJourney />;
}
