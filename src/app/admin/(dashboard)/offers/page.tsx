import Link from 'next/link';
import { Plus, Tags } from 'lucide-react';
import { OfferRowActions } from '@/components/admin/offers/OfferRowActions';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StatePanel } from '@/components/ui/StatePanel';
import { requireAdmin } from '@/lib/server/admin-auth';
import { listAdminOffers } from '@/lib/server/admin-offers';

export const dynamic = 'force-dynamic';

export default async function AdminOffersPage() {
  await requireAdmin();
  const offers = await listAdminOffers();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Offers & Coupons"
        description="Verified promotional discounts, trials, free credits, and coupon codes."
        actions={
          <ButtonLink href="/admin/offers/new" variant="primary" size="md">
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Offer
          </ButtonLink>
        }
      />

      {offers.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No offers configured"
          description="Add verified discounts, extended trials, or coupon codes linked to published resources."
          action={
            <ButtonLink href="/admin/offers/new" variant="primary" size="md">
              Create Offer
            </ButtonLink>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
          <table className="min-w-full divide-y divide-[var(--color-border)] text-sm">
            <thead className="bg-[var(--color-soft-white)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-4 py-3">Offer</th>
                <th className="px-4 py-3">Resource</th>
                <th className="px-4 py-3">Coupon</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Expires</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {offers.map((o) => (
                <tr key={o.id} className="hover:bg-[var(--color-soft-white)]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-medium text-[var(--color-charcoal)]">
                      <Tags className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                      <span>{o.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-slate)]">{o.resourceTitle}</td>
                  <td className="px-4 py-3 font-mono text-xs">{o.couponCode ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={o.status === 'active' ? 'success' : 'neutral'}>{o.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-muted)]">
                    {o.expiresAt ? new Date(o.expiresAt).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : 'No expiry'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/offers/${o.id}/edit`}
                        className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                      >
                        Edit
                      </Link>
                      <OfferRowActions id={o.id} status={o.status} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
