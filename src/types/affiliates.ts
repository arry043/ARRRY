import type { Database } from '@/types/database.generated';

export type AffiliateProgramStatus =
  | 'not_applied'
  | 'applied'
  | 'pending_approval'
  | 'approved'
  | 'active'
  | 'paused'
  | 'rejected'
  | 'expired';

export type AffiliateCommissionType = 'percentage' | 'fixed' | 'recurring' | 'custom';

export type AffiliateProgram = Database['public']['Tables']['affiliate_programs']['Row'];
export type AffiliateProgramInsert = Database['public']['Tables']['affiliate_programs']['Insert'];
export type AffiliateProgramUpdate = Database['public']['Tables']['affiliate_programs']['Update'];

export type PrivateResourceLink = Database['public']['Tables']['resource_links']['Row'];

export interface PublicOutboundLink {
  id: string;
  linkType: string;
  url: string;
  label: string;
  isAffiliate: boolean;
}
