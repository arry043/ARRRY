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
  computeOutstandingBalance,
  fromCents,
  toCents,
} from '@/lib/finance/calculations';
import { buildCsvDocument, parseStrictCsv } from '@/lib/csv/safe-csv';
import { AppError } from '@/lib/errors';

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

export async function getEarningsOverview(): Promise<EarningsOverview> {
  const { supabase } = await requireAdminAction();
  const [{ data: settings }, { data: txRows, error: txErr }, { data: payoutRows, error: payErr }] =
    await Promise.all([
      supabase.from('resource_settings').select('default_reporting_currency').eq('id', 1).maybeSingle(),
      supabase
        .from('affiliate_transactions')
        .select('*, affiliate_programs(name), resources(title)')
        .order('transaction_date', { ascending: false })
        .limit(500),
      supabase
        .from('affiliate_payouts')
        .select('*, affiliate_programs(name)')
        .order('payout_date', { ascending: false })
        .limit(200),
    ]);

  if (txErr) throw new AppError('INTERNAL_ERROR', txErr.message, 500);
  if (payErr) throw new AppError('INTERNAL_ERROR', payErr.message, 500);

  const reportingCurrency = settings?.default_reporting_currency ?? 'INR';
  const now = new Date();
  const curMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const prevMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const yearStart = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));

  let pendingCents = 0;
  let confirmedCents = 0;
  let settledCents = 0;
  let reversedCents = 0;
  let curMonthCents = 0;
  let prevMonthCents = 0;
  let ytdCents = 0;
  let lifetimeCents = 0;

  const currencyMap = new Map<string, { cents: number; count: number }>();

  const transactions = (txRows ?? []).map((tx) => {
    const cents = toCents(Number(tx.base_currency_amount));
    if (tx.status === 'pending') pendingCents += cents;
    if (tx.status === 'confirmed' || tx.status === 'partially_settled') confirmedCents += cents;
    if (tx.status === 'settled') settledCents += cents;
    if (tx.status === 'reversed') reversedCents += Math.abs(cents);

    if (tx.status === 'confirmed' || tx.status === 'partially_settled' || tx.status === 'settled') {
      lifetimeCents += cents;
      const d = new Date(tx.transaction_date);
      if (d >= yearStart) ytdCents += cents;
      if (d >= curMonthStart) curMonthCents += cents;
      else if (d >= prevMonthStart && d < curMonthStart) prevMonthCents += cents;
    }

    const curEntry = currencyMap.get(tx.currency) ?? { cents: 0, count: 0 };
    curEntry.cents += toCents(Number(tx.commission_amount));
    curEntry.count += 1;
    currencyMap.set(tx.currency, curEntry);

    return {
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
    };
  });

  let payoutsReceivedCents = 0;
  let feesCents = 0;
  let netReceivedCents = 0;

  const payouts = (payoutRows ?? []).map((p) => {
    if (p.status === 'received') {
      payoutsReceivedCents += toCents(Number(p.base_currency_amount));
      feesCents += toCents(convertToBaseAmount(Number(p.fees) + Number(p.withholding_amount), Number(p.exchange_rate)));
      const net = p.net_amount ?? computeNetPayout(Number(p.gross_amount), Number(p.fees), Number(p.withholding_amount));
      netReceivedCents += toCents(convertToBaseAmount(Number(net), Number(p.exchange_rate)));
    }
    return {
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
    };
  });

  const outstandingConfirmedBase = computeOutstandingBalance(
    fromCents(confirmedCents + settledCents),
    fromCents(payoutsReceivedCents),
  );

  return {
    reportingCurrency,
    pendingBase: fromCents(pendingCents),
    confirmedBase: fromCents(confirmedCents + settledCents),
    settledBase: fromCents(settledCents),
    reversedBase: fromCents(reversedCents),
    outstandingConfirmedBase,
    totalPayoutsReceivedBase: fromCents(payoutsReceivedCents),
    totalFeesBase: fromCents(feesCents),
    netReceivedBase: fromCents(netReceivedCents),
    currentMonthBase: fromCents(curMonthCents),
    previousMonthBase: fromCents(prevMonthCents),
    ytdBase: fromCents(ytdCents),
    lifetimeEarnedBase: fromCents(lifetimeCents),
    byCurrency: Array.from(currencyMap.entries()).map(([currency, v]) => ({
      currency,
      originalTotal: fromCents(v.cents),
      count: v.count,
    })),
    transactions,
    payouts,
  };
}

export async function createTransactionAction(input: Record<string, unknown>) {
  const { supabase } = await requireAdminAction();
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
  revalidatePath('/admin/earnings');
  revalidatePath('/admin');
  return data;
}

export async function createPayoutAction(
  input: Record<string, unknown>,
  allocations: Array<{ transactionId: string; allocatedBaseAmount: number }> = [],
) {
  const { supabase } = await requireAdminAction();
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

  const { data: payout, error } = await supabase
    .from('affiliate_payouts')
    .insert({
      affiliate_program_id: d.affiliateProgramId,
      external_payout_reference: d.externalPayoutReference || null,
      payout_date: d.payoutDate,
      gross_amount: d.grossAmount,
      fees: d.fees,
      withholding_amount: d.withholdingAmount,
      currency: d.currency,
      exchange_rate: d.exchangeRate,
      exchange_rate_source: d.exchangeRateSource || null,
      exchange_rate_date: d.exchangeRateDate || null,
      base_currency: d.baseCurrency,
      base_currency_amount: baseAmount,
      payment_method: d.paymentMethod,
      status: d.status,
      notes: d.notes || null,
    })
    .select('id')
    .single();

  if (error || !payout) throw new AppError('VALIDATION_ERROR', error?.message ?? 'Payout insert failed', 400);

  if (allocations.length > 0) {
    const items = allocations.map((a) => ({
      payout_id: payout.id,
      transaction_id: a.transactionId,
      allocated_base_amount: a.allocatedBaseAmount,
    }));
    const { error: allocErr } = await supabase.from('affiliate_payout_items').insert(items);
    if (allocErr) {
      throw new AppError('VALIDATION_ERROR', `Payout saved, but allocation failed: ${allocErr.message}`, 400);
    }
  }

  revalidatePath('/admin/payouts');
  revalidatePath('/admin/earnings');
  revalidatePath('/admin');
  return payout;
}

export async function importTransactionsCsvAction(
  csvText: string,
  defaultProgramId: string,
  dryRun = true,
) {
  const { supabase } = await requireAdminAction();
  const parsed = parseStrictCsv(csvText);

  let validCount = 0;
  let skippedDuplicateCount = 0;
  const errors: Array<{ row: number; message: string }> = [];
  const toInsert: Array<Record<string, unknown>> = [];

  for (let i = 0; i < parsed.rows.length; i++) {
    const row = parsed.rows[i]!;
    const payload = {
      affiliateProgramId: row.affiliate_program_id || defaultProgramId,
      externalTransactionId: row.external_transaction_id || null,
      transactionDate: row.transaction_date
        ? new Date(row.transaction_date).toISOString()
        : new Date().toISOString(),
      transactionType: (row.transaction_type || 'commission') as 'commission',
      commissionAmount: Number(row.commission_amount),
      currency: (row.currency || 'USD').toUpperCase(),
      exchangeRate: row.exchange_rate ? Number(row.exchange_rate) : 1,
      baseCurrency: (row.base_currency || 'INR').toUpperCase(),
      status: (row.status || 'pending') as 'pending',
      source: 'csv_import' as const,
      notes: row.notes || null,
    };

    const check = transactionInputSchema.safeParse(payload);
    if (!check.success) {
      errors.push({ row: i + 2, message: check.error.issues[0]?.message ?? 'Invalid row' });
      continue;
    }

    const d = check.data;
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

  if (!dryRun && toInsert.length > 0 && errors.length === 0) {
    for (const item of toInsert) {
      const { error } = await supabase.from('affiliate_transactions').insert(item as never);
      if (error) {
        if (error.code === '23505') {
          skippedDuplicateCount++;
        } else {
          errors.push({ row: 0, message: error.message });
        }
      }
    }
    revalidatePath('/admin/earnings');
  }

  return {
    dryRun,
    totalRows: parsed.rows.length,
    validCount,
    skippedDuplicateCount,
    errors,
  };
}

export async function exportEarningsCsvAction(): Promise<string> {
  const overview = await getEarningsOverview();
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
    overview.transactions.map((t) => [
      t.id,
      t.transactionDate,
      t.programName,
      t.resourceTitle ?? '',
      t.externalTransactionId ?? '',
      t.transactionType,
      t.commissionAmount,
      t.currency,
      t.exchangeRate,
      t.baseCurrencyAmount,
      t.baseCurrency,
      t.status,
      t.source,
    ]),
  );
}
