import type { Locale } from "@/types";
import { FinancialStatementsTraining } from "@/components/student/financial-statements-training";
import "@/app/financial-statements-training.css";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <FinancialStatementsTraining locale={locale} />;
}
