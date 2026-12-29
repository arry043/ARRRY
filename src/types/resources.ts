import type { Database } from '@/types/database.generated';

export type ResourcePublicationStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export type ResourceExperienceLevel =
  | 'personally_used'
  | 'production_tested'
  | 'currently_exploring'
  | 'research_based'
  | 'arrry_product';

export type ResourcePricingModel = 'free' | 'freemium' | 'paid' | 'custom';

export type ResourceLinkType =
  | 'official_website'
  | 'affiliate_link'
  | 'documentation'
  | 'github_repo'
  | 'tutorial'
  | 'download'
  | 'promotional_offer';

export type ResourceRow = Database['public']['Tables']['resources']['Row'];
export type ResourceInsert = Database['public']['Tables']['resources']['Insert'];
export type ResourceUpdate = Database['public']['Tables']['resources']['Update'];

export type ResourceCategoryRow = Database['public']['Tables']['resource_categories']['Row'];
export type PublicResourceCategory = Database['public']['Views']['public_resource_categories']['Row'];
export type PublicResourceDetail = Database['public']['Views']['public_resources']['Row'];
export type PublicResourceLink = Database['public']['Views']['public_resource_links']['Row'];

export type PublicResourceCard = Pick<
  PublicResourceDetail,
  | 'id'
  | 'title'
  | 'slug'
  | 'tagline'
  | 'summary'
  | 'category_id'
  | 'category_slug'
  | 'category_name'
  | 'experience_level'
  | 'pricing_model'
  | 'license_type'
  | 'pricing_note'
  | 'logo_path'
  | 'logo_alt'
  | 'is_featured'
  | 'published_at'
>;

export type ResourceAnalyticsEvent = Database['public']['Tables']['resource_clicks']['Row'];
