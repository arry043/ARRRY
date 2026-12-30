/**
 * Exact-integer-cent financial & performance calculations for ARRRY Resources V2.
 * Never produces Infinity or NaN; zero denominators safely return null.
 */

export function toCents(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return Number((cents / 100).toFixed(2));
}

export function convertToBaseAmount(amount: number, exchangeRate: number): number {
  if (!Number.isFinite(amount) || !Number.isFinite(exchangeRate) || exchangeRate <= 0) {
    throw new Error('Invalid amount or exchange rate');
  }
  const scaled = Math.round(amount * exchangeRate * 100);
  return Number((scaled / 100).toFixed(2));
}

export function computeNetPayout(
  grossAmount: number,
  fees: number,
  withholdingAmount: number,
): number {
  const netCents = toCents(grossAmount) - toCents(fees) - toCents(withholdingAmount);
  return fromCents(netCents);
}

export function computeOutstandingBalance(
  confirmedNetCommissionBase: number,
  appliedSettlementsBase: number,
): number {
  const diffCents = Math.max(
    0,
    toCents(confirmedNetCommissionBase) - toCents(appliedSettlementsBase),
  );
  return fromCents(diffCents);
}

export function computeCtrPercent(
  qualifiedOutboundClicks: number,
  eligibleViews: number,
): number | null {
  if (eligibleViews <= 0 || qualifiedOutboundClicks < 0) return null;
  return Number(((qualifiedOutboundClicks / eligibleViews) * 100).toFixed(2));
}

export function computeConversionRatePercent(
  confirmedConversions: number,
  qualifiedAffiliateClicks: number,
): number | null {
  if (qualifiedAffiliateClicks <= 0 || confirmedConversions < 0) return null;
  return Number(((confirmedConversions / qualifiedAffiliateClicks) * 100).toFixed(2));
}

export function computeEpc(
  confirmedNetCommissions: number,
  qualifiedAffiliateClicks: number,
): number | null {
  if (qualifiedAffiliateClicks <= 0) return null;
  return Number((confirmedNetCommissions / qualifiedAffiliateClicks).toFixed(2));
}

export function computeRevenuePerThousandViews(
  confirmedNetCommissions: number,
  eligibleViews: number,
): number | null {
  if (eligibleViews <= 0) return null;
  return Number(((confirmedNetCommissions / eligibleViews) * 1000).toFixed(2));
}

export function computeMomGrowthPercent(
  currentPeriod: number,
  previousPeriod: number,
): number | null {
  if (previousPeriod <= 0) return null;
  return Number((((currentPeriod - previousPeriod) / previousPeriod) * 100).toFixed(2));
}

export function formatCurrencyAmount(
  amount: number | null,
  currency = 'INR',
): string {
  if (amount === null || !Number.isFinite(amount)) return '—';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
