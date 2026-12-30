import { createHmac } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  normalizeOptionalPhone,
  toSafeTelUri,
} from '@/lib/contact/phone';
import { renderReplyTemplate } from '@/lib/contact/template-helpers';
import { archiveQueryActionFallback } from '@/components/admin/queries/query-client-helpers';
import { POST as ResendWebhookPOST } from '@/app/api/webhooks/resend/route';

const mockWebhookRpc = vi.fn();

vi.mock('@/lib/supabase/public', () => ({
  createPublicSupabaseClient: () => ({
    rpc: mockWebhookRpc,
  }),
}));

describe('Optional international phone normalization & tel URI', () => {
  it('treats empty or standalone +91 as null without error', () => {
    expect(normalizeOptionalPhone('', 'IN')).toEqual({
      valid: true,
      e164: null,
      country: null,
    });
    expect(normalizeOptionalPhone('+91', 'IN')).toEqual({
      valid: true,
      e164: null,
      country: null,
    });
    expect(normalizeOptionalPhone('   ', 'US')).toEqual({
      valid: true,
      e164: null,
      country: null,
    });
  });

  it('normalizes Indian and international formatted numbers to E.164', () => {
    expect(normalizeOptionalPhone('098765-43210', 'IN')).toEqual({
      valid: true,
      e164: '+919876543210',
      country: 'IN',
    });
    expect(normalizeOptionalPhone('(415) 555-2671', 'US')).toEqual({
      valid: true,
      e164: '+14155552671',
      country: 'US',
    });
    expect(normalizeOptionalPhone('+44 20 7946 0958', 'GB')).toEqual({
      valid: true,
      e164: '+442079460958',
      country: 'GB',
    });
  });

  it('rejects malformed numbers and produces safe tel: URIs only for valid E.164', () => {
    expect(normalizeOptionalPhone('12345', 'IN').valid).toBe(false);
    expect(normalizeOptionalPhone('abc-phone', 'IN').valid).toBe(false);
    expect(toSafeTelUri('+919876543210')).toBe('tel:+919876543210');
    expect(toSafeTelUri('javascript:alert(1)')).toBeNull();
    expect(toSafeTelUri(null)).toBeNull();
  });
});

describe('Reply templates & query helpers', () => {
  it('interpolates safe placeholders into subject and body', () => {
    const out = renderReplyTemplate(
      'Hi {{first_name}}, regarding {{service_name}} ({{query_reference}}) — {{owner_name}} at {{website_url}}',
      {
        clientName: 'Rahul Sharma',
        firstName: 'Rahul',
        serviceName: 'Web Development',
        queryReference: 'ARQ-2026-000001',
      },
    );
    expect(out).toBe(
      'Hi Rahul, regarding Web Development (ARQ-2026-000001) — Mohd Arif Ansari at https://arrry.in',
    );
  });

  it('toggles archive/restore status safely', () => {
    expect(archiveQueryActionFallback('new')).toBe('archived');
    expect(archiveQueryActionFallback('archived')).toBe('new');
  });
});

describe('Resend webhook signature verification & deduplication', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    mockWebhookRpc.mockReset();
  });

  it('rejects invalid signatures and processes valid signed events', async () => {
    const rawSecret = Buffer.from('super-secret-webhook-key-1234').toString('base64');
    vi.stubEnv('RESEND_WEBHOOK_SECRET', `whsec_${rawSecret}`);
    vi.stubEnv('CONTACT_RATE_LIMIT_SECRET', 'test-contact-secret-1234567890');

    const badReq = new NextRequest('http://localhost:3000/api/webhooks/resend', {
      method: 'POST',
      body: JSON.stringify({ type: 'email.delivered', data: { email_id: 'em_1' } }),
      headers: {
        'svix-id': 'msg_1',
        'svix-timestamp': String(Math.floor(Date.now() / 1000)),
        'svix-signature': 'v1,invalid',
      },
    });
    expect((await ResendWebhookPOST(badReq)).status).toBe(401);

    const payload = JSON.stringify({
      type: 'email.delivered',
      created_at: new Date().toISOString(),
      data: { email_id: 'em_1' },
    });
    const ts = String(Math.floor(Date.now() / 1000));
    const svixId = 'msg_valid_1';
    const sig = createHmac('sha256', Buffer.from(rawSecret, 'base64'))
      .update(`${svixId}.${ts}.${payload}`)
      .digest('base64');

    mockWebhookRpc.mockResolvedValue({
      data: [{ deduplicated: false, updated_message: true }],
      error: null,
    });

    const goodReq = new NextRequest('http://localhost:3000/api/webhooks/resend', {
      method: 'POST',
      body: payload,
      headers: {
        'svix-id': svixId,
        'svix-timestamp': ts,
        'svix-signature': `v1,${sig}`,
      },
    });
    const goodRes = await ResendWebhookPOST(goodReq);
    expect(goodRes.status).toBe(200);
    const json = await goodRes.json();
    expect(json.data.received).toBe(true);
    expect(json.data.updated).toBe(true);
  });
});
