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
