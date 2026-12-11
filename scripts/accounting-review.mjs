import { appendFile, readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { reviewItems, reviewStatus, validateReview } from "../lib/accounting/review-center.ts";

const { values: options } = parseArgs({ options: {
  family: { type: "string" }, account: { type: "string" }, scenario: { type: "string" },
  standard: { type: "string" }, framework: { type: "string" }, severity: { type: "string" },
  status: { type: "string" }, source: { type: "string" }, coverage: { type: "string" },
  quarantine: { type: "string" }, batch: { type: "string", default: "1" },
  journal: { type: "string" }, record: { type: "string" },
  format: { type: "string", default: "markdown" },
} });

if (options.record) {
  if (!options.journal) throw new Error("Provide --journal for a private append-only JSONL file.");
  const record = validateReview(JSON.parse(await readFile(options.record, "utf8")));
  await appendFile(options.journal, `${JSON.stringify(record)}\n`, { mode: 0o600 });
  console.log("Recorded reviewer submission for the supplied version.");
} else {
  const stored = options.journal ? await readFile(options.journal, "utf8") : "";
  const records = stored.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
  const match = (key, value) => !options[key] || options[key].toLowerCase() === value.toLowerCase();
  const matches = reviewItems.filter((item) =>
    match("family", item.account.category) && match("account", item.account.code) &&
    match("severity", item.severity) && match("status", reviewStatus(item, records)) &&
    match("source", item.source) && match("coverage", item.coverage) &&
    match("quarantine", String(item.pending)) &&
    (!options.scenario || item.cases.some(({ id }) => id === options.scenario)) &&
    (!options.standard || item.standards.some((standard) => standard.toLowerCase().includes(options.standard.toLowerCase()))) &&
    (!options.framework || item.framework.includes(options.framework)),
  );
  const batch = Number(options.batch);
  if (!Number.isSafeInteger(batch) || batch < 1) throw new Error("Batch must be a positive page number.");
  const items = matches.slice((batch - 1) * 12, batch * 12);
  if (options.format === "json") console.log(JSON.stringify(items, null, 2));
  else if (options.format === "markdown") {
    console.log(`# Accounting Review Center — batch ${batch}\n\n${matches.length} matching accounts. Showing ${items.length}.\n`);
    for (const item of items) {
      const { account, cases } = item;
      console.log(`## ${account.code} — ${account.nameAr} / ${account.nameEn}\n\n**Version** ${item.version}\n`);
      console.log(`- Status: ${reviewStatus(item, records)}. Severity: ${item.severity}. Coverage: ${item.coverage}. Source: ${item.source}. Quarantined: ${item.pending}.\n- Definition and recognition: ${item.treatment?.recognition.en ?? item.pilot?.purpose.en ?? account.increaseEffectAr}\n- Normal balance: ${account.normalEn}. Documents: ${account.documentsAr}.\n- Statement: ${account.statementAr}\n`);
      console.log(`- Standards and framework: ${item.standards.join(" · ") || "Unmapped"}.\n- Existing finding: ${item.pending ? "Treatment quarantined pending framework and period validation." : "See docs/ACCOUNT-CITY-EXPANSION-MATRIX.md for remaining account criteria."}\n`);
      for (const item of cases) {
        console.log(`### ${item.title.en} / ${item.title.ar}\n\n${item.evidence.en}\n\n${item.evidence.ar}\n\n- Evidence control: ${item.missing.en}\n- Recognition and measurement: ${item.reason.en}\n- Decision: ${item.choice}\n- Entry: ${JSON.stringify(item.entries)}\n- Alternative postings: ${JSON.stringify(item.alternatives ?? [])}\n- Opening, movement and closing: ${JSON.stringify(item.reconciliation.rows)}\n- Statement impact: ${JSON.stringify(item.reconciliation.totals)}\n- Reference: [${item.reference.label}](${item.reference.url})\n- Effective period and exact applicable framework: confirm for the review scope in docs/ACCOUNTING-STANDARDS-REGISTRY.md.\n`);
      }
    }
  } else throw new Error("Use markdown or json.");
}
