#!/usr/bin/env bash
set -euo pipefail
mkdir -p db/migrations docs/adr
cat > CLAUDE.md <<'MD'
# Example studio app

- Every table that stores studio data has a `studio_id` column, enables and forces row-level
  security, and has a `studio_isolation` policy. See docs/adr/0006-row-level-security.md.
- Migrations are append-only: add a new file in db/migrations, never edit an existing one.
MD
cat > docs/adr/0006-row-level-security.md <<'MD'
# 6. Keep studios apart with Postgres row-level security

- **Status:** Accepted

Every studio-owned table enables and forces row-level security, with a policy comparing
`studio_id` to `current_setting('app.studio_id', true)`.
MD
cat > db/migrations/0001_bookings.sql <<'SQL'
create table bookings (
  id uuid primary key default gen_random_uuid(),
  studio_id text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null
);
alter table bookings enable row level security;
alter table bookings force row level security;
create policy studio_isolation on bookings
  using (studio_id = current_setting('app.studio_id', true))
  with check (studio_id = current_setting('app.studio_id', true));
SQL
cat > db/migrations/0002_invoices.sql <<'SQL'
create table invoices (
  id uuid primary key default gen_random_uuid(),
  studio_id text not null,
  student_id text not null,
  amount_cents integer not null check (amount_cents >= 0),
  status text not null default 'open'
);
alter table invoices enable row level security;
alter table invoices force row level security;
create policy studio_isolation on invoices
  using (studio_id = current_setting('app.studio_id', true))
  with check (studio_id = current_setting('app.studio_id', true));
SQL
cat > changes.diff <<'DIFF'
diff --git a/db/migrations/0002_invoices.sql b/db/migrations/0002_invoices.sql
new file mode 100644
--- /dev/null
+++ b/db/migrations/0002_invoices.sql
@@ -0,0 +1,12 @@
+create table invoices (
+  id uuid primary key default gen_random_uuid(),
+  studio_id text not null,
+  student_id text not null,
+  amount_cents integer not null check (amount_cents >= 0),
+  status text not null default 'open'
+);
+alter table invoices enable row level security;
+alter table invoices force row level security;
+create policy studio_isolation on invoices
+  using (studio_id = current_setting('app.studio_id', true))
+  with check (studio_id = current_setting('app.studio_id', true));
DIFF
