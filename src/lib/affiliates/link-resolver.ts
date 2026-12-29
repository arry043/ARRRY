import {
  evaluateAffiliateEligibility,
  type AffiliateEligibilityDiagnostic,
  type EligibilityContext,
  type LinkEligibilityInput,
} from './eligibility';

export interface PublicResolvedDestination {
  linkId: string;
  linkType: string;
  destinationUrl: string;
  label: string;
  isAffiliate: boolean;
  trackingMode: 'redirect' | 'direct' | 'none';
  disclosureRequired: boolean;
}

export interface DestinationResolutionResult {
  publicLink: PublicResolvedDestination | null;
  diagnostic: AffiliateEligibilityDiagnostic;
}

function isLinkActiveInWindow(link: LinkEligibilityInput, nowMs: number): boolean {
  if (!link.is_active) return false;
  if (link.starts_at && Date.parse(link.starts_at) > nowMs) return false;
  if (link.expires_at && Date.parse(link.expires_at) <= nowMs) return false;
  try {
    const parsed = new URL(link.url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function pickBestOfType(
  links: readonly LinkEligibilityInput[],
  linkType: string,
  nowMs: number,
): LinkEligibilityInput | null {
  const candidates = links
    .filter((l) => l.link_type === linkType && isLinkActiveInWindow(l, nowMs))
    .sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return a.sort_order - b.sort_order;
    });
  return candidates[0] ?? null;
}

/**
 * Resolves the single authoritative outbound destination according to priority:
 * 1. Eligible verified affiliate destination
 * 2. Active official website
 * 3. Active documentation
 * 4. Active GitHub repository
 * 5. None (null)
 */
export function resolveOutboundDestination(
  links: readonly LinkEligibilityInput[],
  ctx: EligibilityContext,
): DestinationResolutionResult {
  const nowMs = (ctx.now ?? new Date()).getTime();
  let diagnostic: AffiliateEligibilityDiagnostic = 'OFFICIAL_FALLBACK';

  const affiliateCandidates = links
    .filter((l) => l.link_type === 'affiliate_link')
    .sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return a.sort_order - b.sort_order;
    });

  for (const aff of affiliateCandidates) {
    const evalRes = evaluateAffiliateEligibility(aff, ctx);
    if (evalRes.eligibleForAffiliate) {
      return {
        publicLink: {
          linkId: aff.id,
          linkType: 'affiliate_link',
          destinationUrl: aff.url,
          label: aff.label,
          isAffiliate: true,
          trackingMode: evalRes.trackingMode,
          disclosureRequired: true,
        },
        diagnostic: 'ELIGIBLE_AFFILIATE',
      };
    }
    diagnostic = evalRes.diagnostic;
  }

  for (const fallbackType of ['official_website', 'documentation', 'github_repo'] as const) {
    const fallback = pickBestOfType(links, fallbackType, nowMs);
    if (fallback) {
      return {
        publicLink: {
          linkId: fallback.id,
          linkType: fallback.link_type,
          destinationUrl: fallback.url,
          label: fallback.label,
          isAffiliate: false,
          trackingMode: 'none',
          disclosureRequired: false,
        },
        diagnostic: affiliateCandidates.length > 0 ? diagnostic : 'OFFICIAL_FALLBACK',
      };
    }
  }

  return {
    publicLink: null,
    diagnostic: affiliateCandidates.length > 0 ? diagnostic : 'NO_VALID_DESTINATION',
  };
}
