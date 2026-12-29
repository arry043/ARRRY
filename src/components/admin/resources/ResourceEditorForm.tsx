'use client';

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Eye,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Database } from '@/types/database.generated';
import type { RelatedContentOption } from '@/lib/content/related-content-options';
import {
  BILLING_INTERVALS,
  BILLING_INTERVAL_LABELS,
  EXPERIENCE_LABELS,
  EXPERIENCE_LEVELS,
  PRICING_LABELS,
  PRICING_MODELS,
  istLocalInputToUtcIso,
  slugifyTitle,
  utcIsoToIstLocalInput,
} from '@/lib/resources/schema';
import {
  createResourceAction,
  updateResourceAction,
  uploadResourceImageAction,
} from '@/lib/server/admin-resources';
import { SafeMarkdown } from '@/components/resources/SafeMarkdown';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { StatusBadge, type ResourceStatus } from '@/components/admin/ui/StatusBadge';
import { useToast } from '@/components/admin/ui/Toast';

type ResourceRow = Database['public']['Tables']['resources']['Row'];

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

function arrayToLines(arr: string[] | null | undefined): string {
  return (arr ?? []).join('\n');
}

export interface ResourceEditorFormProps {
  mode: 'create' | 'edit';
  initialRow?: ResourceRow;
  initialLogoPreviewUrl?: string | null;
  initialCoverPreviewUrl?: string | null;
  categories: readonly { id: string; name: string; is_active: boolean }[];
  relatedOptions: {
    blogs: RelatedContentOption[];
    projects: RelatedContentOption[];
    services: RelatedContentOption[];
  };
  linkManagerSlot?: React.ReactNode;
}

export function ResourceEditorForm({
  mode,
  initialRow,
  initialLogoPreviewUrl = null,
  initialCoverPreviewUrl = null,
  categories,
  relatedOptions,
  linkManagerSlot,
}: ResourceEditorFormProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  // Basic
  const [title, setTitle] = useState(initialRow?.title ?? '');
  const [slug, setSlug] = useState(initialRow?.slug ?? '');
  const [slugManual, setSlugManual] = useState(mode === 'edit');
  const [tagline, setTagline] = useState(initialRow?.tagline ?? '');
  const [summary, setSummary] = useState(initialRow?.summary ?? '');
  const [categoryId, setCategoryId] = useState(
    initialRow?.category_id ?? categories[0]?.id ?? '',
  );
  const [isFeatured, setIsFeatured] = useState(initialRow?.is_featured ?? false);
  const [sortOrder, setSortOrder] = useState(String(initialRow?.sort_order ?? 100));

  // Editorial
  const [reviewBody, setReviewBody] = useState(initialRow?.review_body ?? '');
  const [reviewTab, setReviewTab] = useState<'write' | 'preview'>('write');
  const [personalRecommendation, setPersonalRecommendation] = useState(
    initialRow?.personal_recommendation ?? '',
  );
  const [bestForText, setBestForText] = useState(arrayToLines(initialRow?.best_for));
  const [thinkTwiceText, setThinkTwiceText] = useState(
    arrayToLines(initialRow?.think_twice_if),
  );
  const [keyFeaturesText, setKeyFeaturesText] = useState(
    arrayToLines(initialRow?.key_features),
  );
  const [prosText, setProsText] = useState(arrayToLines(initialRow?.pros));
  const [consText, setConsText] = useState(arrayToLines(initialRow?.cons));
  const [useCasesText, setUseCasesText] = useState(
    arrayToLines(initialRow?.practical_use_cases),
  );

  // Experience
  const [experienceLevel, setExperienceLevel] = useState<string>(
    initialRow?.experience_level ?? 'currently_exploring',
  );
  const [experienceNote, setExperienceNote] = useState(
    initialRow?.experience_note ?? '',
  );

  // Pricing & Licensing
  const [pricingModel, setPricingModel] = useState<string>(
    initialRow?.pricing_model ?? 'freemium',
  );
  const [startingPrice, setStartingPrice] = useState(
    initialRow?.starting_price !== null && initialRow?.starting_price !== undefined
      ? String(initialRow.starting_price)
      : '',
  );
  const [pricingCurrency, setPricingCurrency] = useState(
    initialRow?.pricing_currency ?? '',
  );
  const [billingInterval, setBillingInterval] = useState(
    initialRow?.billing_interval ?? '',
  );
  const [licenseType, setLicenseType] = useState(initialRow?.license_type ?? '');
  const [pricingNote, setPricingNote] = useState(initialRow?.pricing_note ?? '');
  const [pricingCheckedIst, setPricingCheckedIst] = useState(
    utcIsoToIstLocalInput(initialRow?.pricing_checked_at),
  );

  // Media
  const [logoPath, setLogoPath] = useState<string | null>(
    initialRow?.logo_path ?? null,
  );
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(
    initialLogoPreviewUrl,
  );
  const [logoAlt, setLogoAlt] = useState(initialRow?.logo_alt ?? '');
  const [coverPath, setCoverPath] = useState<string | null>(
    initialRow?.cover_image_path ?? null,
  );
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(
    initialCoverPreviewUrl,
  );
  const [coverAlt, setCoverAlt] = useState(initialRow?.cover_image_alt ?? '');
  const [uploadingKind, setUploadingKind] = useState<'logo' | 'cover' | null>(null);

  // Related Content (Phase-11)
  const [relatedBlogSlugs, setRelatedBlogSlugs] = useState<string[]>(
    initialRow?.related_blog_slugs ?? [],
  );
  const [relatedProjectSlugs, setRelatedProjectSlugs] = useState<string[]>(
    initialRow?.related_project_slugs ?? [],
  );
  const [relatedServiceSlugs, setRelatedServiceSlugs] = useState<string[]>(
    initialRow?.related_service_slugs ?? [],
  );
  const [relatedFilter, setRelatedFilter] = useState('');

  // SEO
  const [seoTitle, setSeoTitle] = useState(initialRow?.seo_title ?? '');
  const [seoDescription, setSeoDescription] = useState(
    initialRow?.seo_description ?? '',
  );

  // Publication & Concurrency
  const [status, setStatus] = useState<ResourceStatus>(
    (initialRow?.status as ResourceStatus) ?? 'draft',
  );
  const [publishedIst, setPublishedIst] = useState(
    utcIsoToIstLocalInput(initialRow?.published_at),
  );
  const [expectedUpdatedAt, setExpectedUpdatedAt] = useState(
    initialRow?.updated_at ?? '',
  );

  const [dirty, setDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);

  const markDirty = () => {
    if (!dirty) setDirty(true);
  };

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const submitWithStatus = useCallback(
    (targetStatus: ResourceStatus) => {
      setConflictMessage(null);
      setFieldErrors({});

      let resolvedPublishedAt = istLocalInputToUtcIso(publishedIst);
      if (targetStatus === 'published' && !resolvedPublishedAt) {
        resolvedPublishedAt = new Date().toISOString();
      }

      const payload = {
        title,
        slug,
        tagline,
        summary,
        category_id: categoryId,
        review_body: reviewBody,
        personal_recommendation: personalRecommendation,
        best_for: linesToArray(bestForText),
        think_twice_if: linesToArray(thinkTwiceText),
        key_features: linesToArray(keyFeaturesText),
        pros: linesToArray(prosText),
        cons: linesToArray(consText),
        practical_use_cases: linesToArray(useCasesText),
        experience_level: experienceLevel,
        experience_note: experienceNote,
        pricing_model: pricingModel,
        starting_price: startingPrice,
        pricing_currency: pricingCurrency,
        billing_interval: billingInterval || null,
        license_type: licenseType,
        pricing_note: pricingNote,
        pricing_checked_at: istLocalInputToUtcIso(pricingCheckedIst),
        last_reviewed_at:
          targetStatus === 'published'
            ? initialRow?.last_reviewed_at ?? new Date().toISOString()
            : initialRow?.last_reviewed_at ?? null,
        logo_path: logoPath,
        logo_alt: logoAlt,
        cover_image_path: coverPath,
        cover_image_alt: coverAlt,
        status: targetStatus,
        published_at: resolvedPublishedAt,
        is_featured: isFeatured,
        sort_order: Number(sortOrder) || 100,
        related_blog_slugs: relatedBlogSlugs,
        related_project_slugs: relatedProjectSlugs,
        related_service_slugs: relatedServiceSlugs,
        seo_title: seoTitle,
        seo_description: seoDescription,
        expected_updated_at: expectedUpdatedAt || undefined,
      };

      startTransition(async () => {
        const res =
          mode === 'create'
            ? await createResourceAction(payload)
            : await updateResourceAction(initialRow!.id, payload);

        if (!res.ok) {
          if (res.conflict) {
            setConflictMessage(res.message);
          }
          if (res.fieldErrors) {
            setFieldErrors(res.fieldErrors);
            const firstKey = Object.keys(res.fieldErrors)[0];
            if (firstKey && formRef.current) {
              const targetEl = formRef.current.querySelector<HTMLElement>(
                `[data-field="${firstKey}"]`,
              );
              targetEl?.focus();
            }
          }
          pushToast({ variant: 'error', title: res.message });
          return;
        }

        setDirty(false);
        setStatus(targetStatus);
        if (res.latestUpdatedAt) {
          setExpectedUpdatedAt(res.latestUpdatedAt);
        }
        pushToast({ variant: 'success', title: res.message });

        if (mode === 'create' && res.id) {
          router.push(`/admin/resources/${res.id}/edit`);
        } else {
          router.refresh();
        }
      });
    },
    [
      bestForText,
      billingInterval,
      categoryId,
      consText,
      coverAlt,
      coverPath,
      expectedUpdatedAt,
      experienceLevel,
      experienceNote,
      initialRow,
      isFeatured,
      keyFeaturesText,
      licenseType,
      logoAlt,
      logoPath,
      mode,
      personalRecommendation,
      pricingCheckedIst,
      pricingCurrency,
      pricingModel,
      pricingNote,
      prosText,
      publishedIst,
      pushToast,
      relatedBlogSlugs,
      relatedProjectSlugs,
      relatedServiceSlugs,
      reviewBody,
      router,
      seoDescription,
      seoTitle,
      slug,
      sortOrder,
      startingPrice,
      summary,
      tagline,
      thinkTwiceText,
      title,
      useCasesText,
    ],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!isPending) submitWithStatus(status);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPending, status, submitWithStatus]);

  async function handleImageFile(kind: 'logo' | 'cover', file: File | undefined) {
    if (!file) return;
    setUploadingKind(kind);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('kind', kind);
    fd.append('resourceId', initialRow?.id ?? 'new');

    const res = await uploadResourceImageAction(fd);
    setUploadingKind(null);

    if (!res.ok || !res.storedPath) {
      pushToast({ variant: 'error', title: res.message });
      return;
    }

    markDirty();
    if (kind === 'logo') {
      setLogoPath(res.storedPath);
      setLogoPreviewUrl(res.previewUrl ?? null);
    } else {
      setCoverPath(res.storedPath);
      setCoverPreviewUrl(res.previewUrl ?? null);
    }
    pushToast({ variant: 'success', title: res.message });
  }

  function toggleRelated(
    list: string[],
    setList: (next: string[]) => void,
    itemSlug: string,
  ) {
    markDirty();
    if (list.includes(itemSlug)) {
      setList(list.filter((s) => s !== itemSlug));
    } else {
      setList([...list, itemSlug]);
    }
  }

  const pricingAgeDays = pricingCheckedIst
    ? Math.floor((Date.now() - Date.parse(istLocalInputToUtcIso(pricingCheckedIst) ?? '')) / 86_400_000)
    : null;

  const errorEntries = Object.entries(fieldErrors);
  const relatedSearch = relatedFilter.trim().toLowerCase();

  return (
    <form
      ref={formRef}
      onSubmit={(e) => {
        e.preventDefault();
        submitWithStatus(status);
      }}
      className="space-y-6"
      noValidate
    >
      {/* Concurrency Conflict Banner */}
      {conflictMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-4 text-sm text-[var(--color-danger)]"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{conflictMessage}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
          >
            Reload latest version
          </Button>
        </div>
      )}

      {/* Validation Summary */}
      {errorEntries.length > 0 && (
        <div
          role="alert"
          className="rounded-[var(--radius-lg)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-4 text-sm text-[var(--color-danger)]"
        >
          <p className="font-semibold">Please fix the following before saving:</p>
          <ul className="mt-1.5 list-disc pl-5 text-xs">
            {errorEntries.map(([key, msgs]) => (
              <li key={key}>
                <span className="font-mono">{key}</span>: {msgs[0]}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Main Editor */}
        <div className="space-y-6 lg:col-span-2">
          {/* SECTION A — Basic Info */}
          <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
            <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
              Basic Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="res-title" label="Product Title" required error={fieldErrors.title?.[0]}>
                <Input
                  id="res-title"
                  data-field="title"
                  value={title}
                  onChange={(e) => {
                    markDirty();
                    const v = e.target.value;
                    setTitle(v);
                    if (!slugManual) setSlug(slugifyTitle(v));
                  }}
                  hasError={Boolean(fieldErrors.title)}
                />
              </FormField>

              <FormField
                id="res-slug"
                label="Slug"
                required
                helperText={`Public URL: https://arrry.in/resources/${slug || '...'}`}
                error={fieldErrors.slug?.[0]}
              >
                <Input
                  id="res-slug"
                  data-field="slug"
                  value={slug}
                  onChange={(e) => {
                    markDirty();
                    setSlugManual(true);
                    setSlug(e.target.value.toLowerCase());
                  }}
                  className="font-mono text-sm"
                  hasError={Boolean(fieldErrors.slug)}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="res-category" label="Category" required error={fieldErrors.category_id?.[0]}>
                <Select
                  id="res-category"
                  data-field="category_id"
                  value={categoryId}
                  onChange={(e) => {
                    markDirty();
                    setCategoryId(e.target.value);
                  }}
                  options={categories.map((c) => ({
                    label: c.is_active ? c.name : `${c.name} (Inactive)`,
                    value: c.id,
                  }))}
                />
              </FormField>

              <FormField id="res-order" label="Manual Sort Order">
                <Input
                  id="res-order"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => {
                    markDirty();
                    setSortOrder(e.target.value);
                  }}
                />
              </FormField>
            </div>

            <FormField id="res-tagline" label="Short Tagline" error={fieldErrors.tagline?.[0]}>
              <Input
                id="res-tagline"
                data-field="tagline"
                value={tagline}
                onChange={(e) => {
                  markDirty();
                  setTagline(e.target.value);
                }}
                placeholder="One-line description of what the product does"
                hasError={Boolean(fieldErrors.tagline)}
              />
            </FormField>

            <FormField id="res-summary" label="Short Summary" error={fieldErrors.summary?.[0]}>
              <Textarea
                id="res-summary"
                data-field="summary"
                rows={3}
                value={summary}
                onChange={(e) => {
                  markDirty();
                  setSummary(e.target.value);
                }}
                placeholder="Concise editorial summary displayed in cards and overview."
              />
            </FormField>

            <Checkbox
              id="res-featured"
              label="Feature this resource on the /resources directory"
              checked={isFeatured}
              onChange={(e) => {
                markDirty();
                setIsFeatured(e.target.checked);
              }}
            />
          </Card>

          {/* SECTION B & C — Editorial Review & Personal Experience */}
          <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
                Editorial Review &amp; Experience
              </h2>
              <div className="flex gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-0.5">
                <button
                  type="button"
                  onClick={() => setReviewTab('write')}
                  className={`rounded-[var(--radius-xs)] px-2.5 py-1 text-xs font-medium ${
                    reviewTab === 'write' ? 'bg-white text-[var(--color-charcoal)] shadow-xs' : 'text-[var(--color-slate)]'
                  }`}
                >
                  Write Markdown
                </button>
                <button
                  type="button"
                  onClick={() => setReviewTab('preview')}
                  className={`rounded-[var(--radius-xs)] px-2.5 py-1 text-xs font-medium ${
                    reviewTab === 'preview' ? 'bg-white text-[var(--color-charcoal)] shadow-xs' : 'text-[var(--color-slate)]'
                  }`}
                >
                  Preview
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="res-exp" label="Experience Classification">
                <Select
                  id="res-exp"
                  value={experienceLevel}
                  onChange={(e) => {
                    markDirty();
                    setExperienceLevel(e.target.value);
                  }}
                  options={EXPERIENCE_LEVELS.map((lv) => ({
                    label: EXPERIENCE_LABELS[lv],
                    value: lv,
                  }))}
                />
              </FormField>

              <FormField id="res-exp-note" label="Experience Explanation (Optional)">
                <Input
                  id="res-exp-note"
                  value={experienceNote}
                  onChange={(e) => {
                    markDirty();
                    setExperienceNote(e.target.value);
                  }}
                  placeholder="How ARRRY tested or evaluated this tool"
                />
              </FormField>
            </div>

            <FormField id="res-rec" label="Personal Recommendation">
              <Textarea
                id="res-rec"
                rows={3}
                value={personalRecommendation}
                onChange={(e) => {
                  markDirty();
                  setPersonalRecommendation(e.target.value);
                }}
              />
            </FormField>

            {reviewTab === 'write' ? (
              <FormField
                id="res-review"
                label="Full Review (Safe Markdown)"
                helperText="Supports headings (#, ##), lists (-, 1.), **bold**, *italic*, `code`, code blocks, and https:// links."
              >
                <Textarea
                  id="res-review"
                  rows={8}
                  value={reviewBody}
                  onChange={(e) => {
                    markDirty();
                    setReviewBody(e.target.value);
                  }}
                  className="font-mono text-xs"
                />
              </FormField>
            ) : (
              <div className="min-h-[160px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4">
                {reviewBody.trim() ? (
                  <SafeMarkdown content={reviewBody} />
                ) : (
                  <p className="text-sm text-[var(--color-muted)]">Nothing to preview yet.</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="res-best" label="Best For (one per line)">
                <Textarea
                  id="res-best"
                  rows={3}
                  value={bestForText}
                  onChange={(e) => {
                    markDirty();
                    setBestForText(e.target.value);
                  }}
                />
              </FormField>
              <FormField id="res-think" label="Think Twice If (one per line)">
                <Textarea
                  id="res-think"
                  rows={3}
                  value={thinkTwiceText}
                  onChange={(e) => {
                    markDirty();
                    setThinkTwiceText(e.target.value);
                  }}
                />
              </FormField>
              <FormField id="res-pros" label="Pros (one per line)">
                <Textarea
                  id="res-pros"
                  rows={3}
                  value={prosText}
                  onChange={(e) => {
                    markDirty();
                    setProsText(e.target.value);
                  }}
                />
              </FormField>
              <FormField id="res-cons" label="Limitations / Cons (one per line)">
                <Textarea
                  id="res-cons"
                  rows={3}
                  value={consText}
                  onChange={(e) => {
                    markDirty();
                    setConsText(e.target.value);
                  }}
                />
              </FormField>
              <FormField id="res-features" label="Key Features (one per line)">
                <Textarea
                  id="res-features"
                  rows={3}
                  value={keyFeaturesText}
                  onChange={(e) => {
                    markDirty();
                    setKeyFeaturesText(e.target.value);
                  }}
                />
              </FormField>
              <FormField id="res-cases" label="Practical Use Cases (one per line)">
                <Textarea
                  id="res-cases"
                  rows={3}
                  value={useCasesText}
                  onChange={(e) => {
                    markDirty();
                    setUseCasesText(e.target.value);
                  }}
                />
              </FormField>
            </div>
          </Card>

          {/* SECTION D — Pricing & Licensing */}
          <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
                Pricing &amp; Licensing
              </h2>
              {pricingAgeDays !== null && pricingAgeDays > 90 && (
                <Badge variant="warning">
                  Pricing verified {pricingAgeDays} days ago
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField id="res-pricing-model" label="Pricing Model">
                <Select
                  id="res-pricing-model"
                  value={pricingModel}
                  onChange={(e) => {
                    markDirty();
                    setPricingModel(e.target.value);
                  }}
                  options={PRICING_MODELS.map((m) => ({
                    label: PRICING_LABELS[m],
                    value: m,
                  }))}
                />
              </FormField>

              <FormField id="res-license" label="License Type (Independent)">
                <Input
                  id="res-license"
                  value={licenseType}
                  onChange={(e) => {
                    markDirty();
                    setLicenseType(e.target.value);
                  }}
                  placeholder="e.g. MIT, Apache-2.0, Proprietary"
                />
              </FormField>

              <FormField id="res-interval" label="Billing Interval">
                <Select
                  id="res-interval"
                  value={billingInterval}
                  onChange={(e) => {
                    markDirty();
                    setBillingInterval(e.target.value);
                  }}
                  options={[
                    { label: 'Not specified', value: '' },
                    ...BILLING_INTERVALS.map((b) => ({
                      label: BILLING_INTERVAL_LABELS[b],
                      value: b,
                    })),
                  ]}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField id="res-price" label="Starting Price" error={fieldErrors.starting_price?.[0]}>
                <Input
                  id="res-price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={startingPrice}
                  onChange={(e) => {
                    markDirty();
                    setStartingPrice(e.target.value);
                  }}
                  placeholder="Leave empty if unknown"
                />
              </FormField>

              <FormField id="res-currency" label="Currency (ISO 4217)" error={fieldErrors.pricing_currency?.[0]}>
                <Input
                  id="res-currency"
                  data-field="pricing_currency"
                  maxLength={3}
                  value={pricingCurrency}
                  onChange={(e) => {
                    markDirty();
                    setPricingCurrency(e.target.value.toUpperCase());
                  }}
                  placeholder="INR or USD"
                  className="font-mono uppercase"
                  hasError={Boolean(fieldErrors.pricing_currency)}
                />
              </FormField>

              <FormField id="res-price-checked" label="Pricing Checked (IST)">
                <Input
                  id="res-price-checked"
                  type="datetime-local"
                  value={pricingCheckedIst}
                  onChange={(e) => {
                    markDirty();
                    setPricingCheckedIst(e.target.value);
                  }}
                />
              </FormField>
            </div>

            <FormField id="res-price-note" label="Pricing Note">
              <Input
                id="res-price-note"
                value={pricingNote}
                onChange={(e) => {
                  markDirty();
                  setPricingNote(e.target.value);
                }}
                placeholder="e.g. Free hobby tier; paid plans start at $20/mo"
              />
            </FormField>
          </Card>

          {/* SECTION E — Media */}
          <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
            <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
              Media (PNG, JPEG, WebP, AVIF · Max 2 MiB)
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  {
                    kind: 'logo' as const,
                    label: 'Product Logo',
                    path: logoPath,
                    preview: logoPreviewUrl,
                    alt: logoAlt,
                    setAlt: setLogoAlt,
                    altError: fieldErrors.logo_alt?.[0],
                    clear: () => {
                      markDirty();
                      setLogoPath(null);
                      setLogoPreviewUrl(null);
                      setLogoAlt('');
                    },
                  },
                  {
                    kind: 'cover' as const,
                    label: 'Cover Image',
                    path: coverPath,
                    preview: coverPreviewUrl,
                    alt: coverAlt,
                    setAlt: setCoverAlt,
                    altError: fieldErrors.cover_image_alt?.[0],
                    clear: () => {
                      markDirty();
                      setCoverPath(null);
                      setCoverPreviewUrl(null);
                      setCoverAlt('');
                    },
                  },
                ] as const
              ).map((slot) => (
                <div
                  key={slot.kind}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleImageFile(slot.kind, e.dataTransfer.files?.[0]);
                  }}
                  className="space-y-3 rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-soft-white)] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[var(--color-charcoal)]">
                      {slot.label}
                    </span>
                    {slot.path && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={slot.clear}
                        aria-label={`Remove ${slot.label}`}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />
                      </Button>
                    )}
                  </div>

                  {slot.preview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={slot.preview}
                      alt={slot.alt || slot.label}
                      className="h-28 w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white object-contain p-1"
                    />
                  )}

                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-3 py-2 text-xs font-medium text-[var(--color-charcoal)] hover:border-[var(--color-primary)]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {uploadingKind === slot.kind
                        ? 'Uploading...'
                        : slot.path
                          ? `Replace ${slot.label}`
                          : `Upload ${slot.label}`}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      className="sr-only"
                      disabled={uploadingKind !== null}
                      onChange={(e) => handleImageFile(slot.kind, e.target.files?.[0])}
                    />
                  </label>

                  <FormField
                    id={`res-alt-${slot.kind}`}
                    label={`${slot.label} Alt Text`}
                    required={Boolean(slot.path)}
                    error={slot.altError}
                  >
                    <Input
                      id={`res-alt-${slot.kind}`}
                      data-field={slot.kind === 'logo' ? 'logo_alt' : 'cover_image_alt'}
                      value={slot.alt}
                      onChange={(e) => {
                        markDirty();
                        slot.setAlt(e.target.value);
                      }}
                      placeholder={`Describe ${slot.label.toLowerCase()}`}
                      hasError={Boolean(slot.altError)}
                    />
                  </FormField>
                </div>
              ))}
            </div>
          </Card>

          {/* SECTION F — Links (Phase-06 integration slot) */}
          {linkManagerSlot && (
            <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
              {linkManagerSlot}
            </Card>
          )}

          {/* SECTION G — Related ARRRY Content (Phase-11) */}
          <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
                Related ARRRY Content
              </h2>
              <Input
                aria-label="Filter related content"
                placeholder="Filter articles, projects, services..."
                value={relatedFilter}
                onChange={(e) => setRelatedFilter(e.target.value)}
                className="w-full sm:w-64"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  title: 'Published Blog Articles',
                  options: relatedOptions.blogs,
                  selected: relatedBlogSlugs,
                  setSelected: setRelatedBlogSlugs,
                },
                {
                  title: 'Portfolio Projects',
                  options: relatedOptions.projects,
                  selected: relatedProjectSlugs,
                  setSelected: setRelatedProjectSlugs,
                },
                {
                  title: 'ARRRY Services',
                  options: relatedOptions.services,
                  selected: relatedServiceSlugs,
                  setSelected: setRelatedServiceSlugs,
                },
              ].map((group) => {
                const filtered = group.options.filter(
                  (o) =>
                    !relatedSearch ||
                    o.title.toLowerCase().includes(relatedSearch) ||
                    o.slug.toLowerCase().includes(relatedSearch),
                );
                return (
                  <div
                    key={group.title}
                    className="space-y-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3"
                  >
                    <div className="text-xs font-semibold text-[var(--color-charcoal)]">
                      {group.title} ({group.selected.length})
                    </div>
                    <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                      {filtered.map((opt) => (
                        <Checkbox
                          key={opt.slug}
                          id={`rel-${group.title}-${opt.slug}`}
                          label={opt.title}
                          checked={group.selected.includes(opt.slug)}
                          onChange={() =>
                            toggleRelated(group.selected, group.setSelected, opt.slug)
                          }
                        />
                      ))}
                      {filtered.length === 0 && (
                        <p className="text-xs text-[var(--color-muted)]">No matches</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* SECTION H — SEO */}
          <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
            <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
              SEO &amp; Search Preview
            </h2>

            <FormField
              id="res-seo-title"
              label="SEO Title"
              helperText={`${(seoTitle || title).length}/160 characters`}
            >
              <Input
                id="res-seo-title"
                value={seoTitle}
                onChange={(e) => {
                  markDirty();
                  setSeoTitle(e.target.value);
                }}
                placeholder={title || 'Page title'}
              />
            </FormField>

            <FormField
              id="res-seo-desc"
              label="SEO Description"
              helperText={`${(seoDescription || summary).length}/320 characters`}
            >
              <Textarea
                id="res-seo-desc"
                rows={2}
                value={seoDescription}
                onChange={(e) => {
                  markDirty();
                  setSeoDescription(e.target.value);
                }}
                placeholder={summary || 'Search result description'}
              />
            </FormField>

            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3.5 text-xs">
              <div className="font-mono text-[11px] text-[var(--color-primary)]">
                https://arrry.in/resources/{slug || 'slug'}
              </div>
              <div className="mt-1 text-sm font-medium text-[var(--color-charcoal)]">
                {seoTitle || title || 'Resource Title'} | ARRRY
              </div>
              <div className="mt-0.5 text-[var(--color-slate)]">
                {seoDescription || summary || 'Resource summary preview.'}
              </div>
            </div>
          </Card>
        </div>

        {/* Right Sticky Publishing Panel */}
        <div className="space-y-6">
          <Card
            variant="standard"
            padding="md"
            className="space-y-4 rounded-[var(--radius-lg)] bg-white lg:sticky lg:top-20"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
                Publishing
              </h2>
              <StatusBadge status={status} />
            </div>

            {dirty && (
              <p className="text-xs font-medium text-[var(--color-warning)]">
                Unsaved changes (Cmd+S / Ctrl+S to save)
              </p>
            )}

            <FormField
              id="res-pub-ist"
              label="Publish / Schedule Time (IST)"
              error={fieldErrors.published_at?.[0]}
            >
              <Input
                id="res-pub-ist"
                data-field="published_at"
                type="datetime-local"
                value={publishedIst}
                onChange={(e) => {
                  markDirty();
                  setPublishedIst(e.target.value);
                }}
                hasError={Boolean(fieldErrors.published_at)}
              />
            </FormField>

            {initialRow && (
              <div className="space-y-1 border-t border-[var(--color-border)] pt-3 font-mono text-[11px] text-[var(--color-muted)]">
                <div>Created: {utcIsoToIstLocalInput(initialRow.created_at) || '—'} IST</div>
                <div>Updated: {utcIsoToIstLocalInput(expectedUpdatedAt) || '—'} IST</div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2">
              <Button
                type="button"
                variant="primary"
                size="md"
                fullWidth
                isLoading={isPending}
                disabled={uploadingKind !== null}
                onClick={() => submitWithStatus(status === 'draft' ? 'published' : status)}
                leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
              >
                {status === 'draft' ? 'Publish now' : 'Save changes'}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="md"
                fullWidth
                isLoading={isPending}
                disabled={uploadingKind !== null}
                onClick={() => submitWithStatus('draft')}
              >
                Save as draft
              </Button>

              <Button
                type="button"
                variant="outline"
                size="md"
                fullWidth
                isLoading={isPending}
                disabled={uploadingKind !== null}
                onClick={() => submitWithStatus('scheduled')}
              >
                Schedule publication
              </Button>

              {mode === 'edit' && initialRow && (
                <>
                  <ButtonLink
                    href={`/admin/resources/${initialRow.id}/preview`}
                    variant="outline"
                    size="md"
                    fullWidth
                    leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
                  >
                    Private preview
                  </ButtonLink>

                  {status !== 'archived' && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      fullWidth
                      disabled={isPending}
                      onClick={() => submitWithStatus('archived')}
                      className="text-[var(--color-danger)]"
                    >
                      Archive resource
                    </Button>
                  )}
                </>
              )}

              <Link
                href="/admin/resources"
                className="mt-1 text-center text-xs font-medium text-[var(--color-slate)] hover:text-[var(--color-charcoal)]"
              >
                Back to resources
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}
