import {
  validateTestimonials,
  type TestimonialRecord,
} from '@/lib/content/testimonial-schema';

/**
 * Canonical testimonial registry.
 *
 * Content integrity policy:
 * - Never add fabricated quotes, invented people, or unapproved company names.
 * - Only records with `status: 'approved'` and a verifiable `approvalRef` are
 *   exposed by `getApprovedTestimonials()`.
 */
export const testimonialRecords: readonly TestimonialRecord[] =
  validateTestimonials([]);

export function getApprovedTestimonials(
  records: readonly TestimonialRecord[] = testimonialRecords,
): readonly TestimonialRecord[] {
  return records.filter((record) => record.status === 'approved');
}
