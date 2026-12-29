export type ResourceBucket = 'resource-drafts' | 'resource-assets';

export function parseStoredImagePath(storedPath: string | null | undefined): {
  bucket: ResourceBucket;
  objectPath: string;
} | null {
  if (!storedPath) return null;
  if (storedPath.startsWith('resource-drafts:')) {
    return {
      bucket: 'resource-drafts',
      objectPath: storedPath.slice('resource-drafts:'.length),
    };
  }
  if (storedPath.startsWith('resource-assets:')) {
    return {
      bucket: 'resource-assets',
      objectPath: storedPath.slice('resource-assets:'.length),
    };
  }
  return {
    bucket: 'resource-assets',
    objectPath: storedPath,
  };
}

export function buildPublicAssetUrl(
  storedPath: string | null | undefined,
  supabaseUrl: string | null | undefined,
): string | null {
  const parsed = parseStoredImagePath(storedPath);
  if (!parsed || parsed.bucket !== 'resource-assets' || !supabaseUrl) {
    return null;
  }
  const base = supabaseUrl.replace(/\/+$/, '');
  return `${base}/storage/v1/object/public/resource-assets/${parsed.objectPath}`;
}
