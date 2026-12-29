'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Edit2, Plus, Power, Trash2 } from 'lucide-react';
import {
  APPROVED_CATEGORY_ICONS,
  slugifyTitle,
} from '@/lib/resources/schema';
import {
  createCategoryAction,
  deleteOrReassignCategoryAction,
  toggleCategoryActiveAction,
  updateCategoryAction,
  type AdminCategoryWithCount,
} from '@/lib/server/admin-categories';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { DataTable, type DataTableColumn } from '@/components/admin/ui/DataTable';
import { ConfirmationDialog, Dialog } from '@/components/admin/ui/Dialog';
import { useToast } from '@/components/admin/ui/Toast';

export function CategoriesManagerClient({
  categories,
}: {
  categories: readonly AdminCategoryWithCount[];
}) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryWithCount | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState<string>('Box');
  const [sortOrder, setSortOrder] = useState('100');
  const [isActive, setIsActive] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const [deactivateTarget, setDeactivateTarget] =
    useState<AdminCategoryWithCount | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<AdminCategoryWithCount | null>(null);
  const [reassignTargetId, setReassignTargetId] = useState<string>('');

  function openCreate() {
    setEditing(null);
    setName('');
    setSlug('');
    setSlugManuallyEdited(false);
    setDescription('');
    setIcon('Box');
    setSortOrder(String((categories.length + 1) * 10));
    setIsActive(true);
    setFieldErrors({});
    setEditorOpen(true);
  }

  function openEdit(cat: AdminCategoryWithCount) {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugManuallyEdited(true);
    setDescription(cat.description);
    setIcon(cat.icon);
    setSortOrder(String(cat.sort_order));
    setIsActive(cat.is_active);
    setFieldErrors({});
    setEditorOpen(true);
  }

  function handleSubmit() {
    startTransition(async () => {
      const payload = {
        name,
        slug,
        description,
        icon,
        sort_order: Number(sortOrder),
        is_active: isActive,
      };
      const res = editing
        ? await updateCategoryAction(editing.id, payload)
        : await createCategoryAction(payload);

      if (!res.ok) {
        setFieldErrors(res.fieldErrors ?? {});
        pushToast({ variant: 'error', title: res.message });
        return;
      }

      pushToast({ variant: 'success', title: res.message });
      setEditorOpen(false);
      router.refresh();
    });
  }

  function handleToggleActive(cat: AdminCategoryWithCount) {
    if (cat.is_active && cat.publicResourceCount > 0) {
      setDeactivateTarget(cat);
      return;
    }
    executeToggle(cat, !cat.is_active);
  }

  function executeToggle(cat: AdminCategoryWithCount, next: boolean) {
    startTransition(async () => {
      const res = await toggleCategoryActiveAction(cat.id, next);
      pushToast({
        variant: res.ok ? 'success' : 'error',
        title: res.message,
      });
      setDeactivateTarget(null);
      if (res.ok) router.refresh();
    });
  }

  function handleDeleteConfirm() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteOrReassignCategoryAction({
        categoryId: deleteTarget.id,
        reassignToCategoryId:
          deleteTarget.resourceCount > 0 ? reassignTargetId || null : null,
      });
      pushToast({
        variant: res.ok ? 'success' : 'error',
        title: res.message,
      });
      if (res.ok) {
        setDeleteTarget(null);
        router.refresh();
      }
    });
  }

  const columns: readonly DataTableColumn<AdminCategoryWithCount>[] = [
    {
      key: 'name',
      header: 'Category',
      render: (row) => (
        <div>
          <div className="font-medium text-[var(--color-charcoal)]">{row.name}</div>
          <div className="font-mono text-xs text-[var(--color-muted)]">/{row.slug}</div>
        </div>
      ),
    },
    {
      key: 'icon',
      header: 'Icon',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--color-slate)]">{row.icon}</span>
      ),
    },
    {
      key: 'order',
      header: 'Order',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums">{row.sort_order}</span>
      ),
    },
    {
      key: 'count',
      header: 'Resources',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums">{row.resourceCount}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.is_active ? 'success' : 'neutral'} dot>
          {row.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openEdit(row)}
            aria-label={`Edit ${row.name}`}
            leftIcon={<Edit2 className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isPending}
            onClick={() => handleToggleActive(row)}
            aria-label={row.is_active ? `Deactivate ${row.name}` : `Activate ${row.name}`}
            leftIcon={<Power className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {row.is_active ? 'Deactivate' : 'Activate'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isPending}
            onClick={() => {
              const fallbackTarget =
                categories.find((c) => c.id !== row.id)?.id ?? '';
              setReassignTargetId(fallbackTarget);
              setDeleteTarget(row);
            }}
            aria-label={`Delete ${row.name}`}
          >
            <Trash2 className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-[var(--color-muted)]">
          {categories.length} categories ({categories.filter((c) => c.is_active).length} active)
        </p>
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={openCreate}
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          Add category
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={categories}
        getRowKey={(c) => c.id}
        caption="Resource categories"
        emptyTitle="No categories found"
        emptyDescription="Add a category to organize resources."
      />

      {/* Create / Edit Category Dialog */}
      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? 'Edit category' : 'Add category'}
        description="Configure display order, slug, icon, and public visibility."
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditorOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isPending}
              onClick={handleSubmit}
            >
              {editing ? 'Save changes' : 'Create category'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField
            id="cat-name"
            label="Name"
            required
            error={fieldErrors.name?.[0]}
          >
            <Input
              id="cat-name"
              value={name}
              onChange={(e) => {
                const v = e.target.value;
                setName(v);
                if (!slugManuallyEdited) {
                  setSlug(slugifyTitle(v));
                }
              }}
              hasError={Boolean(fieldErrors.name)}
            />
          </FormField>

          <FormField
            id="cat-slug"
            label="Slug"
            required
            error={fieldErrors.slug?.[0]}
          >
            <Input
              id="cat-slug"
              value={slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setSlug(e.target.value.toLowerCase());
              }}
              className="font-mono text-sm"
              hasError={Boolean(fieldErrors.slug)}
            />
          </FormField>

          <FormField
            id="cat-desc"
            label="Description"
            error={fieldErrors.description?.[0]}
          >
            <Textarea
              id="cat-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="cat-icon" label="Lucide Icon">
              <Select
                id="cat-icon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                options={APPROVED_CATEGORY_ICONS.map((ic) => ({
                  label: ic,
                  value: ic,
                }))}
              />
            </FormField>

            <FormField id="cat-order" label="Sort Order">
              <Input
                id="cat-order"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </FormField>
          </div>

          <Checkbox
            id="cat-active"
            label="Active (visible publicly when containing published resources)"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
        </div>
      </Dialog>

      {/* Deactivate Confirmation */}
      <ConfirmationDialog
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={() =>
          deactivateTarget && executeToggle(deactivateTarget, false)
        }
        loading={isPending}
        title={`Deactivate "${deactivateTarget?.name ?? ''}"?`}
        description={`Deactivating this category will immediately hide ${deactivateTarget?.publicResourceCount ?? 0} published resource(s) from public listings.`}
        confirmLabel="Deactivate category"
        destructive
      />

      {/* Delete / Reassign Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name ?? ''}"`}
        description={
          (deleteTarget?.resourceCount ?? 0) > 0
            ? `This category currently holds ${deleteTarget?.resourceCount} resource(s). Choose a replacement category before deleting.`
            : 'This unused category will be permanently removed.'
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="dark"
              size="sm"
              isLoading={isPending}
              onClick={handleDeleteConfirm}
            >
              Delete category
            </Button>
          </>
        }
      >
        {(deleteTarget?.resourceCount ?? 0) > 0 ? (
          <FormField id="reassign-cat" label="Reassign resources to" required>
            <Select
              id="reassign-cat"
              value={reassignTargetId}
              onChange={(e) => setReassignTargetId(e.target.value)}
              options={categories
                .filter((c) => c.id !== deleteTarget?.id)
                .map((c) => ({ label: c.name, value: c.id }))}
            />
          </FormField>
        ) : (
          <p className="text-sm text-[var(--color-slate)]">
            No resources are assigned to this category.
          </p>
        )}
      </Dialog>
    </div>
  );
}
