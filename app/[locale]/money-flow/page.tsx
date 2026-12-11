import { MoneyFlowHome } from "@/components/money-flow/money-flow-home";
import type { Locale } from "@/types";
export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  return <MoneyFlowHome locale={(await params).locale} />;
}
