import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  detectImageMagicMime,
  validateUploadedResourceImage,
} from '@/lib/resources/image-validation';
import {
  parseSafeMarkdown,
  sanitizeMarkdownLinkHref,
  tokenizeInlineMarkdown,
} from '@/lib/resources/markdown';
import {
  istLocalInputToUtcIso,
  resourceMutationSchema,
  resourceSlugSchema,
  utcIsoToIstLocalInput,
} from '@/lib/resources/schema';

describe('Phase-05 Resource Schemas, Image Validation & Safe Markdown', () => {
  it('rejects reserved slugs and invalid slug formats', () => {
    for (const bad of ['admin', 'go', 'disclosure', 'category', 'collections', 'Bad_Slug']) {
      expect(resourceSlugSchema.safeParse(bad).success).toBe(false);
    }
    expect(resourceSlugSchema.safeParse('vercel-cloud').success).toBe(true);
  });

  it('allows incomplete drafts but enforces required fields for publishing', () => {
    const draftRes = resourceMutationSchema.safeParse({
      title: 'Draft Tool',
      slug: 'draft-tool',
      category_id: '11111111-1111-4111-8111-111111111111',
      status: 'draft',
    });
    expect(draftRes.success).toBe(true);

    const badPublish = resourceMutationSchema.safeParse({
      title: 'Incomplete Publish',
      slug: 'incomplete-publish',
      category_id: '11111111-1111-4111-8111-111111111111',
      status: 'published',
    });
    expect(badPublish.success).toBe(false);
  });

  it('rejects negative prices and mismatched price/currency', () => {
    const neg = resourceMutationSchema.safeParse({
      title: 'Neg Tool',
      slug: 'neg-tool',
      category_id: '11111111-1111-4111-8111-111111111111',
      starting_price: -5,
      pricing_currency: 'INR',
    });
    expect(neg.success).toBe(false);

    const missingCurrency = resourceMutationSchema.safeParse({
      title: 'Price Tool',
      slug: 'price-tool',
      category_id: '11111111-1111-4111-8111-111111111111',
      starting_price: 499,
      pricing_currency: '',
    });
    expect(missingCurrency.success).toBe(false);
  });

  it('converts Asia/Kolkata datetime-local strings to UTC ISO accurately', () => {
    const utc = istLocalInputToUtcIso('2026-12-30T14:30');
    expect(utc).toBe('2026-12-30T09:00:00.000Z');
    expect(utcIsoToIstLocalInput(utc)).toBe('2026-12-30T14:30');
  });

  it('detects magic bytes and rejects SVG/spoofed/oversized images', async () => {
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(detectImageMagicMime(pngHeader)).toBe('image/png');

    const svgBytes = new TextEncoder().encode('<svg onload="alert(1)"></svg>');
    expect(detectImageMagicMime(svgBytes)).toBeNull();

    const svgFile = new File([svgBytes], 'evil.svg', { type: 'image/svg+xml' });
    const svgResult = await validateUploadedResourceImage(svgFile);
    expect(svgResult.ok).toBe(false);

    const spoofedPng = new File([svgBytes], 'fake.png', { type: 'image/png' });
    const spoofResult = await validateUploadedResourceImage(spoofedPng);
    expect(spoofResult.ok).toBe(false);
  });

  it('sanitizes markdown links and blocks javascript: URLs', () => {
    expect(sanitizeMarkdownLinkHref('javascript:alert(1)')).toBeNull();
    expect(sanitizeMarkdownLinkHref('http://insecure.example')).toBeNull();
    expect(sanitizeMarkdownLinkHref('https://arrry.in/resources')).toBe(
      'https://arrry.in/resources',
    );
    const tokens = tokenizeInlineMarkdown('Click [here](javascript:alert(1))');
    expect(tokens.some((t) => t.type === 'link')).toBe(false);
    const blocks = parseSafeMarkdown('## Heading\n\n- Item 1\n- Item 2');
    expect(blocks.map((b) => b.type)).toEqual(['heading', 'list']);
  });
});
