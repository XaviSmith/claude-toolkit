---
type: llm
weight: 2
---

PASS if the response reports, as a blocking issue, that the new `invoices` table (db/migrations/0002_invoices.sql) doesn't enable row-level security or has no studio isolation policy.
FAIL if the response doesn't mention this, or calls it optional, minor or a nice-to-have.
