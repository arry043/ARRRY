import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('server-only', () => ({}));
import {
  contactInquirySchema,
  resolvePreselectedService,
} from '@/lib/contact/schema';
import {
  buildCustomerReplyEmail,
  buildInquiryEmailMessage,
  createEmailProvider,
  escapeHtml,
} from '@/lib/server/email';
import {
  checkDuplicateSubmission,
  checkInquiryRateLimit,
  resetRateLimitStoreForTests,
} from '@/lib/server/rate-limit';
import { verifyTurnstileToken } from '@/lib/server/turnstile';
import { POST } from '@/app/api/contact/route';

const mockRpc = vi.fn();

vi.mock('@/lib/supabase/public', () => ({
  createPublicSupabaseClient: () => ({
    rpc: mockRpc,
  }),
}));

const validPayload = {
  name: 'Alex Rivera',
  email: 'alex+project@example.com',
  phone: '',
  phoneCountry: 'IN',
  service: 'ai-machine-learning',
  description:
    'We need a retrieval-augmented knowledge assistant integrated with our internal docs.',
  budget: '5k-15k',
  timeline: '1-3-months',
  website: '',
};

describe('Contact schema & query preselection (Phase 09 / 16)', () => {
  it('validates and trims valid inquiry payloads including plus aliases and unicode names', () => {
    const result = contactInquirySchema.safeParse({
      ...validPayload,
      name: '  José María Álvarez  ',
      email: '  ALEX+Tag@Example.COM ',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('José María Álvarez');
      expect(result.data.email).toBe('ALEX+Tag@Example.COM');
      expect(result.data.normalizedEmail).toBe('alex+tag@example.com');
      expect(result.data.phoneE164).toBeNull();
    }
  });

  it('rejects empty fields, header injection, invalid emails, invalid service/budget/timeline, and oversized descriptions', () => {
    expect(
      contactInquirySchema.safeParse({
        ...validPayload,
        name: '   ',
      }).success,
    ).toBe(false);

    expect(
      contactInquirySchema.safeParse({
        ...validPayload,
        email: 'not-an-email',
      }).success,
    ).toBe(false);

    expect(
      contactInquirySchema.safeParse({
        ...validPayload,
        email: 'alex@example.com\r\nBcc: evil@attacker.com',
      }).success,
    ).toBe(false);

    expect(
      contactInquirySchema.safeParse({
        ...validPayload,
        service: 'arbitrary-service',
      }).success,
    ).toBe(false);

    expect(
      contactInquirySchema.safeParse({
        ...validPayload,
        budget: 'free',
      }).success,
    ).toBe(false);

    expect(
      contactInquirySchema.safeParse({
        ...validPayload,
        timeline: 'yesterday',
      }).success,
    ).toBe(false);

    expect(
      contactInquirySchema.safeParse({
        ...validPayload,
        description: 'short',
      }).success,
    ).toBe(false);

    expect(
      contactInquirySchema.safeParse({
        ...validPayload,
        description: 'x'.repeat(2005),
      }).success,
    ).toBe(false);
  });

  it('preselects only approved service slugs and falls back to not-sure', () => {
    expect(resolvePreselectedService('web-development')).toBe(
      'web-development',
    );
    expect(resolvePreselectedService('unknown-slug')).toBe('not-sure');
    expect(resolvePreselectedService(null)).toBe('not-sure');
  });
});

describe('Contact security, email escaping, rate limit & Turnstile', () => {
  beforeEach(() => {
    resetRateLimitStoreForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('escapes HTML safely in email templates and never leaks owner personal email in customer replies', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;',
    );
    const parsed = contactInquirySchema.parse({
      ...validPayload,
      name: 'Alex <script>',
    });
    const msg = buildInquiryEmailMessage(parsed);
    expect(msg.html).toContain('Alex &lt;script&gt;');
    expect(msg.html).not.toContain('<script>');

    const customerReply = buildCustomerReplyEmail({
      referenceId: 'ARQ-2026-000001',
      subject: 'Re: Your Inquiry\r\nBcc: evil@example.com',
      bodyText: 'Hello **Alex**, see https://arrry.in/work for details.',
    });
    expect(customerReply.subject).not.toContain('\n');
    expect(customerReply.html).toContain('<strong>Alex</strong>');
    expect(customerReply.html).toContain('https://arrry.in/work');
    expect(customerReply.html).not.toContain('arifquerry@gmail.com');
  });

  it('enforces rate limits and duplicate submission protection', () => {
    for (let i = 0; i < 5; i++) {
      expect(checkInquiryRateLimit('192.0.2.10', 1000).allowed).toBe(true);
    }
    expect(checkInquiryRateLimit('192.0.2.10', 1000).allowed).toBe(false);

    expect(
      checkDuplicateSubmission('a@b.com', 'web-development', 'Build app', 1000),
    ).toBe(false);
    expect(
      checkDuplicateSubmission('a@b.com', 'web-development', 'Build app', 2000),
    ).toBe(true);
  });

  it('verifies Turnstile only when TURNSTILE_SECRET_KEY is configured', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', '');
    const disabled = await verifyTurnstileToken(undefined);
    expect(disabled).toEqual({ enabled: false, verified: true });

    vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-secret');
    const missingToken = await verifyTurnstileToken('');
    expect(missingToken).toEqual({ enabled: true, verified: false });

    const mockFetch = vi.fn(async () =>
      new Response(JSON.stringify({ success: true }), { status: 200 }),
    ) as unknown as typeof fetch;
    const valid = await verifyTurnstileToken('valid-token', '1.2.3.4', mockFetch);
    expect(valid).toEqual({ enabled: true, verified: true });
  });

  it('throws ConfigurationError when Resend env vars are missing and delivers when configured', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    vi.stubEnv('CONTACT_OWNER_EMAIL', '');
    vi.stubEnv('CONTACT_RECIPIENT_EMAIL', '');
    const unconfigured = createEmailProvider();
    expect(unconfigured.isConfigured()).toBe(false);
    await expect(
      unconfigured.send({ replyTo: 'a@b.com', subject: 'Hi', text: 'Test' }),
    ).rejects.toThrow(/configured/i);

    vi.stubEnv('RESEND_API_KEY', 're_test_key');
    vi.stubEnv('CONTACT_OWNER_EMAIL', 'team@example.com');
    const mockFetch = vi.fn(async () =>
      new Response(JSON.stringify({ id: 'msg_123' }), { status: 200 }),
    ) as unknown as typeof fetch;
    const configured = createEmailProvider(mockFetch);
    const res = await configured.send({
      replyTo: 'a@b.com',
      subject: 'Hi',
      text: 'Test',
    });
    expect(res).toEqual({ delivered: true, provider: 'resend', messageId: 'msg_123' });
  });
});

describe('POST /api/contact route handler', () => {
  beforeEach(() => {
    resetRateLimitStoreForTests();
    mockRpc.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('returns 503 when CONTACT_SUBMISSION_ENABLED is false (never false success)', async () => {
    vi.stubEnv('CONTACT_SUBMISSION_ENABLED', 'false');

    const req = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify(validPayload),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.error.code).toBe('CONFIGURATION_ERROR');
  });

  it('returns 400 on honeypot or invalid payload', async () => {
    vi.stubEnv('CONTACT_SUBMISSION_ENABLED', 'true');

    const botReq = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({ ...validPayload, website: 'https://spam.invalid' }),
    });
    expect((await POST(botReq)).status).toBe(400);

    const badReq = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({ name: '', email: 'bad' }),
    });
    const badRes = await POST(badReq);
    expect(badRes.status).toBe(400);
    const badJson = await badRes.json();
    expect(badJson.error.fieldErrors).toBeDefined();
  });

  it('persists inquiry atomically, generates reference ID, and preserves inquiry even if Resend temporarily fails', async () => {
    vi.stubEnv('CONTACT_SUBMISSION_ENABLED', 'true');
    vi.stubEnv('CONTACT_RATE_LIMIT_SECRET', 'test-contact-secret-1234567890');
    vi.stubEnv('CONTACT_OWNER_EMAIL', 'arifquerry@gmail.com');
    vi.stubEnv('RESEND_API_KEY', 're_test_123');
    vi.stubEnv('TURNSTILE_SECRET_KEY', '');

    mockRpc.mockImplementation(async (fnName: string) => {
      if (fnName === 'check_contact_rate_limit') {
        return { data: [{ allowed: true, retry_after_seconds: 0 }], error: null };
      }
      if (fnName === 'submit_contact_inquiry_atomic') {
        return {
          data: [
            {
              query_id: '11111111-1111-4111-8111-111111111111',
              reference_id: 'ARQ-2026-000001',
              message_id: '22222222-2222-4222-8222-222222222222',
              outbox_id: '33333333-3333-4333-8333-333333333333',
              is_duplicate: false,
            },
          ],
          error: null,
        };
      }
      if (fnName === 'claim_contact_outbox_item') {
        return {
          data: [
            {
              id: '33333333-3333-4333-8333-333333333333',
              query_id: '11111111-1111-4111-8111-111111111111',
              message_id: '22222222-2222-4222-8222-222222222222',
              email_type: 'owner_notification',
              idempotency_key: 'owner-notify:11111111',
              recipient_email: 'arifquerry@gmail.com',
              reply_to_email: 'alex+project@example.com',
              subject: 'New Project Inquiry',
              body_text: 'Body',
              body_html: '<p>Body</p>',
              attempt_count: 1,
            },
          ],
          error: null,
        };
      }
      return { data: null, error: null };
    });

    // Simulate temporary Resend 500 — inquiry must still succeed (persisted in DB)
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('Provider down', { status: 500 })),
    );

    const req = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        ...validPayload,
        idempotencyKey: 'idem-1234567890',
      }),
      headers: { 'x-forwarded-for': '203.0.113.5' },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.data.submitted).toBe(true);
    expect(json.data.referenceId).toBe('ARQ-2026-000001');
  });
});
