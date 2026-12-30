'use server';

import 'server-only';
import { revalidatePath } from 'next/cache';
import { requireAdminAction } from '@/lib/server/admin-auth';
import { offerInputSchema } from '@/lib/resources/v2-validation';
import { AppError } from '@/lib/errors';

export interface AdminOfferRow {
  id: string;
  resourceId: string;
  resourceTitle: string;
  affiliateProgramId: string | null;
  slug: string;
  title: string;
  offerType: string;
  discountType: string;
  discountValue: number | null;
  currency: string | null;
  couponCode: string | null;
  destinationUrl: string;
  status: string;
  startsAt: string | null;
  expiresAt: string | null;
  isFeatured: boolean;
  lastVerifiedAt: string | null;
  updatedAt: string;
}

export async function listAdminOffers(): Promise<AdminOfferRow[]> {
  const { supabase } = await requireAdminAction();
  const { data, error } = await supabase
    .from('resource_offers')
    .select('*, resources(title)')
    .order('updated_at', { ascending: false });

  if (error) {
    throw new AppError('INTERNAL_ERROR', `Failed to load offers: ${error.message}`, 500);
  }

  return (data ?? []).map((o) => {
    const resObj = o.resources as { title?: string } | null;
    return {
      id: o.id,
      resourceId: o.resource_id,
      resourceTitle: resObj?.title ?? 'Unknown resource',
      affiliateProgramId: o.affiliate_program_id,
      slug: o.slug,
      title: o.title,
      offerType: o.offer_type,
      discountType: o.discount_type,
      discountValue: o.discount_value,
      currency: o.currency,
      couponCode: o.coupon_code,
      destinationUrl: o.destination_url,
      status: o.status,
      startsAt: o.starts_at,
      expiresAt: o.expires_at,
      isFeatured: o.is_featured,
      lastVerifiedAt: o.last_verified_at,
      updatedAt: o.updated_at,
    };
  });
}

export async function upsertOfferAction(
  input: Record<string, unknown>,
  offerId?: string,
) {
  const { supabase } = await requireAdminAction();
  const parsed = offerInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid offer payload.',
      400,
    );
  }

  const d = parsed.data;
  const payload = {
    resource_id: d.resourceId,
    affiliate_program_id: d.affiliateProgramId || null,
    title: d.title,
    slug: d.slug,
    description: d.description,
    offer_type: d.offerType,
    discount_type: d.discountType,
    discount_value: d.discountValue ?? null,
    currency: d.currency || null,
    coupon_code: d.couponCode || null,
    destination_url: d.destinationUrl,
    redemption_instructions: d.redemptionInstructions || null,
    terms: d.terms || null,
    terms_url: d.termsUrl || null,
    eligibility: d.eligibility || null,
    starts_at: d.startsAt || null,
    expires_at: d.expiresAt || null,
    status: d.status,
    is_featured: d.isFeatured,
    last_verified_at: new Date().toISOString(),
  };

  if (offerId) {
    const { data, error } = await supabase
      .from('resource_offers')
      .update(payload)
      .eq('id', offerId)
      .select('id, slug')
      .single();
    if (error) throw new AppError('VALIDATION_ERROR', error.message, 400);
    revalidatePath('/resources/offers');
    revalidatePath(`/resources/offers/${data.slug}`);
    revalidatePath('/admin/offers');
    return data;
  }

  const { data, error } = await supabase
    .from('resource_offers')
    .insert(payload)
    .select('id, slug')
    .single();
  if (error) throw new AppError('VALIDATION_ERROR', error.message, 400);
  revalidatePath('/resources/offers');
  revalidatePath('/admin/offers');
  return data;
}

export async function setOfferStatusAction(
  offerId: string,
  status: 'draft' | 'active' | 'paused' | 'expired' | 'archived',
) {
  const { supabase, user } = await requireAdminAction();
  const { data, error } = await supabase
    .from('resource_offers')
    .update({ status })
    .eq('id', offerId)
    .select('id, slug, status')
    .single();

  if (error || !data) throw new AppError('VALIDATION_ERROR', error?.message ?? 'Update failed.', 400);

  await supabase.from('admin_audit_logs').insert({
    admin_user_id: user.id,
    action: `offer_status_${status}`,
    entity_type: 'resource_offer',
    entity_id: offerId,
    metadata: { status },
  });

  revalidatePath('/admin/offers');
  revalidatePath('/resources/offers');
  revalidatePath(`/resources/offers/${data.slug}`);
  return data;
}

export async function duplicateOfferAction(offerId: string) {
  const { supabase, user } = await requireAdminAction();
  const { data: src, error: srcErr } = await supabase
    .from('resource_offers')
    .select('*')
    .eq('id', offerId)
    .single();

  if (srcErr || !src) throw new AppError('NOT_FOUND', 'Offer not found.', 404);

  const suffix = Date.now().toString(36).slice(-4);
  const { data: copy, error: copyErr } = await supabase
    .from('resource_offers')
    .insert({
      resource_id: src.resource_id,
      affiliate_program_id: src.affiliate_program_id,
      title: `${src.title} (Copy)`,
      slug: `${src.slug}-copy-${suffix}`,
      description: src.description,
      offer_type: src.offer_type,
      discount_type: src.discount_type,
      discount_value: src.discount_value,
      currency: src.currency,
      coupon_code: src.coupon_code,
      destination_url: src.destination_url,
      redemption_instructions: src.redemption_instructions,
      terms: src.terms,
      terms_url: src.terms_url,
      eligibility: src.eligibility,
      starts_at: src.starts_at,
      expires_at: src.expires_at,
      status: 'draft',
      is_featured: false,
      last_verified_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (copyErr || !copy) throw new AppError('VALIDATION_ERROR', copyErr?.message ?? 'Duplicate failed.', 400);

  await supabase.from('admin_audit_logs').insert({
    admin_user_id: user.id,
    action: 'offer_duplicated',
    entity_type: 'resource_offer',
    entity_id: copy.id,
    metadata: { source_id: offerId },
  });

  revalidatePath('/admin/offers');
  return copy;
}
