import Link from 'next/link';
import type { Metadata } from 'next';
import { CouponCard } from '@/components/resources/CouponCard';
import { StatePanel } from '@/components/ui/StatePanel';
import { listPublicOffers } from '@/lib/server/public-v2';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Verified Developer Offers & Deals | ARRRY',
  description: 'Active discounts, free credits, and verified promotional offers on developer tools.',
  alternates: { canonical: 'https://arrry.in/resources/offers' },
};

export default async function PublicOffersPage() {
  const offers = await listPublicOffers();
  const { analyticsEnabled } = getResourcesFeatureConfig();

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--color-muted)]">
        <Link href="/" className="hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/resources" className="hover:underline">Resources</Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--color-charcoal)]">Offers</span>
      </nav>

      <header className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-charcoal)] sm:text-4xl">
          Verified Offers &amp; Deals
        </h1>
        <p className="mt-3 text-base text-[var(--color-slate)]">
          Verified promotional credits, extended trials, and active discounts.
        </p>
      </header>

      {offers.length === 0 ? (
        <div className="mt-10">
          <StatePanel
            variant="empty"
            title="No active offers right now"
            description="Only verified, currently active promotional offers are listed here."
          />
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {offers.map((o) => (
            <div key={o.id} className="space-y-2">
              <CouponCard
                productName={o.resourceTitle}
                offerTitle={o.title}
                couponCode={o.couponCode}
                destinationUrl={o.destinationUrl}
                redemptionInstructions={o.redemptionInstructions}
                expiresAt={o.expiresAt}
                isAffiliateEligible={o.isAffiliateEligible}
                offerId={o.id}
                resourceId={o.resourceId}
                analyticsEnabled={analyticsEnabled}
              />
              <Link
                href={`/resources/offers/${o.slug}`}
                className="inline-block text-xs font-medium text-[var(--color-primary)] hover:underline"
              >
                View offer terms &amp; details →
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
