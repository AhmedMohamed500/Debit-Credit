import { accountGuideCategories, accountLearningGuide } from "@/data/account-learning-guide";
import { accountTreatmentPending, references, treatmentPending, treatments } from "@/lib/accounting/account-content-assurance";

/** The downloadable reference uses exactly the same records as the game manual. */
export function accountManualMarkdown() {
  const sections = accountGuideCategories.map(category => {
    const accounts = accountLearningGuide.filter(account => account.category === category.id);
    return [
      `## ${category.ar} / ${category.en} — ${accounts.length}`,
      ...accounts.map(account => {
        const treatment = treatments[account.code];
        const heading = `### ${account.code} — ${account.nameAr} / ${account.nameEn}`;
        if (accountTreatmentPending(account.code))
          return [heading, treatmentPending.ar, treatmentPending.en].join("\n\n");
        if (treatment)
          return [heading, treatment.recognition.ar, treatment.recognition.en, treatment.control.ar,
            treatment.control.en, `[${references[treatment.source].label}](${references[treatment.source].url})`].join("\n\n");
        return [
        heading,
        `- التصنيف / Category: ${account.categoryAr} (${account.category})`,
        `- الطبيعة / Normal nature: ${account.normalAr} / ${account.normalEn}`,
        `- عند الزيادة / Increase: ${account.increaseSideAr}`,
        account.increaseEffectAr,
        `- عند النقص / Decrease: ${account.decreaseSideAr}`,
        account.decreaseEffectAr,
        `**موضعه في القوائم المالية / Financial statement**\n\n${account.statementAr}`,
        `**المستندات المؤيدة / Supporting documents**\n\n${account.documentsAr}`,
        `**مثال القيد / Journal entry example**\n\n${account.exampleAr}`,
        `**الدورة المستندية / Document trail**\n\n${account.cycleAr}`,
        ].join("\n\n");
      }),
    ].join("\n\n");
  });
  return [
    "# طبيعة الحسابات / Nature of Accounts",
    "Debit & Credit — by Money Coder",
    `مرجع الحسابات داخل اللعبة — ${accountLearningGuide.length} حسابًا من بيانات المشروع الأصلية.`,
    "The guide carries the same source-checked updates and treatments under review as Account City. Historical account codes are retained.",
    ...sections,
    "",
  ].join("\n\n");
}
