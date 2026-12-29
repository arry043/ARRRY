'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import {
  AFFILIATE_COMMISSION_TYPES,
  AFFILIATE_PROGRAM_STATUSES,
  RECURRING_PERIODS,
} from '@/lib/affiliates/schema';
import { istLocalInputToUtcIso, utcIsoToIstLocalInput } from '@/lib/resources/schema';
import {
  createAffiliateProgramAction,
  updateAffiliateProgramAction,
  type AffiliateProgramRow,
} from '@/lib/server/admin-affiliates';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/admin/ui/Toast';

export function AffiliateProgramEditorForm({
  mode,
  initialRow,
}: {
  mode: 'create' | 'edit';
  initialRow?: AffiliateProgramRow;
}) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(initialRow?.name ?? '');
  const [merchantName, setMerchantName] = useState(initialRow?.merchant_name ?? '');
  const [network, setNetwork] = useState(initialRow?.network ?? '');
  const [programmeUrl, setProgrammeUrl] = useState(initialRow?.programme_url ?? '');
  const [termsUrl, setTermsUrl] = useState(initialRow?.terms_url ?? '');
  const [accountRef, setAccountRef] = useState(initialRow?.affiliate_account_ref ?? '');
  const [privateNotes, setPrivateNotes] = useState(initialRow?.private_notes ?? '');

  const [status, setStatus] = useState<string>(initialRow?.status ?? 'not_applied');
  const [approvalConfirmed, setApprovalConfirmed] = useState(
    initialRow?.approval_confirmed ?? false,
  );
  const [commissionEnabled, setCommissionEnabled] = useState(
    initialRow?.commission_enabled ?? false,
  );
  const [approvedIst, setApprovedIst] = useState(
    utcIsoToIstLocalInput(initialRow?.approved_at),
  );
  const [activatedIst, setActivatedIst] = useState(
    utcIsoToIstLocalInput(initialRow?.activated_at),
  );
  const [expiresIst, setExpiresIst] = useState(
    utcIsoToIstLocalInput(initialRow?.expires_at),
  );
  const [verifiedIst, setVerifiedIst] = useState(
    utcIsoToIstLocalInput(initialRow?.last_verified_at),
  );

  const [commissionType, setCommissionType] = useState<string>(
    initialRow?.commission_type ?? 'percentage',
  );
  const [commissionRate, setCommissionRate] = useState(
    initialRow?.commission_rate !== null && initialRow?.commission_rate !== undefined
      ? String(initialRow.commission_rate)
      : '',
  );
  const [fixedAmount, setFixedAmount] = useState(
    initialRow?.fixed_commission_amount !== null &&
      initialRow?.fixed_commission_amount !== undefined
      ? String(initialRow.fixed_commission_amount)
      : '',
  );
  const [currency, setCurrency] = useState(initialRow?.commission_currency ?? 'INR');
  const [recurringPeriod, setRecurringPeriod] = useState(
    initialRow?.recurring_period ?? '',
  );
  const [cookieDays, setCookieDays] = useState(
    initialRow?.cookie_window_days !== null && initialRow?.cookie_window_days !== undefined
      ? String(initialRow.cookie_window_days)
      : '',
  );

  const [allowsRedirect, setAllowsRedirect] = useState(
    initialRow?.allows_redirect ?? false,
  );
  const [directLinkRequired, setDirectLinkRequired] = useState(
    initialRow?.direct_link_required ?? false,
  );
  const [customParamsPermitted, setCustomParamsPermitted] = useState(
    initialRow?.custom_params_permitted ?? false,
  );
  const [couponPermitted, setCouponPermitted] = useState(
    initialRow?.coupon_promotion_permitted ?? false,
  );
  const [creativeAssets, setCreativeAssets] = useState(
    initialRow?.approved_creative_assets ?? '',
  );
  const [complianceNotes, setComplianceNotes] = useState(
    initialRow?.compliance_notes ?? '',
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});

    const payload = {
      name,
      merchant_name: merchantName,
      network,
      programme_url: programmeUrl,
      terms_url: termsUrl,
      affiliate_account_ref: accountRef,
      private_notes: privateNotes,
      status,
      approval_confirmed: approvalConfirmed,
      commission_enabled: commissionEnabled,
      approved_at: istLocalInputToUtcIso(approvedIst),
      activated_at: istLocalInputToUtcIso(activatedIst),
      expires_at: istLocalInputToUtcIso(expiresIst),
      last_verified_at: istLocalInputToUtcIso(verifiedIst),
      commission_type: commissionType,
      commission_rate: commissionRate,
      fixed_commission_amount: fixedAmount,
      commission_currency: currency,
      recurring_period: recurringPeriod || null,
      cookie_window_days: cookieDays,
      allows_redirect: allowsRedirect,
      direct_link_required: directLinkRequired,
      custom_params_permitted: customParamsPermitted,
      coupon_promotion_permitted: couponPermitted,
      approved_creative_assets: creativeAssets,
      compliance_notes: complianceNotes,
    };

    startTransition(async () => {
      const res =
        mode === 'create'
          ? await createAffiliateProgramAction(payload)
          : await updateAffiliateProgramAction(initialRow!.id, payload);

      if (!res.ok) {
        setFieldErrors(res.fieldErrors ?? {});
        pushToast({ variant: 'error', title: res.message });
        return;
      }

      pushToast({ variant: 'success', title: res.message });
      if (mode === 'create' && res.id) {
        router.push(`/admin/affiliates/${res.id}/edit`);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
        <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
          Programme Information
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField id="prog-name" label="Programme Name" required error={fieldErrors.name?.[0]}>
            <Input
              id="prog-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              hasError={Boolean(fieldErrors.name)}
            />
          </FormField>

          <FormField id="prog-merchant" label="Merchant Name" required error={fieldErrors.merchant_name?.[0]}>
            <Input
              id="prog-merchant"
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              hasError={Boolean(fieldErrors.merchant_name)}
            />
          </FormField>

          <FormField id="prog-network" label="Network">
            <Input
              id="prog-network"
              value={network}
              onChange={(e) => setNetwork(e.target.value)}
              placeholder="e.g. Direct, Impact, PartnerStack"
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField id="prog-url" label="Programme URL (https://)" error={fieldErrors.programme_url?.[0]}>
            <Input
              id="prog-url"
              value={programmeUrl}
              onChange={(e) => setProgrammeUrl(e.target.value)}
              hasError={Boolean(fieldErrors.programme_url)}
            />
          </FormField>
          <FormField id="prog-terms" label="Terms URL (https://)" error={fieldErrors.terms_url?.[0]}>
            <Input
              id="prog-terms"
              value={termsUrl}
              onChange={(e) => setTermsUrl(e.target.value)}
              hasError={Boolean(fieldErrors.terms_url)}
            />
          </FormField>
          <FormField id="prog-ref" label="Private Account Reference">
            <Input
              id="prog-ref"
              value={accountRef}
              onChange={(e) => setAccountRef(e.target.value)}
            />
          </FormField>
        </div>

        <FormField id="prog-notes" label="Private Notes (Never Public)">
          <Textarea
            id="prog-notes"
            rows={2}
            value={privateNotes}
            onChange={(e) => setPrivateNotes(e.target.value)}
          />
        </FormField>
      </Card>

      <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
        <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
          Approval &amp; Activation
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField id="prog-status" label="Application Status">
            <Select
              id="prog-status"
              value={status}
              onChange={(e) => {
                const nextStatus = e.target.value;
                setStatus(nextStatus);
                if (nextStatus !== 'active') {
                  setCommissionEnabled(false);
                }
              }}
              options={AFFILIATE_PROGRAM_STATUSES.map((s) => ({
                label: s.replace(/_/g, ' '),
                value: s,
              }))}
            />
          </FormField>

          <FormField id="prog-approved-at" label="Approved At (IST)">
            <Input
              id="prog-approved-at"
              type="datetime-local"
              value={approvedIst}
              onChange={(e) => setApprovedIst(e.target.value)}
            />
          </FormField>

          <FormField id="prog-activated-at" label="Activated At (IST)">
            <Input
              id="prog-activated-at"
              type="datetime-local"
              value={activatedIst}
              onChange={(e) => setActivatedIst(e.target.value)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id="prog-expires-at" label="Expires At (IST)">
            <Input
              id="prog-expires-at"
              type="datetime-local"
              value={expiresIst}
              onChange={(e) => setExpiresIst(e.target.value)}
            />
          </FormField>
          <FormField id="prog-verified-at" label="Last Verified (IST)">
            <Input
              id="prog-verified-at"
              type="datetime-local"
              value={verifiedIst}
              onChange={(e) => setVerifiedIst(e.target.value)}
            />
          </FormField>
        </div>

        <div className="space-y-2">
          <Checkbox
            id="prog-approval-confirmed"
            label="Approval confirmed by merchant/network"
            checked={approvalConfirmed}
            onChange={(e) => setApprovalConfirmed(e.target.checked)}
          />
          {fieldErrors.approval_confirmed?.[0] && (
            <p className="text-xs text-[var(--color-danger)]">
              {fieldErrors.approval_confirmed[0]}
            </p>
          )}

          <Checkbox
            id="prog-commission-enabled"
            label="Commission confirmed & enabled (monetization eligible when active)"
            checked={commissionEnabled}
            onChange={(e) => setCommissionEnabled(e.target.checked)}
          />
          {fieldErrors.commission_enabled?.[0] && (
            <p className="text-xs text-[var(--color-danger)]">
              {fieldErrors.commission_enabled[0]}
            </p>
          )}
        </div>
      </Card>

      <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
        <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
          Commission &amp; Restrictions
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField id="prog-comm-type" label="Commission Type">
            <Select
              id="prog-comm-type"
              value={commissionType}
              onChange={(e) => setCommissionType(e.target.value)}
              options={AFFILIATE_COMMISSION_TYPES.map((t) => ({ label: t, value: t }))}
            />
          </FormField>
          <FormField id="prog-comm-rate" label="Commission Rate (%)">
            <Input
              id="prog-comm-rate"
              type="number"
              min={0}
              max={100}
              step="0.01"
              value={commissionRate}
              onChange={(e) => setCommissionRate(e.target.value)}
            />
          </FormField>
          <FormField id="prog-comm-fixed" label="Fixed Amount">
            <Input
              id="prog-comm-fixed"
              type="number"
              min={0}
              step="0.01"
              value={fixedAmount}
              onChange={(e) => setFixedAmount(e.target.value)}
            />
          </FormField>
          <FormField id="prog-currency" label="Currency (ISO)">
            <Input
              id="prog-currency"
              maxLength={3}
              value={currency}
              onChange={(e) => setCurrency(e.target.value.toUpperCase())}
              className="font-mono uppercase"
            />
          </FormField>
          <FormField id="prog-recurring" label="Recurring Period">
            <Select
              id="prog-recurring"
              value={recurringPeriod}
              onChange={(e) => setRecurringPeriod(e.target.value)}
              options={[
                { label: 'Not recurring', value: '' },
                ...RECURRING_PERIODS.map((p) => ({ label: p, value: p })),
              ]}
            />
          </FormField>
          <FormField id="prog-cookie" label="Cookie Window (Days)">
            <Input
              id="prog-cookie"
              type="number"
              min={0}
              value={cookieDays}
              onChange={(e) => setCookieDays(e.target.value)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Checkbox
            id="prog-redirect"
            label="Tracked /go/[slug] redirects permitted"
            checked={allowsRedirect}
            onChange={(e) => setAllowsRedirect(e.target.checked)}
          />
          <Checkbox
            id="prog-direct"
            label="Direct affiliate link required (no redirects)"
            checked={directLinkRequired}
            onChange={(e) => setDirectLinkRequired(e.target.checked)}
          />
          <Checkbox
            id="prog-params"
            label="Custom tracking parameters permitted"
            checked={customParamsPermitted}
            onChange={(e) => setCustomParamsPermitted(e.target.checked)}
          />
          <Checkbox
            id="prog-coupon"
            label="Coupon promotion permitted"
            checked={couponPermitted}
            onChange={(e) => setCouponPermitted(e.target.checked)}
          />
        </div>
        {fieldErrors.allows_redirect?.[0] && (
          <p className="text-xs text-[var(--color-danger)]">
            {fieldErrors.allows_redirect[0]}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id="prog-assets" label="Approved Creative Assets">
            <Textarea
              id="prog-assets"
              rows={2}
              value={creativeAssets}
              onChange={(e) => setCreativeAssets(e.target.value)}
            />
          </FormField>
          <FormField id="prog-compliance" label="Compliance Notes">
            <Textarea
              id="prog-compliance"
              rows={2}
              value={complianceNotes}
              onChange={(e) => setComplianceNotes(e.target.value)}
            />
          </FormField>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <Link
          href="/admin/affiliates"
          className="text-sm font-medium text-[var(--color-slate)] hover:text-[var(--color-charcoal)]"
        >
          Back to affiliate programmes
        </Link>
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isPending}
          leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
        >
          {mode === 'create' ? 'Create programme' : 'Save programme'}
        </Button>
      </div>
    </form>
  );
}
