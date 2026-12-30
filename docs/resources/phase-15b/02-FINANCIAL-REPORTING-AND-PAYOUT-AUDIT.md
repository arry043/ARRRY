# Phase-15B — Financial Reporting & Atomic Payout Audit

## 1. Fixed Query Limit Removal

Previously, `getEarningsOverview()` in `src/lib/server/admin-earnings.ts` loaded `.limit(500)` transactions and `.limit(200)` payouts into Node.js memory to compute totals, which distorted lifetime metrics once datasets exceeded 500 transactions or 200 payouts.

**Resolution (Migration 14 + Migration 15):**
- Added `public.get_v2_earnings_summary()` (`SECURITY DEFINER`, guarded by `private.is_active_owner() AND private.has_owner_email_otp_assurance()`).
- Computes `pendingBase`, `confirmedBase`, `settledBase`, `reversedBase`, `outstandingConfirmedBase`, `totalPayoutsReceivedBase`, `totalFeesBase`, `netReceivedBase`, `currentMonthBase`, `previousMonthBase`, `ytdBase`, `lifetimeEarnedBase`, `transactionCount`, `payoutCount`, and `byCurrency` directly in PostgreSQL across **all** rows.
- `getEarningsOverview()` now uses server-side `.range(from, to)` with `{ count: 'exact' }` for both transactions and payouts (`25` rows per page) and supports URL filters (`status`, `programId`, `currency`).
- `exportEarningsCsvAction(filters)` streams all matching rows in `1,000`-row batches with no `500`-row cap.

## 2. Atomic Payout Reconciliation & Reversal

- `createPayoutAction()` calls `public.create_payout_atomic(...)` in a single PostgreSQL transaction:
  - Inserts `affiliate_payouts`.
  - Iterates `p_allocations`, locks each target `affiliate_transactions` row, inserts `affiliate_payout_items`, and updates `affiliate_transactions.status` (`settled` or `partially_settled`).
  - Any missing transaction ID or constraint failure rolls back the entire payout automatically.
- `reversePayoutAction()` calls `public.reverse_affiliate_payout(p_payout_id, p_reason)`:
  - Marks the payout `reversed` (appending reason to `notes`).
  - Deletes its `affiliate_payout_items` allocations and restores affected transactions to `confirmed` (or `partially_settled` if other active payout allocations remain).

## 3. Multi-Currency Integrity

- Original transaction `currency` and `commission_amount` are preserved alongside `exchange_rate` and `base_currency_amount`.
- `get_v2_earnings_summary()` groups `byCurrency` separately so USD, EUR, GBP, and INR totals are never conflated without explicit exchange rates.
