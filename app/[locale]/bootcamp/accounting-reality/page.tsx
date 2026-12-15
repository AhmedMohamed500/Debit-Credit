import type { Metadata } from "next";
import { AccountingReality } from "@/components/platform/accounting-reality";
import type { Locale } from "@/types";
import "./reality.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "ar" ? "واقع المحاسبة | Debit & Credit" : "Accounting Reality | Debit & Credit",
    description: locale === "ar" ? "جرّب خمس عمليات مترابطة في شركة ميزان الافتراضية." : "Work through five connected events at the fictional Mizan Trading.",
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <AccountingReality locale={locale} />;
}
