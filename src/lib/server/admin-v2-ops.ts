'use server';

import 'server-only';
import { revalidatePath } from 'next/cache';
import { requireAdminAction } from '@/lib/server/admin-auth';
import { campaignInputSchema } from '@/lib/resources/v2-validation';
import { validateSafePublicHttpsUrl } from '@/lib/security/safe-url';
import { AppError } from '@/lib/errors';

export async function listAdminCampaigns() {
  const { supabase } = await requireAdminAction();
  const { data, error } = await supabase
    .from('resource_campaigns')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new AppError('INTERNAL_ERROR', error.message, 500);
  return data ?? [];
}

export async function createCampaignAction(input: Record<string, unknown>) {
  const { supabase } = await requireAdminAction();
  const parsed = campaignInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid campaign.',
      400,
    );
  }
  const d = parsed.data;
  const { data, error } = await supabase
    .from('resource_campaigns')
    .insert({
      name: d.name,
      slug: d.slug,
      resource_id: d.resourceId || null,
      collection_id: d.collectionId || null,
      offer_id: d.offerId || null,
      utm_source: d.utmSource,
      utm_medium: d.utmMedium,
      utm_campaign: d.utmCampaign,
      utm_content: d.utmContent || null,
      utm_term: d.utmTerm || null,
      destination_path: d.destinationPath,
      status: d.status,
      notes: d.notes || null,
    })
    .select('id, slug')
    .single();
  if (error) throw new AppError('VALIDATION_ERROR', error.message, 400);
  revalidatePath('/admin/campaigns');
  return data;
}

export async function setCampaignStatusAction(
  campaignId: string,
  status: 'active' | 'paused' | 'archived',
) {
  const { supabase, user } = await requireAdminAction();
  const { data, error } = await supabase
    .from('resource_campaigns')
    .update({ status })
    .eq('id', campaignId)
    .select('id, status')
    .single();
  if (error || !data) throw new AppError('VALIDATION_ERROR', error?.message ?? 'Update failed.', 400);

  await supabase.from('admin_audit_logs').insert({
    admin_user_id: user.id,
    action: `campaign_status_${status}`,
    entity_type: 'resource_campaign',
    entity_id: campaignId,
    metadata: { status },
  });

  revalidatePath('/admin/campaigns');
  return data;
}

export async function listLinkHealthData() {
  const { supabase } = await requireAdminAction();
  const [{ data: links, error: lErr }, { data: checks, error: cErr }] = await Promise.all([
    supabase
      .from('resource_links')
      .select('id, resource_id, link_type, url, label, is_active, resources(title, slug)')
      .neq('link_type', 'affiliate_link')
      .order('created_at', { ascending: false }),
    supabase
      .from('resource_link_health_checks')
      .select('*')
      .order('checked_at', { ascending: false })
      .limit(200),
  ]);
  if (lErr) throw new AppError('INTERNAL_ERROR', lErr.message, 500);
  if (cErr) throw new AppError('INTERNAL_ERROR', cErr.message, 500);

  const latestByLink = new Map<string, (typeof checks)[number]>();
  for (const c of checks ?? []) {
    if (!latestByLink.has(c.resource_link_id)) {
      latestByLink.set(c.resource_link_id, c);
    }
  }

  return (links ?? []).map((l) => ({
    id: l.id,
    resourceId: l.resource_id,
    resourceTitle: (l.resources as { title?: string } | null)?.title ?? 'Unknown',
    resourceSlug: (l.resources as { slug?: string } | null)?.slug ?? '',
    linkType: l.link_type,
    url: l.url,
    label: l.label,
    isActive: l.is_active,
    latestCheck: latestByLink.get(l.id) ?? null,
  }));
}

export async function checkSingleLinkHealthAction(resourceLinkId: string) {
  const { supabase } = await requireAdminAction();
  const { data: link, error } = await supabase
    .from('resource_links')
    .select('id, url, link_type')
    .eq('id', resourceLinkId)
    .single();
  if (error || !link) throw new AppError('NOT_FOUND', 'Link not found.', 404);
  if (link.link_type === 'affiliate_link') {
    throw new AppError('VALIDATION_ERROR', 'Affiliate tracking links are excluded from automated health probing.', 400);
  }

  let result: 'healthy' | 'redirected' | 'broken' | 'timeout' | 'blocked' = 'broken';
  let httpStatus: number | null = null;
  let failureReason: string | null = null;
  const started = performance.now();

  try {
    const safeUrl = await validateSafePublicHttpsUrl(link.url);
    const res = await fetch(safeUrl.toString(), {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'ARRRY-LinkHealthCheck/1.0' },
    });
    httpStatus = res.status;
    if (res.status >= 200 && res.status < 300) {
      result = 'healthy';
    } else if (res.status >= 300 && res.status < 400) {
      result = 'redirected';
    } else if (res.status === 403 || res.status === 405 || res.status === 429) {
      result = 'blocked';
    } else {
      result = 'broken';
      failureReason = `HTTP ${res.status}`;
    }
  } catch (err) {
    result = err instanceof Error && err.name === 'TimeoutError' ? 'timeout' : 'broken';
    failureReason = err instanceof Error ? err.message.slice(0, 200) : 'Request failed';
  }

  const elapsedMs = Math.max(0, Math.round(performance.now() - started));
  const { data: prev } = await supabase
    .from('resource_link_health_checks')
    .select('consecutive_failures')
    .eq('resource_link_id', resourceLinkId)
    .order('checked_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const consecutiveFailures =
    result === 'healthy' || result === 'redirected'
      ? 0
      : (prev?.consecutive_failures ?? 0) + 1;

  await supabase.from('resource_link_health_checks').insert({
    resource_link_id: resourceLinkId,
    result,
    http_status: httpStatus,
    response_time_ms: elapsedMs,
    failure_reason: failureReason,
    consecutive_failures: consecutiveFailures,
  });

  revalidatePath('/admin/link-health');
  return { result, httpStatus, elapsedMs };
}

export async function getAdminSettingsAndLogs(limit = 100) {
  const { supabase } = await requireAdminAction();
  const [{ data: settings }, { data: logs }] = await Promise.all([
    supabase.from('resource_settings').select('*').eq('id', 1).maybeSingle(),
    supabase
      .from('admin_audit_logs')
      .select('id, action, entity_type, entity_id, metadata, created_at')
      .order('created_at', { ascending: false })
      .limit(limit),
  ]);
  return { settings, logs: logs ?? [] };
}

export async function updateResourceSettingsAction(input: {
  defaultReportingCurrency: string;
  ownerTimezone: string;
  reviewIntervalDays: number;
  analyticsRetentionDays: number;
  offerExpiryReminderDays: number;
  defaultListingSort: 'recommended' | 'recent' | 'updated' | 'alpha';
  disclosureSummary: string;
  linkHealthCheckIntervalHours: number;
}) {
  const { supabase } = await requireAdminAction();
  const { error } = await supabase
    .from('resource_settings')
    .update({
      default_reporting_currency: input.defaultReportingCurrency.toUpperCase(),
      owner_timezone: input.ownerTimezone,
      review_interval_days: input.reviewIntervalDays,
      analytics_retention_days: input.analyticsRetentionDays,
      offer_expiry_reminder_days: input.offerExpiryReminderDays,
      default_listing_sort: input.defaultListingSort,
      disclosure_summary: input.disclosureSummary,
      link_health_check_interval_hours: input.linkHealthCheckIntervalHours,
    })
    .eq('id', 1);
  if (error) throw new AppError('VALIDATION_ERROR', error.message, 400);
  revalidatePath('/admin/settings');
  return { ok: true };
}
