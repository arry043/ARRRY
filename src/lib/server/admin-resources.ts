'use server';

import { randomUUID } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.generated';
import { requireAdmin, requireAdminAction } from '@/lib/server/admin-auth';
import { getPublicSupabaseConfig } from '@/lib/supabase/config';
import {
  buildStorageObjectPath,
  validateUploadedResourceImage,
} from '@/lib/resources/image-validation';
import { revalidateResourcePaths } from '@/lib/resources/revalidate';
import {
  resourceMutationSchema,
  slugifyTitle,
  type ResourceMutationInput,
} from '@/lib/resources/schema';
import {
  buildPublicAssetUrl,
  parseStoredImagePath,
} from '@/lib/resources/storage-url';

export interface AdminResourceListFilter {
  q?: string;
  status?: string;
  categoryId?: string;
  pricingModel?: string;
  experienceLevel?: string;
  featured?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface AdminResourceListItem {
  id: string;
  title: string;
  slug: string;
  tagline: string | null;
  categoryId: string;
  categoryName: string;
  pricingModel: string;
  experienceLevel: string;
  status: 'draft' | 'scheduled' | 'published' | 'archived';
  isFeatured: boolean;
  publishedAt: string | null;
  updatedAt: string;
  logoUrl: string | null;
  affiliateStatusLabel: string;
}

export interface AdminResourceListResult {
  items: AdminResourceListItem[];
  total: number;
  counts: {
    all: number;
    published: number;
    draft: number;
    scheduled: number;
    archived: number;
  };
}

export interface AdminResourceRecord {
  row: Database['public']['Tables']['resources']['Row'];
  logoPreviewUrl: string | null;
  coverPreviewUrl: string | null;
}

export interface ResourceActionResult {
  ok: boolean;
  message: string;
  id?: string;
  conflict?: boolean;
  latestUpdatedAt?: string;
  fieldErrors?: Record<string, string[]>;
}

async function resolveEditorImagePreviewUrl(
  supabase: SupabaseClient<Database>,
  storedPath: string | null,
): Promise<string | null> {
  const parsed = parseStoredImagePath(storedPath);
  if (!parsed) return null;

  if (parsed.bucket === 'resource-assets') {
    const cfg = getPublicSupabaseConfig();
    return buildPublicAssetUrl(storedPath, cfg?.url);
  }

  const { data } = await supabase.storage
    .from('resource-drafts')
    .createSignedUrl(parsed.objectPath, 300);
  return data?.signedUrl ?? null;
}

async function promoteImageIfPublishing(
  supabase: SupabaseClient<Database>,
  resourceId: string,
  kind: 'logo' | 'cover',
  storedPath: string | null,
): Promise<string | null> {
  const parsed = parseStoredImagePath(storedPath);
  if (!parsed) return null;
  if (parsed.bucket === 'resource-assets') return storedPath;

  const { data: blob, error: dlErr } = await supabase.storage
    .from('resource-drafts')
    .download(parsed.objectPath);

  if (dlErr || !blob) {
    throw new Error(`Unable to promote ${kind} image for publication.`);
  }

  const ext = parsed.objectPath.split('.').pop() || 'webp';
  const targetObjectPath = buildStorageObjectPath(resourceId, kind, randomUUID(), ext);
  const bytes = new Uint8Array(await blob.arrayBuffer());

  const { error: upErr } = await supabase.storage
    .from('resource-assets')
    .upload(targetObjectPath, bytes, {
      contentType: blob.type || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      upsert: false,
    });

  if (upErr) {
    throw new Error(`Unable to upload approved ${kind} asset.`);
  }

  return `resource-assets:${targetObjectPath}`;
}

export async function listAdminResources(
  filters: AdminResourceListFilter,
): Promise<AdminResourceListResult> {
  const { supabase } = await requireAdmin();
  const pageSize = [10, 25, 50].includes(Number(filters.pageSize))
    ? Number(filters.pageSize)
    : 10;
  const page = Math.max(1, Number(filters.page) || 1);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  // Summary counts in parallel
  const [allC, pubC, draftC, schedC, archC] = await Promise.all([
    supabase.from('resources').select('id', { count: 'exact', head: true }),
    supabase.from('resources').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('resources').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    supabase.from('resources').select('id', { count: 'exact', head: true }).eq('status', 'scheduled'),
    supabase.from('resources').select('id', { count: 'exact', head: true }).eq('status', 'archived'),
  ]);

  let query = supabase
    .from('resources')
    .select(
      'id, title, slug, tagline, category_id, pricing_model, experience_level, status, is_featured, published_at, updated_at, logo_path, resource_categories(name), resource_links(link_type, is_active, is_verified, affiliate_programs(status, approval_confirmed, commission_enabled))',
      { count: 'exact' },
    );

  if (filters.q?.trim()) {
    const q = filters.q.trim().replace(/[%_,()]/g, ' ');
    query = query.or(`title.ilike.%${q}%,slug.ilike.%${q}%,tagline.ilike.%${q}%`);
  }
  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }
  if (filters.categoryId && filters.categoryId !== 'all') {
    query = query.eq('category_id', filters.categoryId);
  }
  if (filters.pricingModel && filters.pricingModel !== 'all') {
    query = query.eq('pricing_model', filters.pricingModel);
  }
  if (filters.experienceLevel && filters.experienceLevel !== 'all') {
    query = query.eq('experience_level', filters.experienceLevel);
  }
  if (filters.featured === 'true') {
    query = query.eq('is_featured', true);
  } else if (filters.featured === 'false') {
    query = query.eq('is_featured', false);
  }

  switch (filters.sort) {
    case 'created_desc':
      query = query.order('created_at', { ascending: false });
      break;
    case 'updated_asc':
      query = query.order('updated_at', { ascending: true });
      break;
    case 'title_asc':
      query = query.order('title', { ascending: true });
      break;
    case 'title_desc':
      query = query.order('title', { ascending: false });
      break;
    case 'sort_order':
      query = query.order('sort_order', { ascending: true }).order('updated_at', { ascending: false });
      break;
    default:
      query = query.order('updated_at', { ascending: false });
  }

  const { data, count, error } = await query.range(from, to);
  if (error) {
    throw new Error('Unable to load resources.');
  }

  const cfg = getPublicSupabaseConfig();

  const items: AdminResourceListItem[] = (data ?? []).map((row) => {
    const cat = Array.isArray(row.resource_categories)
      ? row.resource_categories[0]
      : row.resource_categories;
    const links = (row.resource_links ?? []) as Array<{
      link_type: string;
      is_active: boolean;
      is_verified: boolean;
      affiliate_programs:
        | { status: string; approval_confirmed: boolean; commission_enabled: boolean }
        | Array<{ status: string; approval_confirmed: boolean; commission_enabled: boolean }>
        | null;
    }>;

    const affLink = links.find((l) => l.link_type === 'affiliate_link');
    let affiliateStatusLabel = 'None';
    if (affLink) {
      const prog = Array.isArray(affLink.affiliate_programs)
        ? affLink.affiliate_programs[0]
        : affLink.affiliate_programs;
      if (
        affLink.is_active &&
        affLink.is_verified &&
        prog?.status === 'active' &&
        prog.approval_confirmed &&
        prog.commission_enabled
      ) {
        affiliateStatusLabel = 'Eligible';
      } else if (prog) {
        affiliateStatusLabel = prog.status.replace(/_/g, ' ');
      } else {
        affiliateStatusLabel = 'Unlinked';
      }
    }

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      tagline: row.tagline,
      categoryId: row.category_id,
      categoryName: cat?.name ?? 'Uncategorized',
      pricingModel: row.pricing_model,
      experienceLevel: row.experience_level,
      status: row.status as AdminResourceListItem['status'],
      isFeatured: row.is_featured,
      publishedAt: row.published_at,
      updatedAt: row.updated_at,
      logoUrl: buildPublicAssetUrl(row.logo_path, cfg?.url),
      affiliateStatusLabel,
    };
  });

  return {
    items,
    total: count ?? 0,
    counts: {
      all: allC.count ?? 0,
      published: pubC.count ?? 0,
      draft: draftC.count ?? 0,
      scheduled: schedC.count ?? 0,
      archived: archC.count ?? 0,
    },
  };
}

export async function getAdminResourceById(
  id: string,
): Promise<AdminResourceRecord | null> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const [logoPreviewUrl, coverPreviewUrl] = await Promise.all([
    resolveEditorImagePreviewUrl(supabase, data.logo_path),
    resolveEditorImagePreviewUrl(supabase, data.cover_image_path),
  ]);

  return {
    row: data,
    logoPreviewUrl,
    coverPreviewUrl,
  };
}

function mapZodIssues(issues: Array<{ path: PropertyKey[]; message: string }>) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? 'form');
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }
  return fieldErrors;
}

export async function createResourceAction(
  payload: unknown,
): Promise<ResourceActionResult> {
  const { supabase, user } = await requireAdminAction();
  const parsed = resourceMutationSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Please review the highlighted fields before saving.',
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const input: ResourceMutationInput = parsed.data;
  const newId = randomUUID();

  let logoPath = input.logo_path;
  let coverPath = input.cover_image_path;

  if (input.status === 'published' || input.status === 'scheduled') {
    try {
      logoPath = await promoteImageIfPublishing(supabase, newId, 'logo', logoPath);
      coverPath = await promoteImageIfPublishing(supabase, newId, 'cover', coverPath);
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to prepare media assets.',
      };
    }
  }

  const { expected_updated_at: _unused, ...dbFields } = input;
  void _unused;

  const { error } = await supabase.from('resources').insert({
    id: newId,
    ...dbFields,
    logo_path: logoPath,
    cover_image_path: coverPath,
    archived_at: input.status === 'archived' ? new Date().toISOString() : null,
    created_by: user.id,
    updated_by: user.id,
  });

  if (error) {
    if (error.code === '23505') {
      return {
        ok: false,
        message: 'A resource with this slug already exists.',
        fieldErrors: { slug: ['Slug must be unique.'] },
      };
    }
    return { ok: false, message: 'Unable to create resource.' };
  }

  revalidateResourcePaths({ slug: input.slug });
  return { ok: true, message: 'Resource created.', id: newId };
}

export async function updateResourceAction(
  id: string,
  payload: unknown,
): Promise<ResourceActionResult> {
  const { supabase, user } = await requireAdminAction();
  const parsed = resourceMutationSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Please review the highlighted fields before saving.',
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const input = parsed.data;

  const { data: existing, error: fetchErr } = await supabase
    .from('resources')
    .select('id, slug, status, updated_at, logo_path, cover_image_path')
    .eq('id', id)
    .maybeSingle();

  if (fetchErr || !existing) {
    return { ok: false, message: 'Resource not found.' };
  }

  if (input.expected_updated_at && existing.updated_at !== input.expected_updated_at) {
    return {
      ok: false,
      conflict: true,
      latestUpdatedAt: existing.updated_at,
      message:
        'This resource was modified in another session. Reload the latest version before saving.',
    };
  }

  let logoPath = input.logo_path;
  let coverPath = input.cover_image_path;

  if (input.status === 'published' || input.status === 'scheduled') {
    try {
      logoPath = await promoteImageIfPublishing(supabase, id, 'logo', logoPath);
      coverPath = await promoteImageIfPublishing(supabase, id, 'cover', coverPath);
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to prepare media assets.',
      };
    }
  }

  const { expected_updated_at: _unused, ...dbFields } = input;
  void _unused;

  const { data: updated, error: updateErr } = await supabase
    .from('resources')
    .update({
      ...dbFields,
      logo_path: logoPath,
      cover_image_path: coverPath,
      archived_at: input.status === 'archived' ? new Date().toISOString() : null,
      updated_by: user.id,
    })
    .eq('id', id)
    .eq('updated_at', existing.updated_at)
    .select('updated_at')
    .maybeSingle();

  if (updateErr) {
    if (updateErr.code === '23505') {
      return {
        ok: false,
        message: 'A resource with this slug already exists.',
        fieldErrors: { slug: ['Slug must be unique.'] },
      };
    }
    return { ok: false, message: 'Unable to update resource.' };
  }

  if (!updated) {
    return {
      ok: false,
      conflict: true,
      message: 'Concurrent modification detected. Please reload before saving.',
    };
  }

  revalidateResourcePaths({ slug: existing.slug });
  if (input.slug !== existing.slug) {
    // Prevent redirect loops if reverting to an older slug
    await supabase
      .from('resource_slug_history')
      .delete()
      .eq('old_slug', input.slug);

    if (existing.status === 'published' || existing.status === 'scheduled') {
      await supabase
        .from('resource_slug_history')
        .upsert(
          { resource_id: id, old_slug: existing.slug },
          { onConflict: 'old_slug' },
        );
    }

    revalidateResourcePaths({ slug: input.slug });
  }

  return {
    ok: true,
    message: 'Resource updated.',
    id,
    latestUpdatedAt: updated.updated_at,
  };
}

export async function transitionResourceStatusAction(
  id: string,
  action: 'publish' | 'unpublish' | 'archive' | 'restore' | 'feature' | 'unfeature',
): Promise<ResourceActionResult> {
  const { supabase, user } = await requireAdminAction();

  const { data: row, error } = await supabase
    .from('resources')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error || !row) {
    return { ok: false, message: 'Resource not found.' };
  }

  const nowIso = new Date().toISOString();
  let patch: Database['public']['Tables']['resources']['Update'] = {
    updated_by: user.id,
  };

  if (action === 'publish') {
    if (!row.tagline || row.tagline.trim().length < 3 || !row.summary || row.summary.trim().length < 10) {
      return {
        ok: false,
        message: 'Edit the resource to add a tagline and summary before publishing.',
      };
    }
    const logoPath = await promoteImageIfPublishing(supabase, id, 'logo', row.logo_path);
    const coverPath = await promoteImageIfPublishing(supabase, id, 'cover', row.cover_image_path);
    patch = {
      ...patch,
      status: 'published',
      published_at: row.published_at ?? nowIso,
      archived_at: null,
      logo_path: logoPath,
      cover_image_path: coverPath,
    };
  } else if (action === 'unpublish' || action === 'restore') {
    patch = {
      ...patch,
      status: 'draft',
      archived_at: null,
    };
  } else if (action === 'archive') {
    patch = {
      ...patch,
      status: 'archived',
      archived_at: nowIso,
      is_featured: false,
    };
  } else if (action === 'feature') {
    patch = { ...patch, is_featured: true };
  } else if (action === 'unfeature') {
    patch = { ...patch, is_featured: false };
  }

  const { error: updErr } = await supabase.from('resources').update(patch).eq('id', id);
  if (updErr) {
    return { ok: false, message: 'Unable to update resource status.' };
  }

  revalidateResourcePaths({ slug: row.slug });
  return { ok: true, message: 'Resource status updated.', id };
}

export async function duplicateResourceAction(
  id: string,
): Promise<ResourceActionResult> {
  const { supabase, user } = await requireAdminAction();

  const { data: source, error } = await supabase
    .from('resources')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error || !source) {
    return { ok: false, message: 'Source resource not found.' };
  }

  const baseSlug = slugifyTitle(`${source.slug}-copy`) || 'resource-copy';
  let candidateSlug = baseSlug;
  for (let i = 2; i <= 20; i++) {
    const { data: clash } = await supabase
      .from('resources')
      .select('id')
      .eq('slug', candidateSlug)
      .maybeSingle();
    if (!clash) break;
    candidateSlug = `${baseSlug}-${i}`.slice(0, 120);
  }

  const newId = randomUUID();
  const { error: insErr } = await supabase.from('resources').insert({
    id: newId,
    title: `${source.title} (Copy)`.slice(0, 160),
    slug: candidateSlug,
    tagline: source.tagline,
    summary: source.summary,
    category_id: source.category_id,
    review_body: source.review_body,
    personal_recommendation: source.personal_recommendation,
    best_for: source.best_for,
    think_twice_if: source.think_twice_if,
    pros: source.pros,
    cons: source.cons,
    key_features: source.key_features,
    practical_use_cases: source.practical_use_cases,
    experience_level: source.experience_level,
    experience_note: source.experience_note,
    pricing_model: source.pricing_model,
    license_type: source.license_type,
    pricing_note: source.pricing_note,
    starting_price: source.starting_price,
    pricing_currency: source.pricing_currency,
    billing_interval: source.billing_interval,
    pricing_checked_at: source.pricing_checked_at,
    logo_path: null,
    logo_alt: null,
    cover_image_path: null,
    cover_image_alt: null,
    status: 'draft',
    published_at: null,
    archived_at: null,
    is_featured: false,
    sort_order: source.sort_order,
    related_blog_slugs: source.related_blog_slugs,
    related_project_slugs: source.related_project_slugs,
    related_service_slugs: source.related_service_slugs,
    seo_title: source.seo_title,
    seo_description: source.seo_description,
    created_by: user.id,
    updated_by: user.id,
  });

  if (insErr) {
    return { ok: false, message: 'Unable to duplicate resource.' };
  }

  revalidateResourcePaths();
  return { ok: true, message: 'Resource duplicated as draft.', id: newId };
}

export async function uploadResourceImageAction(
  formData: FormData,
): Promise<{
  ok: boolean;
  message: string;
  storedPath?: string;
  previewUrl?: string;
}> {
  const { supabase } = await requireAdminAction();
  const file = formData.get('file');
  const kindRaw = String(formData.get('kind') ?? 'logo');
  const resourceIdRaw = String(formData.get('resourceId') ?? 'temp');

  if (!(file instanceof File)) {
    return { ok: false, message: 'No image file provided.' };
  }
  const kind = kindRaw === 'cover' ? 'cover' : 'logo';
  const safeResId = /^[a-zA-Z0-9-]+$/.test(resourceIdRaw) ? resourceIdRaw : 'temp';

  const validated = await validateUploadedResourceImage(file);
  if (!validated.ok) {
    return { ok: false, message: validated.error };
  }

  const objectPath = buildStorageObjectPath(
    safeResId,
    kind,
    randomUUID(),
    validated.data.ext,
  );

  const { error: upErr } = await supabase.storage
    .from('resource-drafts')
    .upload(objectPath, validated.data.bytes, {
      contentType: validated.data.mime,
      upsert: false,
    });

  if (upErr) {
    return { ok: false, message: 'Storage upload failed. Please try again.' };
  }

  const storedPath = `resource-drafts:${objectPath}`;
  const previewUrl = await resolveEditorImagePreviewUrl(supabase, storedPath);

  return {
    ok: true,
    message: 'Image uploaded to private draft staging.',
    storedPath,
    previewUrl: previewUrl ?? undefined,
  };
}
