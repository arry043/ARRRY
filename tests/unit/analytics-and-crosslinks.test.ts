import { describe, expect, it } from 'vitest';
import {
  analyticsClickPayloadSchema,
  analyticsViewPayloadSchema,
  buildCampaignUrl,
  calculateCtr,
  CAMPAIGN_PRESETS,
  escapeCsvCell,
  extractReferrerHost,
  isAutomatedUserAgent,
  isPrefetchRequest,
} from '@/lib/analytics/resources-analytics';
import { disclosureContent } from '@/content/disclosure';
import { getAvailableRelatedContentOptions } from '@/lib/content/related-content-options';

describe('resources analytics helpers (Phase 10)', () => {
  it('validates clean view & click payloads and rejects email-like UTM identifiers', () => {
    const validId = '11111111-1111-4111-8111-111111111111';
    const linkId = '22222222-2222-4222-8222-222222222222';

    const okView = analyticsViewPayloadSchema.safeParse({
      resourceId: validId,
      pageType: 'detail',
      utmSource: 'linkedin',
      utmMedium: 'social',
      utmCampaign: 'launch-post',
    });
    expect(okView.success).toBe(true);

    const badEmailUtm = analyticsClickPayloadSchema.safeParse({
      resourceId: validId,
      linkId,
      placement: 'resource_hero',
      utmSource: 'owner@arrry.in',
    });
    expect(badEmailUtm.success).toBe(false);
  });

  it('detects automated user agents and prefetch headers', () => {
    expect(isAutomatedUserAgent(null)).toBe(true);
    expect(isAutomatedUserAgent('Googlebot/2.1')).toBe(true);
    expect(isAutomatedUserAgent('HeadlessChrome/120.0')).toBe(true);
    expect(isAutomatedUserAgent('curl/8.4.0')).toBe(true);
    expect(
      isAutomatedUserAgent(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/128.0.0.0 Safari/537.36',
      ),
    ).toBe(false);

    const prefetchHeaders = new Headers({ 'sec-purpose': 'prefetch' });
    expect(isPrefetchRequest(prefetchHeaders)).toBe(true);
    const nextPrefetchHeaders = new Headers({ 'next-router-prefetch': '1' });
    expect(isPrefetchRequest(nextPrefetchHeaders)).toBe(true);
    expect(isPrefetchRequest(new Headers())).toBe(false);
  });

  it('extracts safe http/https referrer hostnames only', () => {
    expect(extractReferrerHost('https://www.linkedin.com/feed/update/123')).toBe(
      'www.linkedin.com',
    );
    expect(extractReferrerHost('javascript:alert(1)')).toBeNull();
    expect(extractReferrerHost('not-a-url')).toBeNull();
  });

  it('computes CTR accurately and guards zero/negative views', () => {
    expect(calculateCtr(5, 0)).toBeNull();
    expect(calculateCtr(-1, 10)).toBeNull();
    expect(calculateCtr(0, 20)).toBe(0);
    expect(calculateCtr(3, 40)).toBe(7.5);
  });

  it('neutralizes CSV spreadsheet formula injection characters', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(escapeCsvCell('+1+1')).toBe("'+1+1");
    expect(escapeCsvCell('-SUM(A1:A2)')).toBe("'-SUM(A1:A2)");
    expect(escapeCsvCell('@SUM(1,1)')).toBe('"\'@SUM(1,1)"');
    expect(escapeCsvCell('Normal, Text')).toBe('"Normal, Text"');
    expect(escapeCsvCell(42)).toBe('42');
  });

  it('builds campaign URLs with LinkedIn preset and UTM query params', () => {
    const preset = CAMPAIGN_PRESETS.linkedin_post;
    const url = buildCampaignUrl({
      baseUrl: 'https://arrry.in',
      targetPath: '/resources/demo-tool',
      source: preset.source,
      medium: preset.medium,
      campaign: 'stack-2026',
      content: 'hero-link',
    });
    const parsed = new URL(url);
    expect(parsed.origin).toBe('https://arrry.in');
    expect(parsed.pathname).toBe('/resources/demo-tool');
    expect(parsed.searchParams.get('utm_source')).toBe('linkedin');
    expect(parsed.searchParams.get('utm_medium')).toBe('social');
    expect(parsed.searchParams.get('utm_campaign')).toBe('stack-2026');
    expect(parsed.searchParams.get('utm_content')).toBe('hero-link');
  });
});

describe('disclosure & content cross-linking (Phase 09 & 11)', () => {
  it('provides complete structured affiliate disclosure copy', () => {
    expect(disclosureContent.title).toBe('Affiliate Disclosure');
    expect(disclosureContent.sections.length).toBeGreaterThanOrEqual(6);
    expect(disclosureContent.intro.toLowerCase()).toContain('affiliate');
  });

  it('enumerates published blogs, projects, and services for editor cross-linking', () => {
    const options = getAvailableRelatedContentOptions();
    expect(options.blogs.length).toBeGreaterThan(0);
    expect(options.projects.length).toBeGreaterThan(0);
    expect(options.services.length).toBeGreaterThan(0);
    expect(options.blogs.every((b) => b.type === 'blog' && b.slug.length > 0)).toBe(true);
    expect(options.projects.every((p) => p.type === 'project' && p.slug.length > 0)).toBe(true);
    expect(options.services.every((s) => s.type === 'service' && s.slug.length > 0)).toBe(true);
  });
});
