'use server';

import 'server-only';
import { revalidatePath } from 'next/cache';
import { requireAdminAction } from '@/lib/server/admin-auth';
import { collectionInputSchema } from '@/lib/resources/v2-validation';
import { INITIAL_15_RESOURCE_CANDIDATES } from '@/lib/resources/initial-catalog';
import { INITIAL_6_COLLECTIONS } from '@/lib/resources/initial-collections';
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

export async function importInitialCollectionsAction(dryRun = true) {
  const { supabase, user } = await requireAdminAction();

  const [{ data: existingCols }, { data: resources }] = await Promise.all([
    supabase.from('resource_collections').select('slug'),
    supabase.from('resources').select('id, slug'),
  ]);

  const existingSlugs = new Set((existingCols ?? []).map((c) => c.slug));
  const resourceIdBySlug = new Map((resources ?? []).map((r) => [r.slug, r.id]));

  let createdCount = 0;
  let skippedExistingCount = 0;
  let membershipCount = 0;
  const errors: Array<{ slug: string; message: string }> = [];

  for (const col of INITIAL_6_COLLECTIONS) {
    if (existingSlugs.has(col.slug)) {
      skippedExistingCount++;
      continue;
    }

    const itemsToInsert = col.items
      .map((item) => {
        const resId = resourceIdBySlug.get(item.resourceSlug);
        return resId
          ? {
              resource_id: resId,
              sort_order: item.sortOrder,
              editorial_note: item.editorialNote,
            }
          : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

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
      errors.push({ slug: col.slug, message: insErr?.message ?? 'Insert failed' });
      continue;
    }

    if (itemsToInsert.length > 0) {
      await supabase.from('collection_resources').insert(
        itemsToInsert.map((item) => ({
          collection_id: inserted.id,
          ...item,
        })),
      );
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

  if (!dryRun) {
    revalidatePath('/admin/collections');
    revalidatePath('/admin');
  }

  return {
    dryRun,
    totalCandidates: INITIAL_6_COLLECTIONS.length,
    createdCount,
    skippedExistingCount,
    membershipCount,
    errors,
  };
}

export async function syncInitialDraftCatalogAction() {
  const { supabase, user } = await requireAdminAction();

  const { data: existingDrafts, error: fetchErr } = await supabase
    .from('resources')
    .select('id, slug, status, logo_path')
    .eq('status', 'draft');

  if (fetchErr) {
    throw new AppError('INTERNAL_ERROR', fetchErr.message, 500);
  }

  const draftBySlug = new Map((existingDrafts ?? []).map((d) => [d.slug, d]));
  let updatedCount = 0;
  const errors: Array<{ slug: string; message: string }> = [];

  for (const item of INITIAL_15_RESOURCE_CANDIDATES) {
    const existing = draftBySlug.get(item.slug);
    if (!existing) continue;

    const nextLogoPath = existing.logo_path || `logos/${item.slug}.png`;
    const { error: updErr } = await supabase
      .from('resources')
      .update({
        title: item.title,
        tagline: item.tagline,
        summary: item.summary,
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
        logo_path: nextLogoPath,
        seo_title: item.seoTitle,
        seo_description: item.seoDescription,
        last_reviewed_at: new Date().toISOString(),
        updated_by: user.id,
      })
      .eq('id', existing.id)
      .eq('status', 'draft');

    if (updErr) {
      errors.push({ slug: item.slug, message: updErr.message });
    } else {
      updatedCount++;
    }
  }

  if (updatedCount > 0) {
    await supabase.from('admin_audit_logs').insert({
      admin_user_id: user.id,
      action: 'resources_draft_catalog_synced',
      entity_type: 'resource',
      metadata: { updated_count: updatedCount },
    });
    revalidatePath('/admin/resources');
    revalidatePath('/admin');
  }

  return { updatedCount, errors };
}
