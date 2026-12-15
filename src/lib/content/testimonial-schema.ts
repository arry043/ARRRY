import { z } from 'zod';

export const testimonialStatuses = ['approved', 'pending', 'archived'] as const;
export type TestimonialStatus = (typeof testimonialStatuses)[number];

export const testimonialSchema = z.object({
  id: z.string().min(2).max(80),
  quote: z.string().min(10).max(500),
  authorName: z.string().min(2).max(100),
  designation: z.string().min(2).max(120),
  organization: z.string().min(2).max(120).optional(),
  avatar: z
    .object({
      src: z
        .string()
        .min(1)
        .refine(
          (val) => val.startsWith('/') || val.startsWith('https://'),
          'Avatar src must be root-relative or https://',
        ),
      alt: z.string().min(2).max(160),
    })
    .optional(),
  status: z.enum(testimonialStatuses),
  approvalRef: z.string().min(3).max(160),
});

export type TestimonialRecord = z.infer<typeof testimonialSchema>;

export function validateTestimonials(
  records: readonly TestimonialRecord[],
): readonly TestimonialRecord[] {
  const seen = new Set<string>();
  return records.map((record, index) => {
    const parsed = testimonialSchema.safeParse(record);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ');
      throw new Error(`Invalid testimonial at index ${index}: ${issues}`);
    }
    if (seen.has(parsed.data.id)) {
      throw new Error(`Duplicate testimonial id "${parsed.data.id}"`);
    }
    seen.add(parsed.data.id);
    return parsed.data;
  });
}
