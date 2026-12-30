import { notFound } from 'next/navigation';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { OfferEditorForm } from '@/components/admin/offers/OfferEditorForm';
import { requireAdmin } from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function EditAdminOfferPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: offer }, { data: resources }, { data: programs }] = await Promise.all([
    supabase.from('resource_offers').select('*').eq('id', id).maybeSingle(),
    supabase.from('resources').select('id, title').order('title', { ascending: true }),
    supabase.from('affiliate_programs').select('id, name').order('name', { ascending: true }),
  ]);

  if (!offer) notFound();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Edit Offer: ${offer.title}`}
        description="Update promotional terms, coupon code, schedule, or status."
      />
      <OfferEditorForm
        initial={{
          id: offer.id,
          resourceId: offer.resource_id,
          affiliateProgramId: offer.affiliate_program_id,
          title: offer.title,
          slug: offer.slug,
          description: offer.description,
          offerType: offer.offer_type,
          discountType: offer.discount_type,
          discountValue: offer.discount_value,
          currency: offer.currency,
          couponCode: offer.coupon_code,
          destinationUrl: offer.destination_url,
          redemptionInstructions: offer.redemption_instructions,
          terms: offer.terms,
          termsUrl: offer.terms_url,
          eligibility: offer.eligibility,
          startsAt: offer.starts_at,
          expiresAt: offer.expires_at,
          status: offer.status,
          isFeatured: offer.is_featured,
        }}
        resources={resources ?? []}
        programs={programs ?? []}
      />
    </div>
  );
}
