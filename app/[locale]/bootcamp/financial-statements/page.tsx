import type { Locale } from "@/types";
import { authorizePage } from "@/lib/server/auth/page";
import { CloudUnavailable } from "@/components/cloud/unavailable";
import { FinancialStatementsTraining } from "@/components/student/financial-statements-training";
import "@/app/financial-statements-training.css";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  if (!(await authorizePage(locale, "bootcamp/financial-statements")))
    return <CloudUnavailable locale={locale} />;
  return <FinancialStatementsTraining locale={locale} />;
}
