import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  hasOwnerModification,
  planDraftSyncItem,
  type ExistingDraftRecord,
} from '@/lib/resources/catalog-sync-helpers';
import { INITIAL_15_RESOURCE_CANDIDATES } from '@/lib/resources/initial-catalog';
import { INITIAL_6_COLLECTIONS } from '@/lib/resources/initial-collections';

const mockState = {
  existingCols: [] as Array<{ id: string; slug: string; status: string }>,
  resources: [] as Array<{ id: string; slug: string }>,
  existingMemberships: [] as Array<{ collection_id: string; resource_id: string }>,
  failMembershipInsert: false,
  insertedCollections: [] as Array<Record<string, unknown>>,
  deletedCollectionIds: [] as string[],
  insertedMemberships: [] as Array<Record<string, unknown>>,
  auditLogs: [] as Array<Record<string, unknown>>,
};

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

vi.mock('@/lib/server/admin-auth', () => ({
  requireAdminAction: vi.fn(async () => ({
    user: { id: 'owner-uuid-1' },
    supabase: {
      from: (table: string) => {
        if (table === 'resource_collections') {
          return {
            select: async () => ({ data: mockState.existingCols, error: null }),
            insert: (row: Record<string, unknown>) => {
              const id = `col-${mockState.insertedCollections.length + 1}`;
              mockState.insertedCollections.push({ id, ...row });
              return {
                select: () => ({
                  single: async () => ({ data: { id }, error: null }),
                }),
              };
            },
            delete: () => ({
              eq: async (_col: string, id: string) => {
                mockState.deletedCollectionIds.push(id);
                return { error: null };
              },
            }),
          };
        }
        if (table === 'resources') {
          return {
            select: async () => ({ data: mockState.resources, error: null }),
          };
        }
        if (table === 'collection_resources') {
          return {
            select: async () => ({ data: mockState.existingMemberships, error: null }),
            insert: async (rows: Array<Record<string, unknown>>) => {
              if (mockState.failMembershipInsert) {
                return { error: { message: 'FK constraint failure' } };
              }
              mockState.insertedMemberships.push(...rows);
              return { error: null };
            },
          };
        }
        if (table === 'admin_audit_logs') {
          return {
            insert: async (row: Record<string, unknown>) => {
              mockState.auditLogs.push(row);
              return { error: null };
            },
          };
        }
        throw new Error(`Unexpected table ${table}`);
      },
    },
  })),
}));

import { importInitialCollectionsAction } from '@/lib/server/admin-collections';

function makeDraftFromCandidate(slug: string, overrides: Partial<ExistingDraftRecord> = {}): ExistingDraftRecord {
  const c = INITIAL_15_RESOURCE_CANDIDATES.find((i) => i.slug === slug)!;
  return {
    id: `res-${slug}`,
    slug: c.slug,
    status: 'draft',
    created_at: '2026-12-30T10:00:00.000Z',
    updated_at: '2026-12-30T10:00:00.000Z',
    title: c.title,
    tagline: c.tagline,
    summary: c.summary,
    review_body: c.reviewBody,
    personal_recommendation: c.personalRecommendation,
    experience_level: c.experienceLevel,
    pricing_model: c.pricingModel,
    license_type: c.licenseType,
    pricing_note: c.pricingNote,
    starting_price: c.startingPrice,
    pricing_currency: c.startingPrice !== null ? c.pricingCurrency : null,
    key_features: [...c.keyFeatures],
    best_for: [...c.bestFor],
    think_twice_if: [...c.thinkTwiceIf],
    pros: [...c.pros],
    cons: [...c.cons],
    alternatives: [...c.alternatives],
    secondary_tags: [...c.secondaryTags],
    faq: c.faq,
    logo_path: `resource-drafts:logos/${c.slug}.png`,
    logo_alt: `${c.title} logo`,
    seo_title: c.seoTitle,
    seo_description: c.seoDescription,
    ...overrides,
  };
}

describe('Draft Synchronization Safety Helpers', () => {
  const supa = INITIAL_15_RESOURCE_CANDIDATES.find((i) => i.slug === 'supabase')!;
  const allLogos = new Set(['supabase.png']);

  it('marks identical drafts as unchanged so review timestamps are not churned', () => {
    const existing = makeDraftFromCandidate('supabase');
    const plan = planDraftSyncItem(existing, supa, allLogos, new Set());
    expect(plan.action).toBe('unchanged');
    expect(plan.changedFields).toEqual([]);
  });

  it('updates non-conflicting unedited drafts and attaches verified logo path + logo_alt', () => {
    const existing = makeDraftFromCandidate('supabase', { logo_path: null, logo_alt: null, faq: [] });
    const plan = planDraftSyncItem(existing, supa, allLogos, new Set());
    expect(plan.action).toBe('update');
    expect(plan.changedFields).toContain('logo_path');
    expect(plan.changedFields).toContain('logo_alt');
    expect(plan.changedFields).toContain('faq');
    expect(plan.updatePayload?.logo_path).toBe('resource-drafts:logos/supabase.png');
    expect(plan.updatePayload?.logo_alt).toBe('Supabase logo');
  });

  it('preserves owner-edited drafts as conflict_skipped unless explicitly selected', () => {
    const existing = makeDraftFromCandidate('supabase', {
      updated_at: '2026-12-30T10:15:00.000Z',
      summary: 'Custom owner-edited summary',
    });
    expect(hasOwnerModification(existing)).toBe(true);

    const skipped = planDraftSyncItem(existing, supa, allLogos, new Set());
    expect(skipped.action).toBe('conflict_skipped');
    expect(skipped.hasOwnerEditConflict).toBe(true);
    expect(skipped.updatePayload).toBeNull();

    const overwritten = planDraftSyncItem(existing, supa, allLogos, new Set(['supabase']));
    expect(overwritten.action).toBe('conflict_overwrite');
    expect(overwritten.updatePayload?.summary).toBe(supa.summary);
  });

  it('reports missing logo objects without writing broken logo paths', () => {
    const existing = makeDraftFromCandidate('supabase', { logo_path: null });
    const plan = planDraftSyncItem(existing, supa, new Set(), new Set());
    expect(plan.logoAvailable).toBe(false);
    expect(plan.logoWarning).toContain('logos/supabase.png');
    expect(plan.updatePayload).toBeNull();
  });
});

describe('Collection Import Reliability & Atomic Rollback', () => {
  beforeEach(() => {
    mockState.existingCols = [];
    mockState.resources = INITIAL_15_RESOURCE_CANDIDATES.map((c, idx) => ({
      id: `res-${idx + 1}`,
      slug: c.slug,
    }));
    mockState.existingMemberships = [];
    mockState.failMembershipInsert = false;
    mockState.insertedCollections = [];
    mockState.deletedCollectionIds = [];
    mockState.insertedMemberships = [];
    mockState.auditLogs = [];
  });

  it('reports missing resource references accurately in dry-run', async () => {
    mockState.resources = mockState.resources.filter((r) => r.slug !== 'neon');
    const res = await importInitialCollectionsAction(true);
    expect(res.dryRun).toBe(true);
    expect(res.createdCount).toBe(6);
    expect(res.missingResourceSlugs.some((m) => m.resourceSlug === 'neon')).toBe(true);
  });

  it('rolls back newly inserted collection when membership insertion fails', async () => {
    mockState.failMembershipInsert = true;
    const res = await importInitialCollectionsAction(false);
    expect(res.createdCount).toBe(0);
    expect(res.membershipCount).toBe(0);
    expect(res.errors).toHaveLength(6);
    expect(mockState.deletedCollectionIds).toHaveLength(6);
  });

  it('imports all 6 collections and 29 memberships cleanly and is idempotent on retry', async () => {
    const expectedMemberships = INITIAL_6_COLLECTIONS.reduce((sum, c) => sum + c.items.length, 0);
    expect(expectedMemberships).toBe(29);

    const first = await importInitialCollectionsAction(false);
    expect(first.createdCount).toBe(6);
    expect(first.membershipCount).toBe(29);
    expect(first.errors).toEqual([]);

    // Simulate retry with existing collections and memberships
    mockState.existingCols = INITIAL_6_COLLECTIONS.map((c, idx) => ({
      id: `col-${idx + 1}`,
      slug: c.slug,
      status: 'draft',
    }));
    mockState.existingMemberships = mockState.insertedMemberships.map((m) => ({
      collection_id: m.collection_id as string,
      resource_id: m.resource_id as string,
    }));

    const retry = await importInitialCollectionsAction(true);
    expect(retry.createdCount).toBe(0);
    expect(retry.repairedCount).toBe(0);
    expect(retry.skippedExistingCount).toBe(6);
    expect(retry.membershipCount).toBe(0);
  });

  it('repairs incomplete draft collection memberships without duplicating existing rows', async () => {
    const firstCol = INITIAL_6_COLLECTIONS[0]!;
    mockState.existingCols = [{ id: 'col-1', slug: firstCol.slug, status: 'draft' }];
    mockState.existingMemberships = [{ collection_id: 'col-1', resource_id: 'res-4' }]; // github only

    const res = await importInitialCollectionsAction(false);
    expect(res.repairedCount).toBe(1);
    expect(res.createdCount).toBe(5);
  });
});
