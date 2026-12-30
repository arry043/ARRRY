# Phase-15B — CSV Import & Reconciliation Audit

## 1. Transactional All-or-Nothing CSV Import

Previously, `importTransactionsCsvAction` looped over rows and inserted them one by one, risking partial commits if a middle row failed.

**Resolution:**
- Added `public.import_affiliate_transactions_atomic(p_rows jsonb)` in Migration 14 (updated to `SECURITY DEFINER` in Migration 15).
- Runs inside a single PostgreSQL transaction:
  - Checks `private.is_active_owner() AND private.has_owner_email_otp_assurance()`.
  - Detects duplicate `(affiliate_program_id, external_transaction_id)` pairs and skips them idempotently (`ON CONFLICT DO NOTHING` / pre-check).
  - If any row violates constraints (e.g., invalid status, negative/invalid numeric, missing FK), the entire batch rolls back with zero partial writes.
- `importTransactionsCsvAction()` also performs:
  - Pre-import Zod validation (`transactionInputSchema`) with per-row line numbers.
  - Dry-run preview (`dryRun = true`) reporting `totalRows`, `validCount`, `skippedDuplicateCount`, and `errors`.
  - Optional `columnMapping` support for custom affiliate network CSV headers.
  - Audit logging to `admin_audit_logs` (`entity_type: 'affiliate_transaction'`, `action: 'transactions_csv_imported'`).

## 2. Formula Injection Protection

- `escapeCsvCell()` in `src/lib/csv/safe-csv.ts` prefixes leading `=`, `+`, `-`, `@`, `\t`, and `\r` characters with a single quote (`'`) on export, preventing spreadsheet formula execution.
- `parseStrictCsv()` enforces a 2 MB byte limit, 2,000-row cap, and strict RFC-4180 quote balancing.

## 3. Verification Evidence

- `supabase/tests/v2-benchmark-and-atomic-test.mjs`: verified `import_affiliate_transactions_atomic` rolled back `0` rows when an invalid status appeared in the middle of a batch.
- `tests/unit/v2-finance-and-security.test.ts`: verified formula escaping and strict CSV parsing.
