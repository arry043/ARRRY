'use server';

import { requireAdmin, requireAdminAction } from '@/lib/server/admin-auth';
import { categoryInputSchema } from '@/lib/resources/schema';
import { revalidateResourcePaths } from '@/lib/resources/revalidate';

export interface AdminCategoryWithCount {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  resourceCount: number;
  publicResourceCount: number;
}

export interface CategoryActionResult {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export async function listAdminCategoriesWithCounts(): Promise<AdminCategoryWithCount[]> {
  const { supabase } = await requireAdmin();

  const [{ data: categories, error: catErr }, { data: resources, error: resErr }] =
    await Promise.all([
      supabase
        .from('resource_categories')
        .select('id, name, slug, description, icon, sort_order, is_active, created_at, updated_at')
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true }),
      supabase
        .from('resources')
        .select('category_id, status, archived_at'),
    ]);

  if (catErr) {
    throw new Error('Unable to load categories.');
  }

  const counts = new Map<string, { total: number; pub: number }>();
  if (!resErr && resources) {
    for (const r of resources) {
      const entry = counts.get(r.category_id) ?? { total: 0, pub: 0 };
      if (r.status !== 'archived' && !r.archived_at) {
        entry.total += 1;
        if (r.status === 'published' || r.status === 'scheduled') {
          entry.pub += 1;
        }
      }
      counts.set(r.category_id, entry);
    }
  }

  return (categories ?? []).map((c) => {
    const cCounts = counts.get(c.id) ?? { total: 0, pub: 0 };
    return {
      ...c,
      resourceCount: cCounts.total,
      publicResourceCount: cCounts.pub,
    };
  });
}

export async function createCategoryAction(
  payload: unknown,
): Promise<CategoryActionResult> {
  const { supabase } = await requireAdminAction();
  const parsed = categoryInputSchema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return {
      ok: false,
      message: 'Please correct the highlighted category fields.',
      fieldErrors,
    };
  }

  const { error } = await supabase.from('resource_categories').insert(parsed.data);
  if (error) {
    if (error.code === '23505') {
      return {
        ok: false,
        message: 'A category with this slug already exists.',
        fieldErrors: { slug: ['Slug must be unique.'] },
      };
    }
    return { ok: false, message: 'Unable to create category.' };
  }

  revalidateResourcePaths({ categorySlug: parsed.data.slug });
  return { ok: true, message: 'Category created.' };
}

export async function updateCategoryAction(
  id: string,
  payload: unknown,
): Promise<CategoryActionResult> {
  const { supabase } = await requireAdminAction();
  const parsed = categoryInputSchema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return {
      ok: false,
      message: 'Please correct the highlighted category fields.',
      fieldErrors,
    };
  }

  const { error } = await supabase
    .from('resource_categories')
    .update(parsed.data)
    .eq('id', id);

  if (error) {
    if (error.code === '23505') {
      return {
        ok: false,
        message: 'A category with this slug already exists.',
        fieldErrors: { slug: ['Slug must be unique.'] },
      };
    }
    return { ok: false, message: 'Unable to update category.' };
  }

  revalidateResourcePaths({ categorySlug: parsed.data.slug });
  return { ok: true, message: 'Category updated.' };
}

export async function toggleCategoryActiveAction(
  id: string,
  nextActive: boolean,
): Promise<CategoryActionResult> {
  const { supabase } = await requireAdminAction();

  const { data: updated, error } = await supabase
    .from('resource_categories')
    .update({ is_active: nextActive })
    .eq('id', id)
    .select('slug')
    .single();

  if (error || !updated) {
    return { ok: false, message: 'Unable to update category status.' };
  }

  revalidateResourcePaths({ categorySlug: updated.slug });
  return {
    ok: true,
    message: nextActive ? 'Category activated.' : 'Category deactivated.',
  };
}

export async function deleteOrReassignCategoryAction({
  categoryId,
  reassignToCategoryId,
}: {
  categoryId: string;
  reassignToCategoryId?: string | null;
}): Promise<CategoryActionResult> {
  const { supabase } = await requireAdminAction();

  if (reassignToCategoryId && reassignToCategoryId === categoryId) {
    return { ok: false, message: 'Select a different target category for reassignment.' };
  }

  const { count: refCount, error: countErr } = await supabase
    .from('resources')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', categoryId);

  if (countErr) {
    return { ok: false, message: 'Unable to verify category references.' };
  }

  if ((refCount ?? 0) > 0) {
    if (!reassignToCategoryId) {
      return {
        ok: false,
        message: `This category has ${refCount} resource(s). Select a target category to reassign them before deleting.`,
      };
    }

    const { error: moveErr } = await supabase
      .from('resources')
      .update({ category_id: reassignToCategoryId })
      .eq('category_id', categoryId);

    if (moveErr) {
      return { ok: false, message: 'Unable to reassign resources to target category.' };
    }
  }

  const { error: delErr } = await supabase
    .from('resource_categories')
    .delete()
    .eq('id', categoryId);

  if (delErr) {
    return { ok: false, message: 'Unable to delete category.' };
  }

  revalidateResourcePaths();
  return { ok: true, message: 'Category removed.' };
}
