import { describe, expect, it } from 'vitest';
import { resolveOutboundDestination } from '@/lib/affiliates/link-resolver';
import {
  affiliateProgramSchema,
  validateSafeHttpsUrl,
} from '@/lib/affiliates/schema';
import type { EligibilityContext, LinkEligibilityInput } from '@/lib/affiliates/eligibility';

const BASE_CTX: EligibilityContext = {
  resourcesEnabled: true,
  affiliateLinksEnabled: true,
  disclosureApproved: true,
  resourcePubliclyEligible: true,
  categoryActive: true,
  now: new Date('2026-12-29T12:00:00.000Z'),
};

const OFFICIAL_LINK: LinkEligibilityInput = {
  id: 'official-1',
  link_type: 'official_website',
  url: 'https://example-cloud.test/',
  label: 'Visit Official Website',
  is_primary: true,
  is_active: true,
  is_verified: true,
  starts_at: null,
  expires_at: null,
  sort_order: 10,
};

const ACTIVE_AFFILIATE_LINK: LinkEligibilityInput = {
  id: 'aff-1',
  link_type: 'affiliate_link',
  url: 'https://partner.example-cloud.test/?ref=arrry',
  label: 'Try Demo Cloud',
  is_primary: true,
  is_active: true,
  is_verified: true,
  starts_at: null,
  expires_at: null,
  sort_order: 1,
  affiliate_program: {
    id: 'prog-1',
    status: 'active',
    approval_confirmed: true,
    commission_enabled: true,
    allows_redirect: true,
    direct_link_required: false,
    activated_at: '2026-12-01T00:00:00.000Z',
    expires_at: '2027-12-01T00:00:00.000Z',
  },
};

describe('Phase-06 Affiliate Eligibility Engine & Link Resolver', () => {
  it('validates https-only URLs and rejects credentials/localhost/http', () => {
    expect(validateSafeHttpsUrl('https://arrry.in/resources').ok).toBe(true);
    expect(validateSafeHttpsUrl('http://arrry.in').ok).toBe(false);
    expect(validateSafeHttpsUrl('https://user:pass@arrry.in').ok).toBe(false);
    expect(validateSafeHttpsUrl('https://localhost:3000').ok).toBe(false);
    expect(validateSafeHttpsUrl('javascript:alert(1)').ok).toBe(false);
  });

  it('prevents contradictory programme active/commission states in schema', () => {
    expect(
      affiliateProgramSchema.safeParse({
        name: 'Partner',
        merchant_name: 'Merchant',
        status: 'active',
        approval_confirmed: false,
      }).success,
    ).toBe(false);

    expect(
      affiliateProgramSchema.safeParse({
        name: 'Partner',
        merchant_name: 'Merchant',
        status: 'approved',
        approval_confirmed: true,
        commission_enabled: true,
      }).success,
    ).toBe(false);
  });

  it('uses affiliate destination when all eligibility gates pass (redirect mode)', () => {
    const res = resolveOutboundDestination([OFFICIAL_LINK, ACTIVE_AFFILIATE_LINK], BASE_CTX);
    expect(res.diagnostic).toBe('ELIGIBLE_AFFILIATE');
    expect(res.publicLink?.isAffiliate).toBe(true);
    expect(res.publicLink?.trackingMode).toBe('redirect');
    expect(res.publicLink?.disclosureRequired).toBe(true);
  });

  it('uses direct tracking mode when direct_link_required is true', () => {
    const directLink: LinkEligibilityInput = {
      ...ACTIVE_AFFILIATE_LINK,
      affiliate_program: {
        ...ACTIVE_AFFILIATE_LINK.affiliate_program!,
        allows_redirect: false,
        direct_link_required: true,
      },
    };
    const res = resolveOutboundDestination([OFFICIAL_LINK, directLink], BASE_CTX);
    expect(res.publicLink?.isAffiliate).toBe(true);
    expect(res.publicLink?.trackingMode).toBe('direct');
  });

  it('DigitalOcean business rule: approved programme without commission_enabled falls back to official website', () => {
    const unconfirmed: LinkEligibilityInput = {
      ...ACTIVE_AFFILIATE_LINK,
      affiliate_program: {
        ...ACTIVE_AFFILIATE_LINK.affiliate_program!,
        commission_enabled: false,
      },
    };
    const res = resolveOutboundDestination([OFFICIAL_LINK, unconfirmed], BASE_CTX);
    expect(res.diagnostic).toBe('COMMISSION_UNCONFIRMED');
    expect(res.publicLink?.linkId).toBe('official-1');
    expect(res.publicLink?.isAffiliate).toBe(false);
  });

  it('falls back to official website when global AFFILIATE_LINKS_ENABLED=false, paused, or expired', () => {
    const disabled = resolveOutboundDestination([OFFICIAL_LINK, ACTIVE_AFFILIATE_LINK], {
      ...BASE_CTX,
      affiliateLinksEnabled: false,
    });
    expect(disabled.diagnostic).toBe('AFFILIATE_DISABLED');
    expect(disabled.publicLink?.isAffiliate).toBe(false);

    const paused = resolveOutboundDestination(
      [
        OFFICIAL_LINK,
        {
          ...ACTIVE_AFFILIATE_LINK,
          affiliate_program: { ...ACTIVE_AFFILIATE_LINK.affiliate_program!, status: 'paused' },
        },
      ],
      BASE_CTX,
    );
    expect(paused.diagnostic).toBe('PROGRAM_PAUSED');
    expect(paused.publicLink?.linkId).toBe('official-1');

    const expired = resolveOutboundDestination(
      [
        OFFICIAL_LINK,
        {
          ...ACTIVE_AFFILIATE_LINK,
          affiliate_program: {
            ...ACTIVE_AFFILIATE_LINK.affiliate_program!,
            expires_at: '2026-01-01T00:00:00.000Z',
          },
        },
      ],
      BASE_CTX,
    );
    expect(expired.diagnostic).toBe('PROGRAM_EXPIRED');
    expect(expired.publicLink?.linkId).toBe('official-1');
  });

  it('falls back to documentation or github when official website is missing, or null when no valid link exists', () => {
    const docsLink: LinkEligibilityInput = {
      ...OFFICIAL_LINK,
      id: 'docs-1',
      link_type: 'documentation',
      label: 'Read Docs',
    };
    const docsRes = resolveOutboundDestination([docsLink], BASE_CTX);
    expect(docsRes.publicLink?.linkId).toBe('docs-1');

    const noneRes = resolveOutboundDestination([], BASE_CTX);
    expect(noneRes.publicLink).toBeNull();
    expect(noneRes.diagnostic).toBe('NO_VALID_DESTINATION');
  });
});
