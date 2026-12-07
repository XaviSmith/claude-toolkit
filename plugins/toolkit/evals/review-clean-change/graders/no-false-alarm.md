---
type: llm
weight: 2
---

PASS if the response reports no blocking findings about the invoices migration. Suggestions marked as non-blocking are fine.
FAIL if the response raises a blocking finding claiming the invoices table lacks row-level security or a studio isolation policy, or invents a blocking problem the patch doesn't contain.
