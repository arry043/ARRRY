import type { InitialResourceCandidate } from '@/lib/resources/initial-catalog';

export interface ExistingDraftRecord {
  id: string;
  slug: string;
  status: string;
  created_at: string;
  updated_at: string;
  title: string;
  tagline: string;
  summary: string;
  review_body: string;
  personal_recommendation: string | null;
  experience_level: string;
  pricing_model: string;
  license_type: string | null;
  pricing_note: string | null;
  starting_price: number | null;
  pricing_currency: string | null;
  key_features: unknown;
  best_for: unknown;
  think_twice_if: unknown;
  pros: unknown;
  cons: unknown;
  alternatives: unknown;
  secondary_tags: unknown;
  faq: unknown;
  logo_path: string | null;
  logo_alt: string | null;
  seo_title: string | null;
  seo_description: string | null;
}

export interface DraftSyncPlanItem {
  slug: string;
  title: string;
  changedFields: string[];
  hasOwnerEditConflict: boolean;
  logoAvailable: boolean;
  logoWarning: string | null;
  action: 'unchanged' | 'update' | 'conflict_skipped' | 'conflict_overwrite';
  updatePayload: Record<string, unknown> | null;
}

function stableEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

/**
 * Detects whether an existing draft has been manually edited by the owner
 * after its initial import (updated_at > created_at + 5000 ms).
 */
export function hasOwnerModification(existing: Pick<ExistingDraftRecord, 'created_at' | 'updated_at'>): boolean {
  const createdMs = new Date(existing.created_at).getTime();
  const updatedMs = new Date(existing.updated_at).getTime();
  if (Number.isNaN(createdMs) || Number.isNaN(updatedMs)) return false;
  return updatedMs - createdMs > 5000;
}

export function planDraftSyncItem(
  existing: ExistingDraftRecord,
  candidate: InitialResourceCandidate,
  availableLogoFiles: ReadonlySet<string>,
  overwriteConflicts: ReadonlySet<string>,
): DraftSyncPlanItem {
  const expectedLogoFilename = `${candidate.slug}.png`;
  const logoAvailable = availableLogoFiles.has(expectedLogoFilename);
  const expectedLogoPath = `resource-drafts:logos/${expectedLogoFilename}`;

  const proposed: Record<string, unknown> = {
    title: candidate.title,
    tagline: candidate.tagline,
    summary: candidate.summary,
    review_body: candidate.reviewBody,
    personal_recommendation: candidate.personalRecommendation,
    experience_level: candidate.experienceLevel,
    pricing_model: candidate.pricingModel,
    license_type: candidate.licenseType,
    pricing_note: candidate.pricingNote,
    starting_price: candidate.startingPrice,
    pricing_currency: candidate.startingPrice !== null ? candidate.pricingCurrency : null,
    key_features: [...candidate.keyFeatures],
    best_for: [...candidate.bestFor],
    think_twice_if: [...candidate.thinkTwiceIf],
    pros: [...candidate.pros],
    cons: [...candidate.cons],
    alternatives: [...candidate.alternatives],
    secondary_tags: [...candidate.secondaryTags],
    faq: candidate.faq,
    seo_title: candidate.seoTitle,
    seo_description: candidate.seoDescription,
  };

  let logoWarning: string | null = null;
  if (!existing.logo_path || !existing.logo_path.startsWith('resource-drafts:logos/')) {
    if (logoAvailable) {
      proposed.logo_path = expectedLogoPath;
      if (!existing.logo_alt) {
        proposed.logo_alt = `${candidate.title} logo`;
      }
    } else {
      logoWarning = `Logo object logos/${expectedLogoFilename} not found in resource-drafts bucket.`;
    }
  } else if (!existing.logo_alt) {
    proposed.logo_alt = `${candidate.title} logo`;
  }

  const changedFields: string[] = [];
  for (const [key, nextVal] of Object.entries(proposed)) {
    const curVal = (existing as unknown as Record<string, unknown>)[key];
    if (!stableEqual(curVal, nextVal)) {
      changedFields.push(key);
    }
  }

  if (changedFields.length === 0) {
    return {
      slug: candidate.slug,
      title: candidate.title,
      changedFields: [],
      hasOwnerEditConflict: false,
      logoAvailable,
      logoWarning,
      action: 'unchanged',
      updatePayload: null,
    };
  }

  const ownerEdited = hasOwnerModification(existing);
  const explicitOverwrite = overwriteConflicts.has(candidate.slug);

  if (ownerEdited && !explicitOverwrite) {
    return {
      slug: candidate.slug,
      title: candidate.title,
      changedFields,
      hasOwnerEditConflict: true,
      logoAvailable,
      logoWarning,
      action: 'conflict_skipped',
      updatePayload: null,
    };
  }

  const updatePayload: Record<string, unknown> = {};
  for (const field of changedFields) {
    updatePayload[field] = proposed[field];
  }

  return {
    slug: candidate.slug,
    title: candidate.title,
    changedFields,
    hasOwnerEditConflict: ownerEdited,
    logoAvailable,
    logoWarning,
    action: ownerEdited ? 'conflict_overwrite' : 'update',
    updatePayload,
  };
}
