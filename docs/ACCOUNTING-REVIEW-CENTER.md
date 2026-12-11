# Accounting Review Center

The reviewer workspace is a local CLI. It has no deployed page, administrative API, database, or third-party subscription. Give access to the private repository and to the separate review journal only to assigned reviewers. Keep real reviewer records outside the repository and share them with the release owner through the approved team channel.

```powershell
node --import tsx scripts/accounting-review.mjs --family assets --batch 1
node --import tsx scripts/accounting-review.mjs --account 1141 --format json
node --import tsx scripts/accounting-review.mjs --scenario insurance-payment --standard Framework
node --import tsx scripts/accounting-review.mjs --quarantine true --severity high --batch 1
```

Filters are `--family`, `--account`, `--scenario`, `--standard`, `--framework` (`IFRS`, `EAS-mapped`), `--severity`, `--status`, `--source`, `--coverage`, and `--quarantine`. Output pages contain up to 12 accounts. The source column distinguishes references mapped to a case or treatment from unverified links. A mapped source requires reviewer confirmation of its applicable version, exception, and date.

Use JSON output to inspect the full item, including both names, the existing guide, case facts and assumptions, evidence, expected treatment, balances and statement impact. The Markdown report provides a readable workpaper. A missing alternative signifies that none is configured for that case. A referenced standard or an export does not mark an item as professionally approved.

## Recording a reviewer decision

Prepare a private JSON file with `account`, `reviewer`, `capacity`, `reviewDate` (YYYY-MM-DD), `scope`, `version` (copy the full export fingerprint), `comments`, `corrections` and `decision` (`accepted` or `rejected`). A rejection requires corrections. Put the applicable reporting period, framework, source edition/clauses, excluded topics and items actually assessed in the scope. The CLI validates the version and appends the reviewer record to the designated JSONL. Identity and qualification must be verified by the release owner.

```powershell
node --import tsx scripts/accounting-review.mjs --record PRIVATE-RECORD.json --journal PRIVATE-REVIEWS.jsonl
node --import tsx scripts/accounting-review.mjs --journal PRIVATE-REVIEWS.jsonl --status re-review
```

A new fingerprint is computed when account data, treatments, quarantine, answers, evidence, sources or linked opening balances or calculated impacts change. Re-export the current version when resubmitting. The journal is reviewer evidence, separate from a release authorization. Scope limitations transfer to the release manifest. No real reviewer submissions were received for V3.
