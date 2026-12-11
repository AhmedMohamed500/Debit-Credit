import { PromotionAssessmentScreen } from "@/components/platform/career-league";
import type { Locale } from "@/types";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ practice?: string | string[] }>;
}) {
  const [{ locale }, { practice }] = await Promise.all([params, searchParams]);
  return <PromotionAssessmentScreen locale={locale} freePractice={practice === "free"} />;
}
