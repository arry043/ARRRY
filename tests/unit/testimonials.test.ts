import { describe, expect, it } from 'vitest';
import {
  getApprovedTestimonials,
  testimonialRecords,
} from '@/content/testimonials';
import {
  validateTestimonials,
  type TestimonialRecord,
} from '@/lib/content/testimonial-schema';

describe('Testimonials registry (Phase 10)', () => {
  it('contains zero fabricated testimonials by default', () => {
    expect(testimonialRecords).toHaveLength(0);
    expect(getApprovedTestimonials()).toHaveLength(0);
  });

  it('excludes pending and archived testimonials from approved queries', () => {
    const sample: readonly TestimonialRecord[] = validateTestimonials([
      {
        id: 't-approved',
        quote: 'Approved quote from a verified partner.',
        authorName: 'Verified Partner',
        designation: 'CTO',
        status: 'approved',
        approvalRef: 'email-approval-2026-12',
      },
      {
        id: 't-pending',
        quote: 'Pending quote awaiting written sign-off.',
        authorName: 'Pending Reviewer',
        designation: 'VP Engineering',
        status: 'pending',
        approvalRef: 'pending-review',
      },
      {
        id: 't-archived',
        quote: 'Archived quote no longer displayed publicly.',
        authorName: 'Former Reviewer',
        designation: 'Founder',
        status: 'archived',
        approvalRef: 'archived-2026',
      },
    ]);

    const approved = getApprovedTestimonials(sample);
    expect(approved).toHaveLength(1);
    expect(approved[0]?.id).toBe('t-approved');
  });

  it('rejects duplicate testimonial IDs', () => {
    const item: TestimonialRecord = {
      id: 'dup-id',
      quote: 'Valid quote length for testing duplicate detection.',
      authorName: 'Test Person',
      designation: 'Director',
      status: 'pending',
      approvalRef: 'ref-001',
    };

    expect(() => validateTestimonials([item, item])).toThrow(
      /Duplicate testimonial id/,
    );
  });
});
