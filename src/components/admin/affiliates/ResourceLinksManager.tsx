'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Edit2, ExternalLink, Plus, Trash2 } from 'lucide-react';
import {
  LINK_TYPE_LABELS,
  RESOURCE_LINK_TYPES,
} from '@/lib/affiliates/schema';
import { istLocalInputToUtcIso, utcIsoToIstLocalInput } from '@/lib/resources/schema';
import {
  deleteResourceLinkAction,
  upsertResourceLinkAction,
  type AdminResourceLinkWithDiagnostic,
} from '@/lib/server/admin-affiliates';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Dialog } from '@/components/admin/ui/Dialog';
import { useToast } from '@/components/admin/ui/Toast';

export function ResourceLinksManager({
  resourceId,
  links,
  programs,
}: {
  resourceId: string;
  links: readonly AdminResourceLinkWithDiagnostic[];
  programs: readonly { id: string; name: string; merchant_name: string; status: string }[];
}) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [linkType, setLinkType] = useState<string>('official_website');
  const [programId, setProgramId] = useState<string>('');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [isPrimary, setIsPrimary] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [isVerified, setIsVerified] = useState(true);
  const [startsIst, setStartsIst] = useState('');
  const [expiresIst, setExpiresIst] = useState('');
  const [sortOrder, setSortOrder] = useState('10');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  function openNew() {
    setEditingId(null);
    setLinkType('official_website');
    setProgramId('');
    setLabel('Visit Official Website');
    setUrl('https://');
    setIsPrimary(true);
    setIsActive(true);
    setIsVerified(true);
    setStartsIst('');
    setExpiresIst('');
    setSortOrder('10');
    setFieldErrors({});
    setOpen(true);
  }

  function openEdit(item: AdminResourceLinkWithDiagnostic) {
    const l = item.link;
    setEditingId(l.id);
    setLinkType(l.link_type);
    setProgramId(l.affiliate_program_id ?? '');
    setLabel(l.label);
    setUrl(l.url);
    setIsPrimary(l.is_primary);
    setIsActive(l.is_active);
    setIsVerified(l.is_verified);
    setStartsIst(utcIsoToIstLocalInput(l.starts_at));
    setExpiresIst(utcIsoToIstLocalInput(l.expires_at));
    setSortOrder(String(l.sort_order));
    setFieldErrors({});
    setOpen(true);
  }

  function handleSave() {
    startTransition(async () => {
      const res = await upsertResourceLinkAction(editingId, {
        resource_id: resourceId,
        affiliate_program_id: linkType === 'affiliate_link' ? programId || null : null,
        link_type: linkType,
        url,
        label,
        is_primary: isPrimary,
        is_active: isActive,
        is_verified: isVerified,
        starts_at: istLocalInputToUtcIso(startsIst),
        expires_at: istLocalInputToUtcIso(expiresIst),
        sort_order: Number(sortOrder) || 100,
      });

      if (!res.ok) {
        setFieldErrors(res.fieldErrors ?? {});
        pushToast({ variant: 'error', title: res.message });
        return;
      }

      pushToast({ variant: 'success', title: res.message });
      setOpen(false);
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      const res = await deleteResourceLinkAction(id);
      pushToast({ variant: res.ok ? 'success' : 'error', title: res.message });
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
            Outbound Destinations &amp; Affiliate Links
          </h2>
          <p className="text-xs text-[var(--color-muted)]">
            Official fallback destinations coexist with private affiliate links.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openNew}
          leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Add link
        </Button>
      </div>

      {links.length === 0 ? (
        <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 text-xs text-[var(--color-muted)]">
          No destinations configured yet. Add an Official Website, Documentation, GitHub, or Affiliate link.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--color-border)] rounded-[var(--radius-md)] border border-[var(--color-border)]">
          {links.map((item) => (
            <li
              key={item.link.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-[var(--color-charcoal)]">
                    {item.link.label}
                  </span>
                  <Badge variant="neutral">
                    {LINK_TYPE_LABELS[item.link.link_type as keyof typeof LINK_TYPE_LABELS] ?? item.link.link_type}
                  </Badge>
                  {item.link.is_primary && <Badge variant="primary">Primary</Badge>}
                  <Badge
                    variant={
                      item.diagnostic === 'ELIGIBLE_AFFILIATE' || item.diagnostic === 'ACTIVE_STANDARD_LINK'
                        ? 'success'
                        : 'warning'
                    }
                  >
                    {item.diagnostic}
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 truncate font-mono text-xs text-[var(--color-muted)]">
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.link.url}</span>
                </div>
                {item.programName && (
                  <div className="text-xs text-[var(--color-slate)]">
                    Programme: {item.programName} ({item.programStatus?.replace(/_/g, ' ')})
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit ${item.link.label}`}
                >
                  <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() => handleDelete(item.link.id)}
                  aria-label={`Remove ${item.link.label}`}
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? 'Edit resource link' : 'Add resource link'}
        description="Configure destination URL, link type, verification, and affiliate programme."
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="primary" size="sm" isLoading={isPending} onClick={handleSave}>
              {editingId ? 'Save link' : 'Add link'}
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <FormField id="link-type" label="Link Type" required>
            <Select
              id="link-type"
              value={linkType}
              onChange={(e) => setLinkType(e.target.value)}
              options={RESOURCE_LINK_TYPES.map((t) => ({
                label: LINK_TYPE_LABELS[t],
                value: t,
              }))}
            />
          </FormField>

          {linkType === 'affiliate_link' && (
            <FormField
              id="link-program"
              label="Affiliate Programme"
              required
              error={fieldErrors.affiliate_program_id?.[0]}
            >
              <Select
                id="link-program"
                value={programId}
                onChange={(e) => setProgramId(e.target.value)}
                options={[
                  { label: 'Select programme...', value: '' },
                  ...programs.map((p) => ({
                    label: `${p.name} (${p.status.replace(/_/g, ' ')})`,
                    value: p.id,
                  })),
                ]}
              />
            </FormField>
          )}

          <FormField id="link-label" label="Display Label" required error={fieldErrors.label?.[0]}>
            <Input
              id="link-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              hasError={Boolean(fieldErrors.label)}
            />
          </FormField>

          <FormField id="link-url" label="Destination URL (https://)" required error={fieldErrors.url?.[0]}>
            <Input
              id="link-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="font-mono text-xs"
              hasError={Boolean(fieldErrors.url)}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="link-starts" label="Starts At (IST)">
              <Input
                id="link-starts"
                type="datetime-local"
                value={startsIst}
                onChange={(e) => setStartsIst(e.target.value)}
              />
            </FormField>
            <FormField id="link-expires" label="Expires At (IST)" error={fieldErrors.expires_at?.[0]}>
              <Input
                id="link-expires"
                type="datetime-local"
                value={expiresIst}
                onChange={(e) => setExpiresIst(e.target.value)}
                hasError={Boolean(fieldErrors.expires_at)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Checkbox id="link-primary" label="Primary for type" checked={isPrimary} onChange={(e) => setIsPrimary(e.target.checked)} />
            <Checkbox id="link-active" label="Active" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            <Checkbox id="link-verified" label="Verified destination" checked={isVerified} onChange={(e) => setIsVerified(e.target.checked)} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
