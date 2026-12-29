'use server';

import { requireAdmin, requireAdminAction } from '@/lib/server/admin-auth';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';
import { revalidateResourcePaths } from '@/lib/resources/revalidate';
import {
  affiliateProgramSchema,
  resourceLinkSchema,
} from '@/lib/affiliates/schema';
import { evaluateAffiliateEligibility } from '@/lib/affiliates/eligibility';
import type { Database } from '@/types/database.generated';

export type AffiliateProgramRow = Database['public']['Tables']['affiliate_programs']['Row'];
export type ResourceLinkRow = Database['public']['Tables']['resource_links']['Row'];

export interface AdminAffiliateListFilter {
  q?: string;
  status?: string;
  network?: string;
  commissionEnabled?: string;
  verified?: string;
  expiringSoon?: string;
  page?: number;
  pageSize?: number;
}

export interface AdminAffiliateListItem extends AffiliateProgramRow {
  linkedResourceCount: number;
}

export interface AdminAffiliateListResult {
  items: AdminAffiliateListItem[];
  total: number;
  affiliateLinksEnabled: boolean;
  summary: {
    total: number;
    active: number;
    pending: number;
    paused: number;
    expiring: number;
  };
}

export interface AffiliateActionResult {
  ok: boolean;
  message: string;
  id?: string;
  fieldErrors?: Record<string, string[]>;
}

export interface AdminResourceLinkWithDiagnostic {
  link: ResourceLinkRow;
  programName: string | null;
  programStatus: string | null;
  diagnostic: string;
}

function mapZodIssues(issues: Array<{ path: PropertyKey[]; message: string }>) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? 'form');
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }
  return fieldErrors;
}

export async function listAffiliatePrograms(
  filters: AdminAffiliateListFilter,
): Promise<AdminAffiliateListResult> {
  const { supabase } = await requireAdmin();
  const { affiliateLinksEnabled } = getResourcesFeatureConfig();

  const pageSize = [10, 25, 50].includes(Number(filters.pageSize))
    ? Number(filters.pageSize)
    : 10;
  const page = Math.max(1, Number(filters.page) || 1);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const soonIso = new Date(Date.now() + 30 * 86_400_000).toISOString();
  const nowIso = new Date().toISOString();

  const [allC, activeC, pendingC, pausedC, expC, linkCounts] = await Promise.all([
    supabase.from('affiliate_programs').select('id', { count: 'exact', head: true }),
    supabase
      .from('affiliate_programs')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active')
      .eq('approval_confirmed', true)
      .eq('commission_enabled', true),
    supabase
      .from('affiliate_programs')
      .select('id', { count: 'exact', head: true })
      .in('status', ['applied', 'pending_approval', 'approved']),
    supabase
      .from('affiliate_programs')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'paused'),
    supabase
      .from('affiliate_programs')
      .select('id', { count: 'exact', head: true })
      .not('expires_at', 'is', null)
      .gt('expires_at', nowIso)
      .lte('expires_at', soonIso),
    supabase
      .from('resource_links')
      .select('affiliate_program_id, resource_id')
      .not('affiliate_program_id', 'is', null),
  ]);

  const countByProg = new Map<string, Set<string>>();
  for (const row of linkCounts.data ?? []) {
    if (!row.affiliate_program_id) continue;
    const set = countByProg.get(row.affiliate_program_id) ?? new Set<string>();
    set.add(row.resource_id);
    countByProg.set(row.affiliate_program_id, set);
  }

  let query = supabase.from('affiliate_programs').select('*', { count: 'exact' });

  if (filters.q?.trim()) {
    const q = filters.q.trim().replace(/[%_,()]/g, ' ');
    query = query.or(`name.ilike.%${q}%,merchant_name.ilike.%${q}%,network.ilike.%${q}%`);
  }
  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }
  if (filters.network && filters.network !== 'all') {
    query = query.eq('network', filters.network);
  }
  if (filters.commissionEnabled === 'true') {
    query = query.eq('commission_enabled', true);
  } else if (filters.commissionEnabled === 'false') {
    query = query.eq('commission_enabled', false);
  }
  if (filters.verified === 'true') {
    query = query.not('last_verified_at', 'is', null);
  } else if (filters.verified === 'false') {
    query = query.is('last_verified_at', null);
  }
  if (filters.expiringSoon === 'true') {
    query = query.not('expires_at', 'is', null).gt('expires_at', nowIso).lte('expires_at', soonIso);
  }

  const { data, count, error } = await query
    .order('updated_at', { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error('Unable to load affiliate programmes.');
  }

  return {
    items: (data ?? []).map((p) => ({
      ...p,
      linkedResourceCount: countByProg.get(p.id)?.size ?? 0,
    })),
    total: count ?? 0,
    affiliateLinksEnabled,
    summary: {
      total: allC.count ?? 0,
      active: activeC.count ?? 0,
      pending: pendingC.count ?? 0,
      paused: pausedC.count ?? 0,
      expiring: expC.count ?? 0,
    },
  };
}

export async function listAllAffiliateProgramOptions(): Promise<
  Array<{ id: string; name: string; merchant_name: string; status: string }>
> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from('affiliate_programs')
    .select('id, name, merchant_name, status')
    .order('name', { ascending: true });
  return data ?? [];
}

export async function getAffiliateProgramById(
  id: string,
): Promise<AffiliateProgramRow | null> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from('affiliate_programs')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error || !data) return null;
  return data;
}

export async function createAffiliateProgramAction(
  payload: unknown,
): Promise<AffiliateActionResult> {
  const { supabase } = await requireAdminAction();
  const parsed = affiliateProgramSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Please correct the highlighted programme fields.',
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const { data, error } = await supabase
    .from('affiliate_programs')
    .insert(parsed.data)
    .select('id')
    .single();

  if (error || !data) {
    return { ok: false, message: 'Unable to create affiliate programme.' };
  }

  revalidateResourcePaths();
  return { ok: true, message: 'Affiliate programme created.', id: data.id };
}

export async function updateAffiliateProgramAction(
  id: string,
  payload: unknown,
): Promise<AffiliateActionResult> {
  const { supabase } = await requireAdminAction();
  const parsed = affiliateProgramSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Please correct the highlighted programme fields.',
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const { error } = await supabase
    .from('affiliate_programs')
    .update(parsed.data)
    .eq('id', id);

  if (error) {
    return { ok: false, message: 'Unable to update affiliate programme.' };
  }

  revalidateResourcePaths();
  return { ok: true, message: 'Affiliate programme updated.', id };
}

export async function toggleAffiliateProgramPauseAction(
  id: string,
  nextStatus: 'paused' | 'active',
): Promise<AffiliateActionResult> {
  const { supabase } = await requireAdminAction();

  const { data: existing } = await supabase
    .from('affiliate_programs')
    .select('approval_confirmed')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    return { ok: false, message: 'Programme not found.' };
  }

  if (nextStatus === 'active' && !existing.approval_confirmed) {
    return {
      ok: false,
      message: 'Programme must be approval-confirmed before activation.',
    };
  }

  const { error } = await supabase
    .from('affiliate_programs')
    .update({
      status: nextStatus,
      ...(nextStatus === 'paused' ? { commission_enabled: false } : {}),
    })
    .eq('id', id);

  if (error) {
    return { ok: false, message: 'Unable to update programme status.' };
  }

  revalidateResourcePaths();
  return {
    ok: true,
    message: nextStatus === 'paused' ? 'Programme paused (official links active).' : 'Programme resumed.',
  };
}

export async function listResourceLinksForAdmin(
  resourceId: string,
): Promise<AdminResourceLinkWithDiagnostic[]> {
  const { supabase } = await requireAdmin();
  const features = getResourcesFeatureConfig();

  const [{ data: resource }, { data: links }] = await Promise.all([
    supabase
      .from('resources')
      .select('id, status, published_at, archived_at, resource_categories(is_active)')
      .eq('id', resourceId)
      .maybeSingle(),
    supabase
      .from('resource_links')
      .select('*, affiliate_programs(*)')
      .eq('resource_id', resourceId)
      .order('sort_order', { ascending: true }),
  ]);

  const cat = resource?.resource_categories
    ? Array.isArray(resource.resource_categories)
      ? resource.resource_categories[0]
      : resource.resource_categories
    : null;

  const resourcePubliclyEligible = Boolean(
    resource &&
      (resource.status === 'published' || resource.status === 'scheduled') &&
      resource.published_at &&
      Date.parse(resource.published_at) <= Date.now() &&
      !resource.archived_at,
  );

  return (links ?? []).map((row) => {
    const prog = row.affiliate_programs
      ? Array.isArray(row.affiliate_programs)
        ? row.affiliate_programs[0]
        : row.affiliate_programs
      : null;

    let diagnostic = row.is_active ? 'ACTIVE_STANDARD_LINK' : 'LINK_INACTIVE';
    if (row.link_type === 'affiliate_link') {
      const evalRes = evaluateAffiliateEligibility(
        {
          id: row.id,
          link_type: row.link_type,
          url: row.url,
          label: row.label,
          is_primary: row.is_primary,
          is_active: row.is_active,
          is_verified: row.is_verified,
          starts_at: row.starts_at,
          expires_at: row.expires_at,
          sort_order: row.sort_order,
          affiliate_program: prog ?? null,
        },
        {
          resourcesEnabled: features.resourcesEnabled,
          affiliateLinksEnabled: features.affiliateLinksEnabled,
          disclosureApproved: true,
          resourcePubliclyEligible,
          categoryActive: Boolean(cat?.is_active),
        },
      );
      diagnostic = evalRes.diagnostic;
    }

    return {
      link: row,
      programName: prog?.name ?? null,
      programStatus: prog?.status ?? null,
      diagnostic,
    };
  });
}

export async function upsertResourceLinkAction(
  linkId: string | null,
  payload: unknown,
): Promise<AffiliateActionResult> {
  const { supabase } = await requireAdminAction();
  const parsed = resourceLinkSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Please correct the highlighted link fields.',
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const input = parsed.data;

  // If setting primary, clear existing primary of same (resource_id, link_type)
  if (input.is_primary) {
    let clearQ = supabase
      .from('resource_links')
      .update({ is_primary: false })
      .eq('resource_id', input.resource_id)
      .eq('link_type', input.link_type);
    if (linkId) clearQ = clearQ.neq('id', linkId);
    await clearQ;
  }

  const dbPayload = {
    ...input,
    verified_at: input.is_verified ? new Date().toISOString() : null,
  };

  if (linkId) {
    const { error } = await supabase
      .from('resource_links')
      .update(dbPayload)
      .eq('id', linkId);
    if (error) return { ok: false, message: 'Unable to update resource link.' };
    revalidateResourcePaths();
    return { ok: true, message: 'Resource link updated.', id: linkId };
  }

  const { data, error } = await supabase
    .from('resource_links')
    .insert(dbPayload)
    .select('id')
    .single();
  if (error || !data) return { ok: false, message: 'Unable to add resource link.' };
  revalidateResourcePaths();
  return { ok: true, message: 'Resource link added.', id: data.id };
}

export async function deleteResourceLinkAction(
  linkId: string,
): Promise<AffiliateActionResult> {
  const { supabase } = await requireAdminAction();
  const { error } = await supabase
    .from('resource_links')
    .delete()
    .eq('id', linkId);

  if (error) {
    return { ok: false, message: 'Unable to delete resource link.' };
  }
  revalidateResourcePaths();
  return { ok: true, message: 'Resource link removed.' };
}
