'use server';

import 'server-only';
import { revalidatePath } from 'next/cache';
import { requireAdminAction } from '@/lib/server/admin-auth';
import { collectionInputSchema } from '@/lib/resources/v2-validation';
import { INITIAL_15_RESOURCE_CANDIDATES } from '@/lib/resources/initial-catalog';
import { INITIAL_6_COLLECTIONS } from '@/lib/resources/initial-collections';
import {
  planDraftSyncItem,
  type DraftSyncPlanItem,
  type ExistingDraftRecord,
} from '@/lib/resources/catalog-sync-helpers';
import { AppError } from '@/lib/errors';

export interface AdminCollectionSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  status: string;
  isFeatured: boolean;
  sortOrder: number;
  publishedAt: string | null;
  updatedAt: string;
  itemCount: number;
}

export async function listAdminCollections(): Promise<AdminCollectionSummary[]> {
  const { supabase } = await requireAdminAction();
  const [{ data: collections, error }, { data: items }] = await Promise.all([
    supabase
      .from('resource_collections')
      .select('id, slug, title, subtitle, description, status, is_featured, sort_order, published_at, updated_at')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase.from('collection_resources').select('collection_id'),
  ]);

  if (error) {
    throw new AppError('INTERNAL_ERROR', `Failed to load collections: ${error.message}`, 500);
  }

  const countMap = new Map<string, number>();
  for (const row of items ?? []) {
    countMap.set(row.collection_id, (countMap.get(row.collection_id) ?? 0) + 1);
  }

  return (collections ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle,
    description: c.description,
    status: c.status,
    isFeatured: c.is_featured,
    sortOrder: c.sort_order,
    publishedAt: c.published_at,
    updatedAt: c.updated_at,
    itemCount: countMap.get(c.id) ?? 0,
  }));
}

export async function upsertCollectionAction(
  input: Record<string, unknown>,
  collectionId?: string,
) {
  const { supabase, user } = await requireAdminAction();
  const parsed = collectionInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid collection payload.',
      400,
    );
  }

  const d = parsed.data;
  const payload = {
    title: d.title,
    slug: d.slug,
    subtitle: d.subtitle || null,
    description: d.description,
    introduction: d.introduction || null,
    icon: d.icon,
    status: d.status,
    is_featured: d.isFeatured,
    sort_order: d.sortOrder,
    published_at:
      d.status === 'published' && !d.publishedAt
        ? new Date().toISOString()
        : d.publishedAt || null,
    archived_at: d.status === 'archived' ? new Date().toISOString() : null,
    seo_title: d.seoTitle || null,
    seo_description: d.seoDescription || null,
    updated_by: user.id,
  };

  if (collectionId) {
    const { data, error } = await supabase
      .from('resource_collections')
      .update(payload)
      .eq('id', collectionId)
      .select('id, slug')
      .single();
    if (error) throw new AppError('VALIDATION_ERROR', error.message, 400);
    revalidatePath('/resources');
    revalidatePath('/resources/collections');
    revalidatePath(`/resources/collections/${data.slug}`);
    revalidatePath('/admin/collections');
    return data;
  }

  const { data, error } = await supabase
    .from('resource_collections')
    .insert({ ...payload, created_by: user.id })
    .select('id, slug')
    .single();
  if (error) throw new AppError('VALIDATION_ERROR', error.message, 400);
  revalidatePath('/resources');
  revalidatePath('/resources/collections');
  revalidatePath('/admin/collections');
  return data;
}

export async function setCollectionResourcesAction(
  collectionId: string,
  items: Array<{ resourceId: string; editorialNote?: string | null; sortOrder: number; isFeatured?: boolean }>,
) {
  const { supabase } = await requireAdminAction();
  const { error: delErr } = await supabase
    .from('collection_resources')
    .delete()
    .eq('collection_id', collectionId);
  if (delErr) throw new AppError('INTERNAL_ERROR', delErr.message, 500);

  if (items.length > 0) {
    const rows = items.map((item, idx) => ({
      collection_id: collectionId,
      resource_id: item.resourceId,
      editorial_note: item.editorialNote?.trim() || null,
      sort_order: Number.isFinite(item.sortOrder) ? item.sortOrder : (idx + 1) * 10,
      is_featured: Boolean(item.isFeatured),
    }));
    const { error: insErr } = await supabase.from('collection_resources').insert(rows);
    if (insErr) throw new AppError('VALIDATION_ERROR', insErr.message, 400);
  }

  revalidatePath('/resources/collections');
  revalidatePath('/admin/collections');
  return { count: items.length };
}

export interface CatalogImportSummary {
  dryRun: boolean;
  totalCandidates: number;
  createdCount: number;
  skippedExistingCount: number;
  errors: Array<{ slug: string; message: string }>;
}

/**
 * Idempotent, draft-first importer for the 15 researched candidate resources.
 * Preserves any existing resources with matching slugs and validates every row.
 */
export async function importInitialCatalogDraftsAction(
  dryRun = true,
): Promise<CatalogImportSummary> {
  const { supabase, user } = await requireAdminAction();
  const [{ data: categories }, { data: existingResources }] = await Promise.all([
    supabase.from('resource_categories').select('id, slug'),
    supabase.from('resources').select('slug'),
  ]);

  const catMap = new Map<string, string>();
  for (const c of categories ?? []) {
    catMap.set(c.slug, c.id);
  }
  const fallbackCatId = categories?.[0]?.id ?? null;
  const existingSlugs = new Set((existingResources ?? []).map((r) => r.slug));

  let createdCount = 0;
  let skippedExistingCount = 0;
  const errors: Array<{ slug: string; message: string }> = [];

  for (const item of INITIAL_15_RESOURCE_CANDIDATES) {
    if (existingSlugs.has(item.slug)) {
      skippedExistingCount++;
      continue;
    }

    const categoryId = catMap.get(item.categorySlug) ?? fallbackCatId;
    if (!categoryId) {
      errors.push({ slug: item.slug, message: `Missing category: ${item.categorySlug}` });
      continue;
    }

    if (dryRun) {
      createdCount++;
      continue;
    }

    const { data: inserted, error: insErr } = await supabase
      .from('resources')
      .insert({
        title: item.title,
        slug: item.slug,
        tagline: item.tagline,
        summary: item.summary,
        category_id: categoryId,
        review_body: item.reviewBody,
        personal_recommendation: item.personalRecommendation,
        experience_level: item.experienceLevel,
        pricing_model: item.pricingModel,
        license_type: item.licenseType,
        pricing_note: item.pricingNote,
        starting_price: item.startingPrice,
        pricing_currency: item.startingPrice !== null ? item.pricingCurrency : null,
        key_features: [...item.keyFeatures],
        best_for: [...item.bestFor],
        think_twice_if: [...item.thinkTwiceIf],
        pros: [...item.pros],
        cons: [...item.cons],
        alternatives: [...item.alternatives],
        secondary_tags: [...item.secondaryTags],
        faq: item.faq,
        status: 'draft',
        seo_title: item.seoTitle,
        seo_description: item.seoDescription,
        last_reviewed_at: new Date().toISOString(),
        created_by: user.id,
        updated_by: user.id,
      })
      .select('id')
      .single();

    if (insErr || !inserted) {
      errors.push({ slug: item.slug, message: insErr?.message ?? 'Insert failed' });
      continue;
    }

    const links = [
      {
        resource_id: inserted.id,
        link_type: 'official_website',
        url: item.officialUrl,
        label: 'Visit Official Website',
        is_primary: true,
        is_active: true,
        sort_order: 10,
      },
      {
        resource_id: inserted.id,
        link_type: 'documentation',
        url: item.documentationUrl,
        label: 'Read Documentation',
        is_primary: true,
        is_active: true,
        sort_order: 20,
      },
      ...(item.githubUrl
        ? [
            {
              resource_id: inserted.id,
              link_type: 'github_repo',
              url: item.githubUrl,
              label: 'View GitHub Repository',
              is_primary: true,
              is_active: true,
              sort_order: 30,
            },
          ]
        : []),
    ];

    await supabase.from('resource_links').insert(links);
    createdCount++;
  }

  if (!dryRun) {
    revalidatePath('/admin/resources');
  }

  return {
    dryRun,
    totalCandidates: INITIAL_15_RESOURCE_CANDIDATES.length,
    createdCount,
    skippedExistingCount,
    errors,
  };
}

export async function setCollectionStatusAction(
  collectionId: string,
  status: 'draft' | 'scheduled' | 'published' | 'archived',
) {
  const { supabase, user } = await requireAdminAction();
  const { data, error } = await supabase
    .from('resource_collections')
    .update({ status })
    .eq('id', collectionId)
    .select('id, slug, status')
    .single();

  if (error || !data) throw new AppError('VALIDATION_ERROR', error?.message ?? 'Update failed.', 400);

  await supabase.from('admin_audit_logs').insert({
    admin_user_id: user.id,
    action: `collection_status_${status}`,
    entity_type: 'resource_collection',
    entity_id: collectionId,
    metadata: { status },
  });

  revalidatePath('/admin/collections');
  revalidatePath('/resources/collections');
  revalidatePath(`/resources/collections/${data.slug}`);
  return data;
}

export async function duplicateCollectionAction(collectionId: string) {
  const { supabase, user } = await requireAdminAction();
  const { data: src, error: srcErr } = await supabase
    .from('resource_collections')
    .select('*, collection_resources(*)')
    .eq('id', collectionId)
    .single();

  if (srcErr || !src) throw new AppError('NOT_FOUND', 'Collection not found.', 404);

  const suffix = Date.now().toString(36).slice(-4);
  const { data: copy, error: copyErr } = await supabase
    .from('resource_collections')
    .insert({
      title: `${src.title} (Copy)`,
      slug: `${src.slug}-copy-${suffix}`,
      subtitle: src.subtitle,
      description: src.description,
      seo_title: src.seo_title,
      seo_description: src.seo_description,
      status: 'draft',
      is_featured: false,
      sort_order: src.sort_order,
    })
    .select('id')
    .single();

  if (copyErr || !copy) throw new AppError('VALIDATION_ERROR', copyErr?.message ?? 'Duplicate failed.', 400);

  const items = ((src.collection_resources as Array<{
    resource_id: string;
    sort_order: number;
    editorial_note: string | null;
  }>) ?? []).map((item) => ({
    collection_id: copy.id,
    resource_id: item.resource_id,
    sort_order: item.sort_order,
    editorial_note: item.editorial_note,
  }));

  if (items.length > 0) {
    await supabase.from('collection_resources').insert(items);
  }

  await supabase.from('admin_audit_logs').insert({
    admin_user_id: user.id,
    action: 'collection_duplicated',
    entity_type: 'resource_collection',
    entity_id: copy.id,
    metadata: { source_id: collectionId },
  });

  revalidatePath('/admin/collections');
  return copy;
}

export interface CollectionImportSummary {
  dryRun: boolean;
  totalCandidates: number;
  createdCount: number;
  repairedCount: number;
  skippedExistingCount: number;
  membershipCount: number;
  missingResourceSlugs: Array<{ collectionSlug: string; resourceSlug: string }>;
  errors: Array<{ slug: string; message: string }>;
}

export async function importInitialCollectionsAction(
  dryRun = true,
): Promise<CollectionImportSummary> {
  const { supabase, user } = await requireAdminAction();

  const [
    { data: existingCols, error: colsErr },
    { data: resources, error: resErr },
    { data: existingMemberships, error: memErr },
  ] = await Promise.all([
    supabase.from('resource_collections').select('id, slug, status'),
    supabase.from('resources').select('id, slug'),
    supabase.from('collection_resources').select('collection_id, resource_id'),
  ]);

  if (colsErr) throw new AppError('INTERNAL_ERROR', `Failed to read collections: ${colsErr.message}`, 500);
  if (resErr) throw new AppError('INTERNAL_ERROR', `Failed to read resources: ${resErr.message}`, 500);
  if (memErr) throw new AppError('INTERNAL_ERROR', `Failed to read collection memberships: ${memErr.message}`, 500);

  const existingBySlug = new Map((existingCols ?? []).map((c) => [c.slug, c]));
  const resourceIdBySlug = new Map((resources ?? []).map((r) => [r.slug, r.id]));
  const existingPairs = new Set(
    (existingMemberships ?? []).map((m) => `${m.collection_id}::${m.resource_id}`),
  );

  let createdCount = 0;
  let repairedCount = 0;
  let skippedExistingCount = 0;
  let membershipCount = 0;
  const missingResourceSlugs: Array<{ collectionSlug: string; resourceSlug: string }> = [];
  const errors: Array<{ slug: string; message: string }> = [];

  for (const col of INITIAL_6_COLLECTIONS) {
    const itemsToInsert = col.items
      .map((item) => {
        const resId = resourceIdBySlug.get(item.resourceSlug);
        if (!resId) {
          missingResourceSlugs.push({ collectionSlug: col.slug, resourceSlug: item.resourceSlug });
          return null;
        }
        return {
          resource_id: resId,
          sort_order: item.sortOrder,
          editorial_note: item.editorialNote,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const existingCol = existingBySlug.get(col.slug);
    if (existingCol) {
      if (existingCol.status !== 'draft') {
        skippedExistingCount++;
        continue;
      }

      const missingForCol = itemsToInsert.filter(
        (item) => !existingPairs.has(`${existingCol.id}::${item.resource_id}`),
      );

      if (missingForCol.length === 0) {
        skippedExistingCount++;
        continue;
      }

      if (dryRun) {
        repairedCount++;
        membershipCount += missingForCol.length;
        continue;
      }

      const { error: repErr } = await supabase.from('collection_resources').insert(
        missingForCol.map((item) => ({
          collection_id: existingCol.id,
          ...item,
        })),
      );

      if (repErr) {
        errors.push({ slug: col.slug, message: `Membership repair failed: ${repErr.message}` });
        continue;
      }

      repairedCount++;
      membershipCount += missingForCol.length;
      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user.id,
        action: 'collection_memberships_repaired',
        entity_type: 'resource_collection',
        entity_id: existingCol.id,
        metadata: { slug: col.slug, added_memberships: missingForCol.length },
      });
      continue;
    }

    if (dryRun) {
      createdCount++;
      membershipCount += itemsToInsert.length;
      continue;
    }

    const { data: inserted, error: insErr } = await supabase
      .from('resource_collections')
      .insert({
        title: col.title,
        slug: col.slug,
        subtitle: col.subtitle,
        description: col.description,
        introduction: col.introduction,
        icon: col.icon,
        status: 'draft',
        is_featured: col.isFeatured,
        sort_order: col.sortOrder,
        seo_title: col.seoTitle,
        seo_description: col.seoDescription,
      })
      .select('id')
      .single();

    if (insErr || !inserted) {
      errors.push({ slug: col.slug, message: insErr?.message ?? 'Collection insert failed' });
      continue;
    }

    if (itemsToInsert.length > 0) {
      const { error: itemInsErr } = await supabase.from('collection_resources').insert(
        itemsToInsert.map((item) => ({
          collection_id: inserted.id,
          ...item,
        })),
      );
      if (itemInsErr) {
        // Atomic rollback of newly created collection so partial failure never leaves orphan state
        await supabase.from('resource_collections').delete().eq('id', inserted.id);
        errors.push({
          slug: col.slug,
          message: `Membership insert failed (rolled back collection): ${itemInsErr.message}`,
        });
        continue;
      }
      membershipCount += itemsToInsert.length;
    }

    await supabase.from('admin_audit_logs').insert({
      admin_user_id: user.id,
      action: 'collection_imported_draft',
      entity_type: 'resource_collection',
      entity_id: inserted.id,
      metadata: { slug: col.slug, item_count: itemsToInsert.length },
    });

    createdCount++;
  }

  if (!dryRun && (createdCount > 0 || repairedCount > 0)) {
    revalidatePath('/admin/collections');
    revalidatePath('/admin');
  }

  return {
    dryRun,
    totalCandidates: INITIAL_6_COLLECTIONS.length,
    createdCount,
    repairedCount,
    skippedExistingCount,
    membershipCount,
    missingResourceSlugs,
    errors,
  };
}

export interface DraftSyncSummary {
  dryRun: boolean;
  totalDraftsEvaluated: number;
  updatedCount: number;
  unchangedCount: number;
  conflictSkippedCount: number;
  missingLogos: string[];
  items: DraftSyncPlanItem[];
  errors: Array<{ slug: string; message: string }>;
}

export async function syncInitialDraftCatalogAction(
  dryRun = true,
  overwriteConflicts: string[] = [],
): Promise<DraftSyncSummary> {
  const { supabase, user } = await requireAdminAction();

  const [{ data: existingDrafts, error: fetchErr }, { data: storageFiles, error: storageErr }] =
    await Promise.all([
      supabase
        .from('resources')
        .select(
          'id, slug, status, created_at, updated_at, title, tagline, summary, review_body, personal_recommendation, experience_level, pricing_model, license_type, pricing_note, starting_price, pricing_currency, key_features, best_for, think_twice_if, pros, cons, alternatives, secondary_tags, faq, logo_path, logo_alt, seo_title, seo_description',
        )
        .eq('status', 'draft'),
      supabase.storage.from('resource-drafts').list('logos', { limit: 100 }),
    ]);

  if (fetchErr) {
    throw new AppError('INTERNAL_ERROR', fetchErr.message, 500);
  }
  if (storageErr) {
    throw new AppError('INTERNAL_ERROR', `Failed to verify logo storage: ${storageErr.message}`, 500);
  }

  const availableLogos = new Set((storageFiles ?? []).map((f) => f.name));
  const overwriteSet = new Set(overwriteConflicts);
  const draftBySlug = new Map(
    ((existingDrafts ?? []) as unknown as ExistingDraftRecord[]).map((d) => [d.slug, d]),
  );

  const items: DraftSyncPlanItem[] = [];
  const missingLogos: string[] = [];
  const errors: Array<{ slug: string; message: string }> = [];
  let updatedCount = 0;
  let unchangedCount = 0;
  let conflictSkippedCount = 0;

  for (const candidate of INITIAL_15_RESOURCE_CANDIDATES) {
    const existing = draftBySlug.get(candidate.slug);
    if (!existing) continue;

    const plan = planDraftSyncItem(existing, candidate, availableLogos, overwriteSet);
    items.push(plan);
    if (plan.logoWarning) missingLogos.push(candidate.slug);

    if (plan.action === 'unchanged') {
      unchangedCount++;
      continue;
    }

    if (plan.action === 'conflict_skipped') {
      conflictSkippedCount++;
      continue;
    }

    if (dryRun) {
      updatedCount++;
      continue;
    }

    const { data: updatedRow, error: updErr } = await supabase
      .from('resources')
      .update({
        ...plan.updatePayload,
        last_reviewed_at: new Date().toISOString(),
        updated_by: user.id,
      })
      .eq('id', existing.id)
      .eq('status', 'draft')
      .eq('updated_at', existing.updated_at)
      .select('id')
      .maybeSingle();

    if (updErr) {
      errors.push({ slug: candidate.slug, message: updErr.message });
    } else if (!updatedRow) {
      errors.push({
        slug: candidate.slug,
        message: 'Concurrent modification detected (updated_at changed). Re-run preview.',
      });
    } else {
      updatedCount++;
    }
  }

  if (!dryRun && updatedCount > 0) {
    await supabase.from('admin_audit_logs').insert({
      admin_user_id: user.id,
      action: 'resources_draft_catalog_synced',
      entity_type: 'resource',
      metadata: {
        updated_count: updatedCount,
        unchanged_count: unchangedCount,
        conflict_skipped_count: conflictSkippedCount,
        overwrite_conflicts: overwriteConflicts,
      },
    });
    revalidatePath('/admin/resources');
    revalidatePath('/admin');
  }

  return {
    dryRun,
    totalDraftsEvaluated: items.length,
    updatedCount,
    unchangedCount,
    conflictSkippedCount,
    missingLogos,
    items,
    errors,
  };
}
