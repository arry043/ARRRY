import { z } from 'zod';
import { getPublicEnv, getServerEnv, parseStrictBoolean } from '@/lib/env';

const supabaseUrlSchema = z
  .string()
  .url()
  .refine(
    (val) => val.startsWith('http://') || val.startsWith('https://'),
    'NEXT_PUBLIC_SUPABASE_URL must start with http:// or https://',
  );

const supabaseKeySchema = z.string().min(20, 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is invalid.');
const uuidSchema = z.string().uuid('ADMIN_USER_ID must be a valid UUID.');

export interface ResourcesFeatureConfig {
  resourcesEnabled: boolean;
  affiliateLinksEnabled: boolean;
  analyticsEnabled: boolean;
}

export interface ContactFeatureConfig {
  contactSubmissionEnabled: boolean;
  contactQueryManagementEnabled: boolean;
}

export interface SupabasePublicConfig {
  url: string;
  publishableKey: string;
}

export interface SupabaseAdminConfig extends SupabasePublicConfig {
  adminUserId: string;
}

export function getResourcesFeatureConfig(
  source: Record<string, string | undefined> = process.env,
): ResourcesFeatureConfig {
  const resourcesEnabled = parseStrictBoolean(source.RESOURCES_ENABLED, false);
  const affiliateLinksEnabled =
    resourcesEnabled && parseStrictBoolean(source.AFFILIATE_LINKS_ENABLED, false);
  const analyticsEnabled =
    resourcesEnabled && parseStrictBoolean(source.RESOURCE_ANALYTICS_ENABLED, false);
  return {
    resourcesEnabled,
    affiliateLinksEnabled,
    analyticsEnabled,
  };
}

export function getContactFeatureConfig(
  source: Record<string, string | undefined> = process.env,
): ContactFeatureConfig {
  return {
    contactSubmissionEnabled: parseStrictBoolean(source.CONTACT_SUBMISSION_ENABLED, false),
    contactQueryManagementEnabled: parseStrictBoolean(
      source.CONTACT_QUERY_MANAGEMENT_ENABLED,
      false,
    ),
  };
}

export function getPublicSupabaseConfig(
  source: Record<string, string | undefined> = process.env,
): SupabasePublicConfig | null {
  const { resourcesEnabled } = getResourcesFeatureConfig(source);
  const { contactSubmissionEnabled, contactQueryManagementEnabled } =
    getContactFeatureConfig(source);
  if (!resourcesEnabled && !contactSubmissionEnabled && !contactQueryManagementEnabled) {
    return null;
  }

  const pub = getPublicEnv(source);
  const urlParsed = supabaseUrlSchema.safeParse(pub.NEXT_PUBLIC_SUPABASE_URL);
  if (!urlParsed.success) {
    throw new Error(
      'Supabase feature is enabled, but NEXT_PUBLIC_SUPABASE_URL is missing or invalid.',
    );
  }

  const keyParsed = supabaseKeySchema.safeParse(pub.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!keyParsed.success) {
    throw new Error(
      'Supabase feature is enabled, but NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is missing or invalid.',
    );
  }

  return {
    url: urlParsed.data.replace(/\/+$/, ''),
    publishableKey: keyParsed.data,
  };
}

export function getAdminSupabaseConfig(
  source: Record<string, string | undefined> = process.env,
): SupabaseAdminConfig | null {
  if (typeof window !== 'undefined') {
    throw new Error('getAdminSupabaseConfig() must not be called in browser/client code.');
  }

  const publicConfig = getPublicSupabaseConfig(source);
  if (!publicConfig) {
    return null;
  }

  const server = getServerEnv(source);
  const adminParsed = uuidSchema.safeParse(server.ADMIN_USER_ID);
  if (!adminParsed.success) {
    throw new Error(
      'Resources feature is enabled, but ADMIN_USER_ID is missing or not a valid UUID.',
    );
  }

  return {
    ...publicConfig,
    adminUserId: adminParsed.data,
  };
}
