'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/ui/FormField';
import { upsertOfferAction } from '@/lib/server/admin-offers';

export function OfferEditorForm({
  initial,
  resources,
  programs,
}: {
  initial?: {
    id: string;
    resourceId: string;
    affiliateProgramId: string | null;
    title: string;
    slug: string;
    description: string;
    offerType: string;
    discountType: string;
    discountValue: number | null;
    currency: string | null;
    couponCode: string | null;
    destinationUrl: string;
    redemptionInstructions: string | null;
    terms: string | null;
    termsUrl: string | null;
    eligibility: string | null;
    startsAt: string | null;
    expiresAt: string | null;
    status: string;
    isFeatured: boolean;
  };
  resources: Array<{ id: string; title: string }>;
  programs: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [resourceId, setResourceId] = useState(initial?.resourceId ?? resources[0]?.id ?? '');
  const [affiliateProgramId, setAffiliateProgramId] = useState(initial?.affiliateProgramId ?? '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [offerType, setOfferType] = useState(initial?.offerType ?? 'percentage_discount');
  const [discountType, setDiscountType] = useState(initial?.discountType ?? 'percentage');
  const [discountValue, setDiscountValue] = useState(initial?.discountValue?.toString() ?? '');
  const [currency, setCurrency] = useState(initial?.currency ?? 'USD');
  const [couponCode, setCouponCode] = useState(initial?.couponCode ?? '');
  const [destinationUrl, setDestinationUrl] = useState(initial?.destinationUrl ?? '');
  const [redemptionInstructions, setRedemptionInstructions] = useState(
    initial?.redemptionInstructions ?? '',
  );
  const [terms, setTerms] = useState(initial?.terms ?? '');
  const [termsUrl, setTermsUrl] = useState(initial?.termsUrl ?? '');
  const [eligibility, setEligibility] = useState(initial?.eligibility ?? '');
  const [startsAt, setStartsAt] = useState(initial?.startsAt?.slice(0, 16) ?? '');
  const [expiresAt, setExpiresAt] = useState(initial?.expiresAt?.slice(0, 16) ?? '');
  const [status, setStatus] = useState(initial?.status ?? 'draft');
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const res = await upsertOfferAction(
          {
            resourceId,
            affiliateProgramId: affiliateProgramId || null,
            title,
            slug,
            description,
            offerType,
            discountType,
            discountValue: discountValue ? Number(discountValue) : null,
            currency: discountType === 'fixed' ? currency : null,
            couponCode: couponCode.trim() || null,
            destinationUrl,
            redemptionInstructions: redemptionInstructions || null,
            terms: terms || null,
            termsUrl: termsUrl || null,
            eligibility: eligibility || null,
            startsAt: startsAt ? new Date(startsAt).toISOString() : null,
            expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
            status,
            isFeatured,
          },
          initial?.id,
        );
        router.push(`/admin/offers/${res.id}/edit`);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to save offer.');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5">
      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-3 text-sm text-[var(--color-danger)]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField id="offer-resource" label="Resource" required>
          <select
            id="offer-resource"
            value={resourceId}
            onChange={(e) => setResourceId(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
            required
          >
            {resources.map((r) => (
              <option key={r.id} value={r.id}>{r.title}</option>
            ))}
          </select>
        </FormField>

        <FormField id="offer-prog" label="Affiliate Programme (optional)">
          <select
            id="offer-prog"
            value={affiliateProgramId}
            onChange={(e) => setAffiliateProgramId(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
          >
            <option value="">None (official promo)</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </FormField>

        <FormField id="offer-title" label="Offer title" required>
          <Input id="offer-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </FormField>

        <FormField id="offer-slug" label="Slug" required>
          <Input id="offer-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        </FormField>

        <FormField id="offer-type" label="Offer type">
          <select
            id="offer-type"
            value={offerType}
            onChange={(e) => setOfferType(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
          >
            <option value="percentage_discount">Percentage Discount</option>
            <option value="fixed_discount">Fixed Discount</option>
            <option value="free_trial">Free Trial</option>
            <option value="free_credits">Free Credits</option>
            <option value="extended_trial">Extended Trial</option>
            <option value="student_discount">Student Discount</option>
            <option value="lifetime_deal">Lifetime Deal</option>
            <option value="seasonal_promotion">Seasonal Promotion</option>
            <option value="bundle_offer">Bundle Offer</option>
            <option value="other">Other</option>
          </select>
        </FormField>

        <FormField id="offer-status" label="Status">
          <select
            id="offer-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
          >
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="expired">Expired</option>
            <option value="archived">Archived</option>
          </select>
        </FormField>

        <FormField id="offer-discount-type" label="Discount type">
          <select
            id="offer-discount-type"
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
          >
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed</option>
            <option value="trial">Trial</option>
            <option value="credits">Credits</option>
            <option value="none">None</option>
          </select>
        </FormField>

        <div className="grid grid-cols-2 gap-2">
          <FormField id="offer-val" label="Value">
            <Input
              id="offer-val"
              type="number"
              step="0.01"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
            />
          </FormField>
          <FormField id="offer-cur" label="Currency">
            <Input id="offer-cur" value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} maxLength={3} />
          </FormField>
        </div>

        <FormField id="offer-coupon" label="Coupon code (optional)">
          <Input id="offer-coupon" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} />
        </FormField>

        <FormField id="offer-dest" label="Destination HTTPS URL" required>
          <Input id="offer-dest" type="url" value={destinationUrl} onChange={(e) => setDestinationUrl(e.target.value)} required />
        </FormField>

        <FormField id="offer-starts" label="Starts at (UTC)">
          <Input id="offer-starts" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
        </FormField>

        <FormField id="offer-expires" label="Expires at (UTC)">
          <Input id="offer-expires" type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
        </FormField>

        <div className="md:col-span-2">
          <FormField id="offer-desc" label="Description">
            <textarea
              id="offer-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] p-3 text-sm"
            />
          </FormField>
        </div>

        <FormField id="offer-elig" label="Eligibility">
          <Input id="offer-elig" value={eligibility} onChange={(e) => setEligibility(e.target.value)} />
        </FormField>

        <FormField id="offer-terms-url" label="Terms URL (optional)">
          <Input id="offer-terms-url" type="url" value={termsUrl} onChange={(e) => setTermsUrl(e.target.value)} />
        </FormField>

        <FormField id="offer-redemption" label="Redemption instructions">
          <Input id="offer-redemption" value={redemptionInstructions} onChange={(e) => setRedemptionInstructions(e.target.value)} />
        </FormField>

        <FormField id="offer-terms" label="Terms summary">
          <Input id="offer-terms" value={terms} onChange={(e) => setTerms(e.target.value)} />
        </FormField>
      </div>

      <div className="flex items-center justify-between pt-2">
        <label className="flex items-center gap-2 text-sm text-[var(--color-charcoal)]">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-primary)]"
          />
          Feature offer
        </label>
        <Button type="submit" variant="primary" isLoading={isPending}>
          {initial?.id ? 'Save Offer' : 'Create Offer'}
        </Button>
      </div>
    </form>
  );
}
