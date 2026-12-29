import 'server-only';

export const MAX_RESOURCE_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MiB

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/avif',
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

const MIME_EXT: Record<AllowedImageMime, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export interface ValidatedImageBuffer {
  mime: AllowedImageMime;
  ext: string;
  bytes: Uint8Array;
}

/**
 * Inspects file magic bytes to verify genuine image format (prevents spoofed SVG/HTML/executables).
 */
export function detectImageMagicMime(bytes: Uint8Array): AllowedImageMime | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70 &&
    bytes[8] === 0x61 &&
    bytes[9] === 0x76 &&
    bytes[10] === 0x69
  ) {
    return 'image/avif';
  }

  return null;
}

export async function validateUploadedResourceImage(
  file: File,
): Promise<{ ok: true; data: ValidatedImageBuffer } | { ok: false; error: string }> {
  if (!file || file.size === 0) {
    return { ok: false, error: 'Select an image file to upload.' };
  }

  if (file.size > MAX_RESOURCE_IMAGE_BYTES) {
    return { ok: false, error: 'Image must be 2 MiB or smaller.' };
  }

  if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
    return { ok: false, error: 'SVG uploads are not permitted. Use PNG, JPEG, WebP, or AVIF.' };
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const detectedMime = detectImageMagicMime(bytes);

  if (!detectedMime) {
    return {
      ok: false,
      error: 'Unsupported or corrupted image file. Upload PNG, JPEG, WebP, or AVIF.',
    };
  }

  if (
    file.type &&
    (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type) &&
    file.type !== detectedMime
  ) {
    return {
      ok: false,
      error: 'File contents do not match the declared image format.',
    };
  }

  return {
    ok: true,
    data: {
      mime: detectedMime,
      ext: MIME_EXT[detectedMime],
      bytes,
    },
  };
}

export function buildStorageObjectPath(
  resourceId: string,
  kind: 'logo' | 'cover',
  assetId: string,
  ext: string,
): string {
  return `resources/${resourceId}/${kind}/${assetId}.${ext}`;
}
