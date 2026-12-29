export type AffiliateEligibilityDiagnostic =
  | 'ELIGIBLE_AFFILIATE'
  | 'AFFILIATE_DISABLED'
  | 'DISCLOSURE_PENDING'
  | 'RESOURCE_UNPUBLISHED'
  | 'CATEGORY_INACTIVE'
  | 'PROGRAM_MISSING'
  | 'PROGRAM_PENDING'
  | 'COMMISSION_UNCONFIRMED'
  | 'PROGRAM_PAUSED'
  | 'PROGRAM_EXPIRED'
  | 'PROGRAM_NOT_ACTIVATED'
  | 'LINK_INACTIVE'
  | 'LINK_UNVERIFIED'
  | 'LINK_EXPIRED'
  | 'OFFICIAL_FALLBACK'
  | 'NO_VALID_DESTINATION';

export interface EligibilityContext {
  resourcesEnabled: boolean;
  affiliateLinksEnabled: boolean;
  disclosureApproved: boolean;
  resourcePubliclyEligible: boolean;
  categoryActive: boolean;
  now?: Date;
}

export interface ProgramEligibilityInput {
  id: string;
  status: string;
  approval_confirmed: boolean;
  commission_enabled: boolean;
  allows_redirect: boolean;
  direct_link_required: boolean;
  activated_at: string | null;
  expires_at: string | null;
}

export interface LinkEligibilityInput {
  id: string;
  link_type: string;
  url: string;
  label: string;
  is_primary: boolean;
  is_active: boolean;
  is_verified: boolean;
  starts_at: string | null;
  expires_at: string | null;
  sort_order: number;
  affiliate_program?: ProgramEligibilityInput | null;
}

export interface EligibilityResult {
  eligibleForAffiliate: boolean;
  diagnostic: AffiliateEligibilityDiagnostic;
  trackingMode: 'redirect' | 'direct' | 'none';
}

export function evaluateAffiliateEligibility(
  link: LinkEligibilityInput,
  ctx: EligibilityContext,
): EligibilityResult {
  const nowMs = (ctx.now ?? new Date()).getTime();

  if (!ctx.resourcesEnabled || !ctx.resourcePubliclyEligible) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'RESOURCE_UNPUBLISHED',
      trackingMode: 'none',
    };
  }

  if (!ctx.categoryActive) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'CATEGORY_INACTIVE',
      trackingMode: 'none',
    };
  }

  if (!ctx.affiliateLinksEnabled) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'AFFILIATE_DISABLED',
      trackingMode: 'none',
    };
  }

  if (!ctx.disclosureApproved) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'DISCLOSURE_PENDING',
      trackingMode: 'none',
    };
  }

  if (!link.is_active) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'LINK_INACTIVE',
      trackingMode: 'none',
    };
  }

  if (!link.is_verified) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'LINK_UNVERIFIED',
      trackingMode: 'none',
    };
  }

  if (link.starts_at && Date.parse(link.starts_at) > nowMs) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'LINK_INACTIVE',
      trackingMode: 'none',
    };
  }

  if (link.expires_at && Date.parse(link.expires_at) <= nowMs) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'LINK_EXPIRED',
      trackingMode: 'none',
    };
  }

  const prog = link.affiliate_program;
  if (!prog) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'PROGRAM_MISSING',
      trackingMode: 'none',
    };
  }

  if (prog.status === 'paused') {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'PROGRAM_PAUSED',
      trackingMode: 'none',
    };
  }

  if (prog.status === 'expired' || (prog.expires_at && Date.parse(prog.expires_at) <= nowMs)) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'PROGRAM_EXPIRED',
      trackingMode: 'none',
    };
  }

  if (prog.status !== 'active' || !prog.approval_confirmed) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'PROGRAM_PENDING',
      trackingMode: 'none',
    };
  }

  if (!prog.commission_enabled) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'COMMISSION_UNCONFIRMED',
      trackingMode: 'none',
    };
  }

  if (prog.activated_at && Date.parse(prog.activated_at) > nowMs) {
    return {
      eligibleForAffiliate: false,
      diagnostic: 'PROGRAM_NOT_ACTIVATED',
      trackingMode: 'none',
    };
  }

  const allowsRedirect = prog.allows_redirect && !prog.direct_link_required;
  return {
    eligibleForAffiliate: true,
    diagnostic: 'ELIGIBLE_AFFILIATE',
    trackingMode: allowsRedirect ? 'redirect' : 'direct',
  };
}
