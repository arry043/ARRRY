import { describe, expect, it } from 'vitest';
import {
  computeNetPayout,
  computeOutstandingBalance,
  convertToBaseAmount,
  formatCurrencyAmount,
  fromCents,
  toCents,
} from '@/lib/finance/calculations';
import { buildCsvDocument, escapeCsvCell, parseStrictCsv } from '@/lib/csv/safe-csv';
import {
  campaignInputSchema,
  collectionInputSchema,
  offerInputSchema,
  payoutInputSchema,
  transactionInputSchema,
} from '@/lib/resources/v2-validation';
import { validateSafePublicHttpsUrl } from '@/lib/security/safe-url';

describe('V2 Finance Calculations', () => {
  it('converts multi-currency amounts to base currency with cent precision', () => {
    expect(convertToBaseAmount(65, 84.5)).toBe(5492.5);
    expect(convertToBaseAmount(19.99, 84.1234)).toBe(1681.63);
    expect(toCents(123.45)).toBe(12345);
    expect(fromCents(12345)).toBe(123.45);
  });

  it('computes net payout and clamps negative balances to zero', () => {
    expect(computeNetPayout(100, 3.5, 10)).toBe(86.5);
    expect(computeNetPayout(10, 8, 5)).toBe(-3);
    expect(computeOutstandingBalance(5000, 3200)).toBe(1800);
    expect(computeOutstandingBalance(1000, 1200)).toBe(0);
  });

  it('formats INR and USD amounts consistently', () => {
    expect(formatCurrencyAmount(5492.5, 'INR')).toContain('5,492.50');
    expect(formatCurrencyAmount(65, 'USD')).toContain('65.00');
  });
});

describe('V2 CSV Formula Injection & Strict Parsing', () => {
  it('neutralizes spreadsheet formula prefixes on export', () => {
    expect(escapeCsvCell('=cmd|"/C calc"!A0')).toBe('"\'=cmd|""/C calc""!A0"');
    expect(escapeCsvCell('+1+1')).toBe("'+1+1");
    expect(escapeCsvCell('-2+3')).toBe("'-2+3");
    expect(escapeCsvCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    expect(escapeCsvCell('\tmalicious')).toBe("'\tmalicious");
  });

  it('builds and parses strict CSV documents with quoted commas', () => {
    const csv = buildCsvDocument(
      ['external_transaction_id', 'notes', 'commission_amount'],
      [['TX-1', 'Verified, multi-line "quote"', 42.5]],
    );
    const parsed = parseStrictCsv(csv);
    expect(parsed.headers).toEqual(['external_transaction_id', 'notes', 'commission_amount']);
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0]?.notes).toBe('Verified, multi-line "quote"');
    expect(parsed.rows[0]?.commission_amount).toBe('42.5');
  });

  it('rejects unclosed quotes and empty CSV input', () => {
    expect(() => parseStrictCsv('')).toThrow();
    expect(() => parseStrictCsv('col1,col2\n"unclosed,1')).toThrow();
  });
});

describe('V2 Zod Validation Schemas', () => {
  it('validates collections, offers, campaigns, transactions, and payouts', () => {
    const uuid = '11111111-1111-4111-8111-111111111111';
    expect(
      collectionInputSchema.safeParse({
        title: 'Everyday Dev Stack',
        slug: 'everyday-dev-stack',
        description: 'Tools I use daily for shipping production apps.',
        status: 'published',
        publishedAt: '2026-12-30T00:00:00.000Z',
        isFeatured: true,
        sortOrder: 10,
      }).success,
    ).toBe(true);

    expect(
      offerInputSchema.safeParse({
        resourceId: uuid,
        title: '20% Off First Year',
        slug: '20-off-first-year',
        description: 'Verified developer discount.',
        offerType: 'percentage_discount',
        discountType: 'percentage',
        discountValue: 20,
        destinationUrl: 'https://example.com/offer',
        status: 'active',
        isFeatured: false,
      }).success,
    ).toBe(true);

    expect(
      campaignInputSchema.safeParse({
        name: 'LinkedIn Stack',
        slug: 'linkedin-stack',
        utmSource: 'linkedin',
        utmMedium: 'social',
        utmCampaign: 'dev_stack_q1',
        destinationPath: '/resources',
        status: 'active',
      }).success,
    ).toBe(true);

    expect(
      transactionInputSchema.safeParse({
        affiliateProgramId: uuid,
        transactionDate: '2026-12-30T00:00:00.000Z',
        transactionType: 'commission',
        commissionAmount: 65,
        currency: 'USD',
        exchangeRate: 84.5,
        baseCurrency: 'INR',
        status: 'confirmed',
        source: 'manual',
      }).success,
    ).toBe(true);

    expect(
      payoutInputSchema.safeParse({
        affiliateProgramId: uuid,
        payoutDate: '2026-12-30T00:00:00.000Z',
        grossAmount: 65,
        fees: 0,
        withholdingAmount: 0,
        currency: 'USD',
        exchangeRate: 84.5,
        baseCurrency: 'INR',
        paymentMethod: 'bank_transfer',
        status: 'received',
      }).success,
    ).toBe(true);
  });
});

describe('V2 SSRF Safe URL Guard', () => {
  it('blocks non-HTTPS and private/metadata hosts', async () => {
    await expect(validateSafePublicHttpsUrl('http://example.com')).rejects.toThrow();
    await expect(validateSafePublicHttpsUrl('https://localhost:3000')).rejects.toThrow();
    await expect(validateSafePublicHttpsUrl('https://127.0.0.1/test')).rejects.toThrow();
    await expect(validateSafePublicHttpsUrl('https://169.254.169.254/latest')).rejects.toThrow();
    await expect(validateSafePublicHttpsUrl('https://10.0.0.5/internal')).rejects.toThrow();
    await expect(validateSafePublicHttpsUrl('https://192.168.1.1/admin')).rejects.toThrow();
  });
});
