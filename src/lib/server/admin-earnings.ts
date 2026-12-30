'use server';

import 'server-only';
import { revalidatePath } from 'next/cache';
import { requireAdminAction } from '@/lib/server/admin-auth';
import {
  payoutInputSchema,
  transactionInputSchema,
} from '@/lib/resources/v2-validation';
import {
  convertToBaseAmount,
  computeNetPayout,
  fromCents,
  toCents,
} from '@/lib/finance/calculations';
import { buildCsvDocument, parseStrictCsv } from '@/lib/csv/safe-csv';
import { AppError } from '@/lib/errors';

export interface EarningsOverviewOptions {
  page?: number;
  pageSize?: number;
  status?: string;
  programId?: string;
  currency?: string;
  payoutPage?: number;
  payoutPageSize?: number;
}

export interface EarningsSummaryRpcResult {
  reportingCurrency: string;
  pendingBase: number;
  confirmedBase: number;
  settledBase: number;
  reversedBase: number;
  outstandingConfirmedBase: number;
  totalPayoutsReceivedBase: number;
  totalFeesBase: number;
  netReceivedBase: number;
  currentMonthBase: number;
  previousMonthBase: number;
  ytdBase: number;
  lifetimeEarnedBase: number;
  transactionCount: number;
  payoutCount: number;
  byCurrency: Array<{ currency: string; originalTotal: number; count: number }>;
}

export interface EarningsOverview {
  reportingCurrency: string;
  pendingBase: number;
  confirmedBase: number;
  settledBase: number;
  reversedBase: number;
  outstandingConfirmedBase: number;
  totalPayoutsReceivedBase: number;
  totalFeesBase: number;
  netReceivedBase: number;
  currentMonthBase: number;
  previousMonthBase: number;
  ytdBase: number;
  lifetimeEarnedBase: number;
  byCurrency: Array<{ currency: string; originalTotal: number; count: number }>;
  page: number;
  pageSize: number;
  totalTransactions: number;
  totalTransactionPages: number;
  payoutPage: number;
  payoutPageSize: number;
  totalPayouts: number;
  totalPayoutPages: number;
  programs: Array<{ id: string; name: string }>;
  transactions: Array<{
    id: string;
    affiliateProgramId: string;
    programName: string;
    resourceTitle: string | null;
    externalTransactionId: string | null;
    transactionDate: string;
    transactionType: string;
    commissionAmount: number;
    currency: string;
    exchangeRate: number;
    baseCurrencyAmount: number;
    baseCurrency: string;
    status: string;
    source: string;
  }>;
  payouts: Array<{
    id: string;
    affiliateProgramId: string;
    programName: string;
    externalPayoutReference: string | null;
    payoutDate: string;
    grossAmount: number;
    fees: number;
    withholdingAmount: number;
    netAmount: number | null;
    currency: string;
    baseCurrencyAmount: number;
    paymentMethod: string;
    status: string;
  }>;
}

export async function getEarningsOverview(
  options: EarningsOverviewOptions = {},
): Promise<EarningsOverview> {
  const { supabase } = await requireAdminAction();

  const page = Math.max(1, Math.floor(options.page ?? 1));
  const pageSize = Math.min(100, Math.max(10, Math.floor(options.pageSize ?? 25)));
  const txFrom = (page - 1) * pageSize;
  const txTo = txFrom + pageSize - 1;

  const payoutPage = Math.max(1, Math.floor(options.payoutPage ?? 1));
  const payoutPageSize = Math.min(100, Math.max(10, Math.floor(options.payoutPageSize ?? 25)));
  const payFrom = (payoutPage - 1) * payoutPageSize;
  const payTo = payFrom + payoutPageSize - 1;

  let txQuery = supabase
    .from('affiliate_transactions')
    .select('*, affiliate_programs(name), resources(title)', { count: 'exact' })
    .order('transaction_date', { ascending: false })
    .order('id', { ascending: false });

  if (options.status && options.status !== 'all') {
    txQuery = txQuery.eq('status', options.status);
  }
  if (options.programId && options.programId !== 'all') {
    txQuery = txQuery.eq('affiliate_program_id', options.programId);
  }
  if (options.currency && options.currency !== 'all') {
    txQuery = txQuery.eq('currency', options.currency.toUpperCase());
  }

  let payQuery = supabase
    .from('affiliate_payouts')
    .select('*, affiliate_programs(name)', { count: 'exact' })
    .order('payout_date', { ascending: false })
    .order('id', { ascending: false });

  if (options.programId && options.programId !== 'all') {
    payQuery = payQuery.eq('affiliate_program_id', options.programId);
  }

  const [
    { data: summaryRaw, error: summaryErr },
    { data: txRows, count: txCount, error: txErr },
    { data: payoutRows, count: payCount, error: payErr },
    { data: programRows },
  ] = await Promise.all([
    supabase.rpc('get_v2_earnings_summary'),
    txQuery.range(txFrom, txTo),
    payQuery.range(payFrom, payTo),
    supabase.from('affiliate_programs').select('id, name').order('name', { ascending: true }),
  ]);

  if (summaryErr) throw new AppError('INTERNAL_ERROR', summaryErr.message, 500);
  if (txErr) throw new AppError('INTERNAL_ERROR', txErr.message, 500);
  if (payErr) throw new AppError('INTERNAL_ERROR', payErr.message, 500);

  const summary = (summaryRaw ?? {}) as Partial<EarningsSummaryRpcResult>;
  const totalTransactions = txCount ?? 0;
  const totalPayouts = payCount ?? 0;

  const transactions = (txRows ?? []).map((tx) => ({
    id: tx.id,
    affiliateProgramId: tx.affiliate_program_id,
    programName: (tx.affiliate_programs as { name?: string } | null)?.name ?? 'Unknown',
    resourceTitle: (tx.resources as { title?: string } | null)?.title ?? null,
    externalTransactionId: tx.external_transaction_id,
    transactionDate: tx.transaction_date,
    transactionType: tx.transaction_type,
    commissionAmount: Number(tx.commission_amount),
    currency: tx.currency,
    exchangeRate: Number(tx.exchange_rate),
    baseCurrencyAmount: Number(tx.base_currency_amount),
    baseCurrency: tx.base_currency,
    status: tx.status,
    source: tx.source,
  }));

  const payouts = (payoutRows ?? []).map((p) => ({
    id: p.id,
    affiliateProgramId: p.affiliate_program_id,
    programName: (p.affiliate_programs as { name?: string } | null)?.name ?? 'Unknown',
    externalPayoutReference: p.external_payout_reference,
    payoutDate: p.payout_date,
    grossAmount: Number(p.gross_amount),
    fees: Number(p.fees),
    withholdingAmount: Number(p.withholding_amount),
    netAmount: p.net_amount !== null ? Number(p.net_amount) : null,
    currency: p.currency,
    baseCurrencyAmount: Number(p.base_currency_amount),
    paymentMethod: p.payment_method,
    status: p.status,
  }));

  return {
    reportingCurrency: summary.reportingCurrency ?? 'INR',
    pendingBase: Number(summary.pendingBase ?? 0),
    confirmedBase: Number(summary.confirmedBase ?? 0),
    settledBase: Number(summary.settledBase ?? 0),
    reversedBase: Number(summary.reversedBase ?? 0),
    outstandingConfirmedBase: Number(summary.outstandingConfirmedBase ?? 0),
    totalPayoutsReceivedBase: Number(summary.totalPayoutsReceivedBase ?? 0),
    totalFeesBase: Number(summary.totalFeesBase ?? 0),
    netReceivedBase: Number(summary.netReceivedBase ?? 0),
    currentMonthBase: Number(summary.currentMonthBase ?? 0),
    previousMonthBase: Number(summary.previousMonthBase ?? 0),
    ytdBase: Number(summary.ytdBase ?? 0),
    lifetimeEarnedBase: Number(summary.lifetimeEarnedBase ?? 0),
    byCurrency: Array.isArray(summary.byCurrency) ? summary.byCurrency : [],
    page,
    pageSize,
    totalTransactions,
    totalTransactionPages: Math.max(1, Math.ceil(totalTransactions / pageSize)),
    payoutPage,
    payoutPageSize,
    totalPayouts,
    totalPayoutPages: Math.max(1, Math.ceil(totalPayouts / payoutPageSize)),
    programs: (programRows ?? []).map((p) => ({ id: p.id, name: p.name })),
    transactions,
    payouts,
  };
}

export async function createTransactionAction(input: Record<string, unknown>) {
  const { supabase, user } = await requireAdminAction();
  const parsed = transactionInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid transaction input.',
      400,
    );
  }

  const d = parsed.data;
  const baseAmount = convertToBaseAmount(d.commissionAmount, d.exchangeRate);

  const { data, error } = await supabase
    .from('affiliate_transactions')
    .insert({
      affiliate_program_id: d.affiliateProgramId,
      resource_id: d.resourceId || null,
      resource_link_id: d.resourceLinkId || null,
      campaign_id: d.campaignId || null,
      external_transaction_id: d.externalTransactionId || null,
      transaction_date: d.transactionDate,
      conversion_date: d.conversionDate || null,
      transaction_type: d.transactionType,
      order_amount: d.orderAmount ?? null,
      commission_amount: d.commissionAmount,
      currency: d.currency,
      exchange_rate: d.exchangeRate,
      exchange_rate_source: d.exchangeRateSource || null,
      exchange_rate_date: d.exchangeRateDate || null,
      base_currency: d.baseCurrency,
      base_currency_amount: baseAmount,
      status: d.status,
      confirmation_date: d.status === 'confirmed' ? new Date().toISOString() : null,
      reversal_date: d.status === 'reversed' ? new Date().toISOString() : null,
      source: d.source,
      notes: d.notes || null,
    })
    .select('id')
    .single();

  if (error) throw new AppError('VALIDATION_ERROR', error.message, 400);

  await supabase.from('admin_audit_logs').insert({
    admin_user_id: user.id,
    action: 'transaction_created',
    entity_type: 'affiliate_transaction',
    entity_id: data.id,
    metadata: {
      affiliate_program_id: d.affiliateProgramId,
      status: d.status,
      base_currency: d.baseCurrency,
      base_currency_amount: baseAmount,
    },
  });

  revalidatePath('/admin/earnings');
  revalidatePath('/admin');
  return data;
}

export async function reverseTransactionAction(transactionId: string, reason = 'Owner reversed transaction') {
  const { supabase, user } = await requireAdminAction();
  const { data: existing, error: fetchErr } = await supabase
    .from('affiliate_transactions')
    .select('id, status, notes')
    .eq('id', transactionId)
    .single();

  if (fetchErr || !existing) {
    throw new AppError('NOT_FOUND', 'Transaction not found.', 404);
  }
  if (existing.status === 'reversed') {
    return { id: existing.id, status: 'reversed' };
  }

  const nextNotes = [existing.notes, `Reversed: ${reason.trim()}`].filter(Boolean).join('\n');
  const { error } = await supabase
    .from('affiliate_transactions')
    .update({
      status: 'reversed',
      reversal_date: new Date().toISOString(),
      notes: nextNotes,
    })
    .eq('id', transactionId);

  if (error) throw new AppError('VALIDATION_ERROR', error.message, 400);

  await supabase.from('admin_audit_logs').insert({
    admin_user_id: user.id,
    action: 'transaction_reversed',
    entity_type: 'affiliate_transaction',
    entity_id: transactionId,
    metadata: { reason: reason.trim(), previous_status: existing.status },
  });

  revalidatePath('/admin/earnings');
  revalidatePath('/admin');
  return { id: transactionId, status: 'reversed' };
}

export async function createPayoutAction(
  input: Record<string, unknown>,
  allocations: Array<{ transactionId: string; allocatedBaseAmount: number }> = [],
) {
  const { supabase, user } = await requireAdminAction();
  const parsed = payoutInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid payout input.',
      400,
    );
  }

  const d = parsed.data;
  const netOriginal = computeNetPayout(d.grossAmount, d.fees, d.withholdingAmount);
  const baseAmount = convertToBaseAmount(netOriginal, d.exchangeRate);

  const allocPayload = allocations.map((a) => ({
    transactionId: a.transactionId,
    allocatedBaseAmount: fromCents(toCents(a.allocatedBaseAmount)),
  }));

  const { data: payoutId, error } = await supabase.rpc('create_payout_atomic', {
    p_affiliate_program_id: d.affiliateProgramId,
    p_external_payout_reference: d.externalPayoutReference || (null as unknown as string),
    p_payout_date: d.payoutDate,
    p_gross_amount: d.grossAmount,
    p_fees: d.fees,
    p_withholding_amount: d.withholdingAmount,
    p_currency: d.currency,
    p_exchange_rate: d.exchangeRate,
    p_exchange_rate_source: d.exchangeRateSource || (null as unknown as string),
    p_exchange_rate_date: d.exchangeRateDate || (null as unknown as string),
    p_base_currency: d.baseCurrency,
    p_base_currency_amount: baseAmount,
    p_payment_method: d.paymentMethod,
    p_status: d.status,
    p_notes: d.notes || (null as unknown as string),
    p_allocations: allocPayload,
  });

  if (error || !payoutId) {
    throw new AppError('VALIDATION_ERROR', error?.message ?? 'Atomic payout creation failed.', 400);
  }

  await supabase.from('admin_audit_logs').insert({
    admin_user_id: user.id,
    action: 'payout_created',
    entity_type: 'affiliate_payout',
    entity_id: payoutId,
    metadata: {
      affiliate_program_id: d.affiliateProgramId,
      base_currency_amount: baseAmount,
      allocation_count: allocPayload.length,
    },
  });

  revalidatePath('/admin/payouts');
  revalidatePath('/admin/earnings');
  revalidatePath('/admin');
  return { id: payoutId };
}

export async function reversePayoutAction(payoutId: string, reason = 'Owner reversed payout') {
  const { supabase, user } = await requireAdminAction();
  const { error } = await supabase.rpc('reverse_affiliate_payout', {
    p_payout_id: payoutId,
    p_reason: reason.trim(),
  });

  if (error) {
    throw new AppError('VALIDATION_ERROR', error.message, 400);
  }

  await supabase.from('admin_audit_logs').insert({
    admin_user_id: user.id,
    action: 'payout_reversed',
    entity_type: 'affiliate_payout',
    entity_id: payoutId,
    metadata: { reason: reason.trim() },
  });

  revalidatePath('/admin/payouts');
  revalidatePath('/admin/earnings');
  revalidatePath('/admin');
  return { id: payoutId, status: 'reversed' };
}

export interface CsvImportResult {
  dryRun: boolean;
  totalRows: number;
  validCount: number;
  insertedCount: number;
  skippedDuplicateCount: number;
  errors: Array<{ row: number; message: string }>;
}

export async function importTransactionsCsvAction(
  csvText: string,
  defaultProgramId: string,
  dryRun = true,
  columnMapping?: Record<string, string>,
): Promise<CsvImportResult> {
  const { supabase, user } = await requireAdminAction();
  const parsed = parseStrictCsv(csvText);

  let validCount = 0;
  let skippedDuplicateCount = 0;
  const errors: Array<{ row: number; message: string }> = [];
  const toInsert: Array<Record<string, unknown>> = [];
  const seenExternalKeys = new Set<string>();

  const readCol = (row: Record<string, string>, canonical: string): string | undefined => {
    const mapped = columnMapping?.[canonical];
    if (mapped && row[mapped] !== undefined) return row[mapped];
    return row[canonical];
  };

  for (let i = 0; i < parsed.rows.length; i++) {
    const row = parsed.rows[i]!;
    const progId = readCol(row, 'affiliate_program_id') || defaultProgramId;
    const extId = readCol(row, 'external_transaction_id') || null;
    const txDateRaw = readCol(row, 'transaction_date');
    const txType = (readCol(row, 'transaction_type') || 'commission') as 'commission';
    const commRaw = readCol(row, 'commission_amount');
    const currencyRaw = readCol(row, 'currency') || 'USD';
    const fxRaw = readCol(row, 'exchange_rate');
    const baseCurRaw = readCol(row, 'base_currency') || 'INR';
    const statusRaw = (readCol(row, 'status') || 'pending') as 'pending';
    const notesRaw = readCol(row, 'notes') || null;

    const payload = {
      affiliateProgramId: progId,
      externalTransactionId: extId,
      transactionDate: txDateRaw ? new Date(txDateRaw).toISOString() : new Date().toISOString(),
      transactionType: txType,
      commissionAmount: Number(commRaw),
      currency: currencyRaw.toUpperCase(),
      exchangeRate: fxRaw ? Number(fxRaw) : 1,
      baseCurrency: baseCurRaw.toUpperCase(),
      status: statusRaw,
      source: 'csv_import' as const,
      notes: notesRaw,
    };

    const check = transactionInputSchema.safeParse(payload);
    if (!check.success) {
      errors.push({ row: i + 2, message: check.error.issues[0]?.message ?? 'Invalid row' });
      continue;
    }

    const d = check.data;
    if (d.externalTransactionId) {
      const dedupeKey = `${d.affiliateProgramId}::${d.externalTransactionId}`;
      if (seenExternalKeys.has(dedupeKey)) {
        skippedDuplicateCount++;
        continue;
      }
      seenExternalKeys.add(dedupeKey);
    }

    validCount++;
    toInsert.push({
      affiliate_program_id: d.affiliateProgramId,
      external_transaction_id: d.externalTransactionId || null,
      transaction_date: d.transactionDate,
      transaction_type: d.transactionType,
      commission_amount: d.commissionAmount,
      currency: d.currency,
      exchange_rate: d.exchangeRate,
      base_currency: d.baseCurrency,
      base_currency_amount: convertToBaseAmount(d.commissionAmount, d.exchangeRate),
      status: d.status,
      source: 'csv_import',
      notes: d.notes || null,
    });
  }

  let insertedCount = 0;

  if (!dryRun && toInsert.length > 0 && errors.length === 0) {
    const { data: rpcRes, error: rpcErr } = await supabase.rpc('import_affiliate_transactions_atomic', {
      p_rows: toInsert as never,
    });
    if (rpcErr) {
      throw new AppError('VALIDATION_ERROR', `Atomic CSV import rolled back: ${rpcErr.message}`, 400);
    }
    const resultObj = (rpcRes ?? {}) as { insertedCount?: number; skippedDuplicateCount?: number };
    insertedCount = Number(resultObj.insertedCount ?? 0);
    skippedDuplicateCount += Number(resultObj.skippedDuplicateCount ?? 0);

    await supabase.from('admin_audit_logs').insert({
      admin_user_id: user.id,
      action: 'transactions_csv_imported',
      entity_type: 'affiliate_transaction',
      metadata: {
        total_rows: parsed.rows.length,
        inserted_count: insertedCount,
        skipped_duplicate_count: skippedDuplicateCount,
      },
    });

    revalidatePath('/admin/earnings');
    revalidatePath('/admin');
  }

  return {
    dryRun,
    totalRows: parsed.rows.length,
    validCount,
    insertedCount,
    skippedDuplicateCount,
    errors,
  };
}

export async function exportEarningsCsvAction(filters?: {
  status?: string;
  programId?: string;
  currency?: string;
}): Promise<string> {
  const { supabase } = await requireAdminAction();
  const batchSize = 1000;
  let offset = 0;
  const allRows: Array<{
    id: string;
    transaction_date: string;
    external_transaction_id: string | null;
    transaction_type: string;
    commission_amount: number;
    currency: string;
    exchange_rate: number;
    base_currency_amount: number;
    base_currency: string;
    status: string;
    source: string;
    affiliate_programs: { name?: string } | null;
    resources: { title?: string } | null;
  }> = [];

  while (true) {
    let query = supabase
      .from('affiliate_transactions')
      .select(
        'id, transaction_date, external_transaction_id, transaction_type, commission_amount, currency, exchange_rate, base_currency_amount, base_currency, status, source, affiliate_programs(name), resources(title)',
      )
      .order('transaction_date', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + batchSize - 1);

    if (filters?.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }
    if (filters?.programId && filters.programId !== 'all') {
      query = query.eq('affiliate_program_id', filters.programId);
    }
    if (filters?.currency && filters.currency !== 'all') {
      query = query.eq('currency', filters.currency.toUpperCase());
    }

    const { data, error } = await query;
    if (error) throw new AppError('INTERNAL_ERROR', error.message, 500);
    if (!data || data.length === 0) break;

    allRows.push(...(data as unknown as typeof allRows));
    if (data.length < batchSize) break;
    offset += batchSize;
  }

  return buildCsvDocument(
    [
      'ID',
      'Date (UTC)',
      'Programme',
      'Resource',
      'External Ref',
      'Type',
      'Commission',
      'Currency',
      'FX Rate',
      'Base Amount',
      'Base Currency',
      'Status',
      'Source',
    ],
    allRows.map((t) => [
      t.id,
      t.transaction_date,
      t.affiliate_programs?.name ?? 'Unknown',
      t.resources?.title ?? '',
      t.external_transaction_id ?? '',
      t.transaction_type,
      Number(t.commission_amount),
      t.currency,
      Number(t.exchange_rate),
      Number(t.base_currency_amount),
      t.base_currency,
      t.status,
      t.source,
    ]),
  );
}
