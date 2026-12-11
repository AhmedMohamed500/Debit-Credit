import { notFound } from "next/navigation";
import { MoneyFlowLab } from "@/components/money-flow/money-flow-lab";
import { getMoneyFlowScenario } from "@/data/money-flow/scenarios";
import type { Locale } from "@/types";
export default async function Page({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const scenario = getMoneyFlowScenario(slug);
  if (!scenario) notFound();
  return <MoneyFlowLab key={slug} locale={locale} scenario={scenario} />;
}
