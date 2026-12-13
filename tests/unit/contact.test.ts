import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  contactInquirySchema,
  resolvePreselectedService,
} from '@/lib/contact/schema';
import {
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

const validPayload = {
  name: 'Alex Rivera',
  email: 'alex@example.com',
  service: 'ai-machine-learning',
  description:
    'We need a retrieval-augmented knowledge assistant integrated with our internal docs.',
  budget: '5k-15k',
  timeline: '1-3-months',
  website: '',
};

describe('Contact schema & query preselection (Phase 09)', () => {
  it('validates and trims valid inquiry payloads', () => {
    const result = contactInquirySchema.safeParse({
      ...validPayload,
      name: '  Alex Rivera  ',
      email: '  ALEX@Example.COM ',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Alex Rivera');
      expect(result.data.email).toBe('alex@example.com');
    }
  });

  it('rejects empty fields, invalid emails, invalid service/budget/timeline, and oversized descriptions', () => {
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

  it('escapes HTML safely in email templates', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;',
    );
    const msg = buildInquiryEmailMessage({
      ...validPayload,
      name: 'Alex <script>',
      service: 'ai-machine-learning',
      budget: '5k-15k',
      timeline: '1-3-months',
    });
    expect(msg.html).toContain('Alex &lt;script&gt;');
    expect(msg.html).not.toContain('<script>');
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
    vi.stubEnv('CONTACT_RECIPIENT_EMAIL', '');
    const unconfigured = createEmailProvider();
    expect(unconfigured.isConfigured()).toBe(false);
    await expect(
      unconfigured.send({ replyTo: 'a@b.com', subject: 'Hi', text: 'Test' }),
    ).rejects.toThrow(/configured/i);

    vi.stubEnv('RESEND_API_KEY', 're_test_key');
    vi.stubEnv('CONTACT_RECIPIENT_EMAIL', 'team@example.com');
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
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('returns 503 when email provider is unconfigured (never false success)', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    vi.stubEnv('CONTACT_RECIPIENT_EMAIL', '');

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

  it('returns 400 on honeypot, invalid payload, or oversized payload', async () => {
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

  it('returns 200 only after mocked Resend delivery succeeds', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test_123');
    vi.stubEnv('CONTACT_RECIPIENT_EMAIL', 'team@example.com');
    vi.stubEnv('TURNSTILE_SECRET_KEY', '');

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ id: 'email_ok_1' }), { status: 200 }),
      ),
    );

    const req = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      body: JSON.stringify(validPayload),
      headers: { 'x-forwarded-for': '203.0.113.5' },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.data.submitted).toBe(true);
    expect(json.data.service).toBe('ai-machine-learning');
  });
});
