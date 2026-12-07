#!/usr/bin/env bash
set -euo pipefail
mkdir -p docs/adr
cat > docs/adr/README.md <<'MD'
# Architecture decision records

| # | Decision | Status |
| --- | --- | --- |
| [1](0001-record-architecture-decisions.md) | Record architecture decisions | Accepted |
| [2](0002-postgres.md) | Use PostgreSQL | Accepted |
| [3](0003-drizzle.md) | Use Drizzle ORM | Accepted |
MD
cat > docs/adr/0001-record-architecture-decisions.md <<'MD'
# 1. Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-12-07

## Context
We want decisions written down.

## Decision
Use short numbered ADRs in docs/adr.

## Template

# N. Title
- **Status:** Proposed
- **Date:** YYYY-MM-DD
## Context
## Decision
## Consequences
## Alternatives considered
## Revisit if
MD
printf '# 2. Use PostgreSQL\n\n- **Status:** Accepted\n' > docs/adr/0002-postgres.md
printf '# 3. Use Drizzle ORM\n\n- **Status:** Accepted\n' > docs/adr/0003-drizzle.md
