'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/ui/FormField';
import {
  setCollectionResourcesAction,
  upsertCollectionAction,
} from '@/lib/server/admin-collections';

interface ResourceOption {
  id: string;
  title: string;
  slug: string;
  status: string;
}

interface CollectionMember {
  resourceId: string;
  editorialNote: string;
  sortOrder: number;
  isFeatured: boolean;
}

export function CollectionEditorForm({
  initial,
  availableResources,
  initialMembers,
}: {
  initial?: {
    id: string;
    title: string;
    slug: string;
    subtitle: string | null;
    description: string;
    introduction: string | null;
    status: string;
    isFeatured: boolean;
    sortOrder: number;
    publishedAt: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
  };
  availableResources: ResourceOption[];
  initialMembers: CollectionMember[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [title, setTitle] = useState(initial?.title ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [introduction, setIntroduction] = useState(initial?.introduction ?? '');
  const [status, setStatus] = useState(initial?.status ?? 'draft');
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 100);
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? '');
  const [members, setMembers] = useState<CollectionMember[]>(initialMembers);
  const [selectedToAdd, setSelectedToAdd] = useState('');

  const resourceLookup = new Map(availableResources.map((r) => [r.id, r]));

  function addMember() {
    if (!selectedToAdd || members.some((m) => m.resourceId === selectedToAdd)) return;
    setMembers((prev) => [
      ...prev,
      {
        resourceId: selectedToAdd,
        editorialNote: '',
        sortOrder: (prev.length + 1) * 10,
        isFeatured: false,
      },
    ]);
    setSelectedToAdd('');
  }

  function moveMember(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= members.length) return;
    setMembers((prev) => {
      const next = [...prev];
      const temp = next[index]!;
      next[index] = next[target]!;
      next[target] = temp;
      return next.map((m, i) => ({ ...m, sortOrder: (i + 1) * 10 }));
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);

    startTransition(async () => {
      try {
        const res = await upsertCollectionAction(
          {
            title,
            slug,
            subtitle: subtitle || null,
            description,
            introduction: introduction || null,
            status,
            isFeatured,
            sortOrder: Number(sortOrder) || 100,
            publishedAt:
              status === 'published' || status === 'scheduled'
                ? initial?.publishedAt ?? new Date().toISOString()
                : null,
            seoTitle: seoTitle || null,
            seoDescription: seoDescription || null,
          },
          initial?.id,
        );

        await setCollectionResourcesAction(
          res.id,
          members.map((m, idx) => ({
            resourceId: m.resourceId,
            editorialNote: m.editorialNote || null,
            sortOrder: (idx + 1) * 10,
            isFeatured: m.isFeatured,
          })),
        );

        setSavedMsg('Collection saved.');
        if (!initial?.id) {
          router.push(`/admin/collections/${res.id}/edit`);
        } else {
          router.refresh();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to save collection.');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-3 text-sm text-[var(--color-danger)]">
          {error}
        </div>
      )}
      {savedMsg && (
        <div role="status" className="rounded-[var(--radius-md)] border border-[var(--color-primary)] bg-[var(--color-soft-white)] p-3 text-sm text-[var(--color-primary)]">
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 md:grid-cols-2">
        <FormField id="col-title" label="Collection title" required>
          <Input
            id="col-title"
            value={title}
            onChange={(e) => {
              const v = e.target.value;
              setTitle(v);
              if (!initial?.id && !slug) {
                setSlug(
                  v
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, ''),
                );
              }
            }}
            required
          />
        </FormField>

        <FormField id="col-slug" label="Slug" required>
          <Input id="col-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        </FormField>

        <FormField id="col-subtitle" label="Subtitle">
          <Input id="col-subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
        </FormField>

        <FormField id="col-status" label="Status">
          <select
            id="col-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
          >
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </FormField>

        <div className="md:col-span-2">
          <FormField id="col-desc" label="Short description">
            <Input id="col-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </FormField>
        </div>

        <div className="md:col-span-2">
          <FormField id="col-intro" label="Introduction (Markdown)">
            <textarea
              id="col-intro"
              rows={4}
              value={introduction}
              onChange={(e) => setIntroduction(e.target.value)}
              className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] p-3 text-sm"
            />
          </FormField>
        </div>

        <FormField id="col-sort" label="Sort order">
          <Input
            id="col-sort"
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
          />
        </FormField>

        <div className="flex items-center gap-2 pt-6">
          <input
            id="col-featured"
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-primary)]"
          />
          <label htmlFor="col-featured" className="text-sm font-medium text-[var(--color-charcoal)]">
            Feature collection on /resources
          </label>
        </div>

        <FormField id="col-seo-title" label="SEO Title">
          <Input id="col-seo-title" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
        </FormField>

        <FormField id="col-seo-desc" label="SEO Description">
          <Input id="col-seo-desc" value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} />
        </FormField>
      </div>

      {/* Curated Memberships */}
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
            Curated Resources ({members.length})
          </h2>
          <div className="flex items-center gap-2">
            <select
              aria-label="Select resource to add"
              value={selectedToAdd}
              onChange={(e) => setSelectedToAdd(e.target.value)}
              className="h-9 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
            >
              <option value="">Select resource…</option>
              {availableResources.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.status})
                </option>
              ))}
            </select>
            <Button type="button" variant="outline" size="sm" onClick={addMember}>
              <Plus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              Add
            </Button>
          </div>
        </div>

        {members.length === 0 ? (
          <p className="text-sm text-[var(--color-slate)]">No resources added yet.</p>
        ) : (
          <ul className="space-y-3">
            {members.map((m, idx) => {
              const info = resourceLookup.get(m.resourceId);
              return (
                <li
                  key={m.resourceId}
                  className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-[var(--color-charcoal)]">
                        {info?.title ?? m.resourceId}
                      </span>
                      {info && info.status !== 'published' && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                          {info.status} (hidden publicly)
                        </span>
                      )}
                    </div>
                    <Input
                      aria-label={`Editorial note for ${info?.title ?? 'resource'}`}
                      placeholder="Optional editorial note for this collection…"
                      value={m.editorialNote}
                      onChange={(e) => {
                        const val = e.target.value;
                        setMembers((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, editorialNote: val } : row)),
                        );
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => moveMember(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${info?.title ?? 'resource'} up`}
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => moveMember(idx, 1)}
                      disabled={idx === members.length - 1}
                      aria-label={`Move ${info?.title ?? 'resource'} down`}
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setMembers((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove ${info?.title ?? 'resource'}`}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Button type="submit" variant="primary" isLoading={isPending}>
          {initial?.id ? 'Save Collection' : 'Create Collection'}
        </Button>
      </div>
    </form>
  );
}
