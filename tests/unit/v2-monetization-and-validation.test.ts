import { describe, expect, it } from 'vitest';
import {
  computeConversionRatePercent,
  computeCtrPercent,
  computeEpc,
  computeMomGrowthPercent,
  computeNetPayout,
  computeOutstandingBalance,
  computeRevenuePerThousandViews,
  convertToBaseAmount,
} from '@/lib/finance/calculations';
import { buildCsvDocument, escapeCsvCell, parseStrictCsv } from '@/lib/csv/safe-csv';
import { INITIAL_15_RESOURCE_CANDIDATES } from '@/lib/resources/initial-catalog';
import {
  campaignInputSchema,
  collectionInputSchema,
  isOfferCurrentlyActive,
  offerInputSchema,
  payoutInputSchema,
  transactionInputSchema,
} from '@/lib/resources/v2-validation';
import { validateSafePublicHttpsUrl } from '@/lib/security/safe-url';

describe('V2 Financial Calculations, Validation, CSV, SSRF & Catalog', () => {
  it('computes exact monetary conversions, net payouts, and outstanding balances', () => {
    expect(convertToBaseAmount(25.5, 84.5)).toBe(2154.75);
    expect(computeNetPayout(1000, 25.5, 100)).toBe(874.5);
    expect(computeOutstandingBalance(5000, 3200.25)).toBe(1799.75);
    expect(computeOutstandingBalance(1000, 1500)).toBe(0);
  });

  it('handles zero denominators safely without Infinity or NaN', () => {
    expect(computeCtrPercent(10, 0)).toBeNull();
    expect(computeConversionRatePercent(2, 0)).toBeNull();
    expect(computeEpc(500, 0)).toBeNull();
    expect(computeRevenuePerThousandViews(500, 0)).toBeNull();
    expect(computeMomGrowthPercent(100, 0)).toBeNull();

    expect(computeCtrPercent(25, 200)).toBe(12.5);
    expect(computeConversionRatePercent(4, 50)).toBe(8);
    expect(computeEpc(1000, 50)).toBe(20);
    expect(computeRevenuePerThousandViews(1000, 500)).toBe(2000);
    expect(computeMomGrowthPercent(150, 100)).toBe(50);
  });

  it('validates offer active state using both status and UTC timestamps', () => {
    const now = Date.parse('2026-12-30T12:00:00Z');
    expect(
      isOfferCurrentlyActive(
        { status: 'active', startsAt: '2026-12-01T00:00:00Z', expiresAt: '2027-01-15T00:00:00Z' },
        now,
      ),
    ).toBe(true);
    expect(
      isOfferCurrentlyActive(
        { status: 'active', startsAt: '2026-12-01T00:00:00Z', expiresAt: '2026-12-30T11:59:59Z' },
        now,
      ),
    ).toBe(false);
    expect(
      isOfferCurrentlyActive(
        { status: 'scheduled', startsAt: '2026-12-30T12:00:00Z', expiresAt: null },
        now,
      ),
    ).toBe(true);
    expect(isOfferCurrentlyActive({ status: 'paused' }, now)).toBe(false);
  });

  it('enforces Zod schemas for collections, offers, transactions, payouts, and campaigns', () => {
    expect(
      collectionInputSchema.safeParse({ title: 'Stack', slug: 'my-stack', status: 'published' }).success,
    ).toBe(false); // missing publishedAt

    expect(
      offerInputSchema.safeParse({
        resourceId: '11111111-1111-4111-8111-111111111111',
        title: 'Bad Coupon',
        slug: 'bad-coupon',
        discountType: 'percentage',
        discountValue: 150,
        couponCode: 'HAS SPACE',
        destinationUrl: 'https://example.com',
      }).success,
    ).toBe(false);

    expect(
      payoutInputSchema.safeParse({
        affiliateProgramId: '11111111-1111-4111-8111-111111111111',
        payoutDate: '2026-12-30T00:00:00Z',
        grossAmount: 100,
        fees: 80,
        withholdingAmount: 30,
        currency: 'INR',
      }).success,
    ).toBe(false); // fees + withholding > gross

    expect(
      transactionInputSchema.safeParse({
        affiliateProgramId: '11111111-1111-4111-8111-111111111111',
        transactionDate: '2026-12-30T00:00:00Z',
        commissionAmount: 25,
        currency: 'USD',
        exchangeRate: 84.5,
      }).success,
    ).toBe(true);

    expect(
      campaignInputSchema.safeParse({
        name: 'LinkedIn Stack',
        slug: 'linkedin-stack',
        utmSource: 'linkedin',
        utmMedium: 'social',
        utmCampaign: 'dev-stack',
        destinationPath: '/resources/supabase',
      }).success,
    ).toBe(true);
  });

  it('neutralizes CSV formula injection and parses strict CSV safely', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(escapeCsvCell('+1+2')).toBe("'+1+2");
    const doc = buildCsvDocument(['a', 'b'], [['=1+1', 'normal']]);
    expect(doc).toContain("'=1+1,normal");

    const parsed = parseStrictCsv('col1,col2\n"hello, world",123');
    expect(parsed.headers).toEqual(['col1', 'col2']);
    expect(parsed.rows).toEqual([{ col1: 'hello, world', col2: '123' }]);
  });

  it('blocks unsafe SSRF URLs', async () => {
    await expect(validateSafePublicHttpsUrl('http://example.com')).rejects.toThrow();
    await expect(validateSafePublicHttpsUrl('https://localhost/test')).rejects.toThrow();
    await expect(validateSafePublicHttpsUrl('https://127.0.0.1/test')).rejects.toThrow();
    await expect(validateSafePublicHttpsUrl('https://example.com:8443/test')).rejects.toThrow();
  });

  it('provides 15 valid, unique starter resource candidates', () => {
    expect(INITIAL_15_RESOURCE_CANDIDATES).toHaveLength(15);
    const slugs = new Set(INITIAL_15_RESOURCE_CANDIDATES.map((r) => r.slug));
    expect(slugs.size).toBe(15);
    for (const item of INITIAL_15_RESOURCE_CANDIDATES) {
      expect(item.officialUrl.startsWith('https://')).toBe(true);
      expect(item.documentationUrl.startsWith('https://')).toBe(true);
    }
  });
});
