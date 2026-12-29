import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPublicEnv, getServerEnv, parseStrictBoolean } from '@/lib/env';
import {
  getAdminSupabaseConfig,
  getPublicSupabaseConfig,
  getResourcesFeatureConfig,
} from '@/lib/supabase/config';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

const VALID_URL = 'http://127.0.0.1:54321';
const VALID_KEY = 'sb_publishable_test_key_1234567890';
const VALID_UUID = '11111111-1111-4111-8111-111111111111';

describe('Phase-02 Resources environment & Supabase client foundation', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('parses boolean strings strictly and never treats "false" as truthy', () => {
    expect(parseStrictBoolean(undefined, false)).toBe(false);
    expect(parseStrictBoolean('false', true)).toBe(false);
    expect(parseStrictBoolean('true', false)).toBe(true);
    expect(() => parseStrictBoolean('1', false)).toThrow(/Invalid boolean/);
    expect(() => parseStrictBoolean('yes', false)).toThrow(/Invalid boolean/);
  });

  it('CASE 1: defaults RESOURCES_ENABLED and AFFILIATE_LINKS_ENABLED to false without Supabase config', () => {
    const features = getResourcesFeatureConfig({});
    expect(features.resourcesEnabled).toBe(false);
    expect(features.affiliateLinksEnabled).toBe(false);
    expect(getPublicSupabaseConfig({})).toBeNull();
    expect(createPublicSupabaseClient({})).toBeNull();

    const pub = getPublicEnv({});
    const srv = getServerEnv({ NODE_ENV: 'test' });
    expect(pub.NEXT_PUBLIC_SITE_URL).toBe('http://localhost:3000');
    expect(srv.RESOURCES_ENABLED).toBe(false);
    expect(srv.AFFILIATE_LINKS_ENABLED).toBe(false);
  });

  it('CASE 2: invalid Supabase configuration does not break startup when RESOURCES_ENABLED=false', () => {
    const env = {
      RESOURCES_ENABLED: 'false',
      NEXT_PUBLIC_SUPABASE_URL: 'not-a-url',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'short',
      ADMIN_USER_ID: 'not-a-uuid',
    };
    expect(() => getPublicEnv(env)).not.toThrow();
    expect(() => getServerEnv(env)).not.toThrow();
    expect(getPublicSupabaseConfig(env)).toBeNull();
    expect(getAdminSupabaseConfig(env)).toBeNull();
    expect(createPublicSupabaseClient(env)).toBeNull();
  });

  it('CASE 3: fails safely with actionable redacted message when RESOURCES_ENABLED=true and config is missing or invalid', () => {
    expect(() =>
      getPublicSupabaseConfig({ RESOURCES_ENABLED: 'true' }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_URL is missing or invalid/);

    expect(() =>
      getPublicSupabaseConfig({
        RESOURCES_ENABLED: 'true',
        NEXT_PUBLIC_SUPABASE_URL: VALID_URL,
      }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is missing or invalid/);

    expect(() =>
      getAdminSupabaseConfig({
        RESOURCES_ENABLED: 'true',
        NEXT_PUBLIC_SUPABASE_URL: VALID_URL,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: VALID_KEY,
      }),
    ).toThrow(/ADMIN_USER_ID is missing or not a valid UUID/);
  });

  it('CASE 4 & 5: initializes public client when RESOURCES_ENABLED=true while keeping affiliates disabled', () => {
    const env = {
      RESOURCES_ENABLED: 'true',
      AFFILIATE_LINKS_ENABLED: 'false',
      NEXT_PUBLIC_SUPABASE_URL: VALID_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: VALID_KEY,
      ADMIN_USER_ID: VALID_UUID,
    };

    const features = getResourcesFeatureConfig(env);
    expect(features.resourcesEnabled).toBe(true);
    expect(features.affiliateLinksEnabled).toBe(false);

    const adminCfg = getAdminSupabaseConfig(env);
    expect(adminCfg).toEqual({
      url: VALID_URL,
      publishableKey: VALID_KEY,
      adminUserId: VALID_UUID,
    });

    const client = createPublicSupabaseClient(env);
    expect(client).not.toBeNull();
  });

  it('keeps AFFILIATE_LINKS_ENABLED false when RESOURCES_ENABLED=false', () => {
    const features = getResourcesFeatureConfig({
      RESOURCES_ENABLED: 'false',
      AFFILIATE_LINKS_ENABLED: 'true',
    });
    expect(features.resourcesEnabled).toBe(false);
    expect(features.affiliateLinksEnabled).toBe(false);
  });

  it('blocks getAdminSupabaseConfig() in browser contexts', () => {
    vi.stubGlobal('window', {});
    expect(() =>
      getAdminSupabaseConfig({
        RESOURCES_ENABLED: 'true',
        NEXT_PUBLIC_SUPABASE_URL: VALID_URL,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: VALID_KEY,
        ADMIN_USER_ID: VALID_UUID,
      }),
    ).toThrow(/must not be called in browser/);
  });
});
