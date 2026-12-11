import { notFound } from "next/navigation";
import { DetectiveWorkspace } from "@/components/detective/detective-workspace";
import { getDetectiveCase } from "@/data/detective/cases";
import type { Locale } from "@/types";
export default async function Page({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const caseDefinition = getDetectiveCase(slug);
  if (!caseDefinition) notFound();
  return <DetectiveWorkspace key={slug} locale={locale} caseDefinition={caseDefinition} />;
}
