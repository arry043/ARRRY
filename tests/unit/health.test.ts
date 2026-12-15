import { describe, expect, it } from 'vitest';
import { GET } from '@/app/api/health/route';

describe('GET /api/health', () => {
  it('returns 200 with safe health payload and no-store cache control', async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');

    const body = (await response.json()) as {
      ok: boolean;
      status: string;
      timestamp: string;
    };
    expect(body.ok).toBe(true);
    expect(body.status).toBe('healthy');
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
  });
});
