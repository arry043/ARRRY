import 'server-only';
import { revalidatePath, revalidateTag } from 'next/cache';

export const RESOURCES_CACHE_TAG = 'arrry-resources';

export function revalidateResourcePaths(options?: {
  slug?: string | null;
  categorySlug?: string | null;
}) {
  revalidateTag(RESOURCES_CACHE_TAG);
  revalidatePath('/admin');
  revalidatePath('/admin/resources');
  revalidatePath('/admin/categories');
  revalidatePath('/admin/affiliates');
  revalidatePath('/resources');
  revalidatePath('/sitemap.xml');
  if (options?.slug) {
    revalidatePath(`/resources/${options.slug}`);
  }
  if (options?.categorySlug) {
    revalidatePath(`/resources/category/${options.categorySlug}`);
  }
}
