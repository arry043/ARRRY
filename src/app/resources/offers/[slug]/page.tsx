import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CouponCard } from '@/components/resources/CouponCard';
import { EngagementViewTracker } from '@/components/resources/EngagementViewTracker';
import { getPublicOfferBySlug } from '@/lib/server/public-v2';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const offer = await getPublicOfferBySlug(slug);
  if (!offer) return { title: 'Offer Not Found | ARRRY' };

  return {
    title: `${offer.title} — ${offer.resourceTitle} | ARRRY`,
    description: offer.description || `Verified promotional offer for ${offer.resourceTitle}.`,
    alternates: { canonical: `https://arrry.in/resources/offers/${offer.slug}` },
  };
}

export default async function PublicOfferDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const offer = await getPublicOfferBySlug(slug);
  if (!offer) notFound();
  const { analyticsEnabled } = getResourcesFeatureConfig();

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <EngagementViewTracker
        eventType="offer_view"
        entityId={offer.id}
        resourceId={offer.resourceId}
        analyticsEnabled={analyticsEnabled}
      />
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-muted)]">
        <Link href="/" className="hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/resources" className="hover:underline">Resources</Link>
        <span className="mx-2">/</span>
        <Link href="/resources/offers" className="hover:underline">Offers</Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--color-charcoal)]">{offer.title}</span>
      </nav>

      <CouponCard
        productName={offer.resourceTitle}
        offerTitle={offer.title}
        couponCode={offer.couponCode}
        destinationUrl={offer.destinationUrl}
        redemptionInstructions={offer.redemptionInstructions}
        expiresAt={offer.expiresAt}
        isAffiliateEligible={offer.isAffiliateEligible}
        offerId={offer.id}
        resourceId={offer.resourceId}
        analyticsEnabled={analyticsEnabled}
      />

      <section className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 text-sm text-[var(--color-slate)]">
        {offer.description && <p>{offer.description}</p>}
        {offer.eligibility && (
          <p>
            <strong className="text-[var(--color-charcoal)]">Eligibility:</strong> {offer.eligibility}
          </p>
        )}
        {offer.terms && (
          <p>
            <strong className="text-[var(--color-charcoal)]">Terms:</strong> {offer.terms}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[var(--color-muted)]">
          <Link href={`/resources/${offer.resourceSlug}`} className="text-[var(--color-primary)] underline">
            Read full {offer.resourceTitle} review
          </Link>
          {offer.termsUrl && (
            <a href={offer.termsUrl} target="_blank" rel="noopener noreferrer" className="underline">
              Official offer terms
            </a>
          )}
        </div>
      </section>
    </main>
  );
}
