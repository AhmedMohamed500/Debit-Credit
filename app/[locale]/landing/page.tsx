import { MarketingLanding } from "@/components/platform/marketing-landing";
import type { Locale } from "@/types";
import type { Metadata } from "next";
import "@/app/student.css";
import "@/app/owner-landing.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const title = locale === "ar" ? "رحلة محاسبية تفاعلية" : "An Interactive Accounting Journey";
  const description = locale === "ar"
    ? "تعلم المحاسبة بالممارسة داخل شركات افتراضية، وطوّر مهاراتك من الأساسيات إلى القوائم المالية."
    : "Practise accounting inside fictional companies, from the fundamentals to financial statements.";
  return {
    title,
    description,
    alternates: { canonical: `/${locale}/landing`, languages: { ar: "/ar/landing", en: "/en/landing" } },
    openGraph: {
      type: "website", siteName: "Debit & Credit", title, description,
      url: `/${locale}/landing`, locale: locale === "ar" ? "ar_EG" : "en_US",
      images: [{ url: "/landing/approved-implementation/arena-v2-2172.webp", width: 2172, height: 724, alt: title }],
    },
  };
}
export default async function LandingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <MarketingLanding locale={locale} />;
}
