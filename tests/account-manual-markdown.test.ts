import { describe, expect, it } from "vitest";
import { accountLearningGuide } from "@/data/account-learning-guide";
import { accountManualMarkdown } from "@/lib/account-manual-markdown";
import { accountTreatmentPending, treatments } from "@/lib/accounting/account-content-assurance";

describe("downloadable accounting reference", () => {
  it("retains every account and applies the treatment policy to its own section", () => {
    const markdown = accountManualMarkdown();
    expect((markdown.match(/^### /gm) ?? []).length).toBe(accountLearningGuide.length);
    for (const account of accountLearningGuide) {
      const heading = `### ${account.code} — ${account.nameAr} / ${account.nameEn}`;
      expect(markdown).toContain(heading);
      const section = markdown.split(heading)[1].split(/\n##/)[0];
      if (accountTreatmentPending(account.code)) {
        expect(section).toContain("Treatment under review");
        expect(section).not.toContain(account.exampleAr);
        continue;
      }
      const treatment = treatments[account.code];
      if (treatment) {
        expect(section).toContain(treatment.recognition.en);
        expect(section).toContain(treatment.recognition.ar);
        continue;
      }
      for (const field of ["normalAr", "normalEn", "increaseSideAr", "decreaseSideAr", "increaseEffectAr", "decreaseEffectAr", "statementAr", "documentsAr", "exampleAr", "cycleAr"] as const) {
        expect(section).toContain(account[field]);
      }
    }
  });
});
