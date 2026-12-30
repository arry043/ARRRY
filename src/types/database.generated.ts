export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_audit_logs: {
        Row: {
          action: string
          admin_user_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json
        }
        Insert: {
          action: string
          admin_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json
        }
        Update: {
          action?: string
          admin_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_logs_admin_user_id_fkey"
            columns: ["admin_user_id"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_users: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          last_login_at: string | null
          mfa_bootstrap_enabled: boolean
          mfa_enrolled_at: string | null
          role: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id: string
          is_active?: boolean
          last_login_at?: string | null
          mfa_bootstrap_enabled?: boolean
          mfa_enrolled_at?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          mfa_bootstrap_enabled?: boolean
          mfa_enrolled_at?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      affiliate_programs: {
        Row: {
          activated_at: string | null
          affiliate_account_ref: string | null
          allows_redirect: boolean
          approval_confirmed: boolean
          approved_at: string | null
          approved_creative_assets: string | null
          commission_currency: string | null
          commission_enabled: boolean
          commission_rate: number | null
          commission_type: string
          compliance_notes: string | null
          cookie_window_days: number | null
          coupon_promotion_permitted: boolean
          created_at: string
          custom_params_permitted: boolean
          direct_link_required: boolean
          expires_at: string | null
          fixed_commission_amount: number | null
          id: string
          last_verified_at: string | null
          merchant_name: string
          name: string
          network: string | null
          private_notes: string | null
          programme_url: string | null
          recurring_period: string | null
          status: string
          terms_url: string | null
          updated_at: string
        }
        Insert: {
          activated_at?: string | null
          affiliate_account_ref?: string | null
          allows_redirect?: boolean
          approval_confirmed?: boolean
          approved_at?: string | null
          approved_creative_assets?: string | null
          commission_currency?: string | null
          commission_enabled?: boolean
          commission_rate?: number | null
          commission_type?: string
          compliance_notes?: string | null
          cookie_window_days?: number | null
          coupon_promotion_permitted?: boolean
          created_at?: string
          custom_params_permitted?: boolean
          direct_link_required?: boolean
          expires_at?: string | null
          fixed_commission_amount?: number | null
          id?: string
          last_verified_at?: string | null
          merchant_name: string
          name: string
          network?: string | null
          private_notes?: string | null
          programme_url?: string | null
          recurring_period?: string | null
          status?: string
          terms_url?: string | null
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          affiliate_account_ref?: string | null
          allows_redirect?: boolean
          approval_confirmed?: boolean
          approved_at?: string | null
          approved_creative_assets?: string | null
          commission_currency?: string | null
          commission_enabled?: boolean
          commission_rate?: number | null
          commission_type?: string
          compliance_notes?: string | null
          cookie_window_days?: number | null
          coupon_promotion_permitted?: boolean
          created_at?: string
          custom_params_permitted?: boolean
          direct_link_required?: boolean
          expires_at?: string | null
          fixed_commission_amount?: number | null
          id?: string
          last_verified_at?: string | null
          merchant_name?: string
          name?: string
          network?: string | null
          private_notes?: string | null
          programme_url?: string | null
          recurring_period?: string | null
          status?: string
          terms_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      resource_categories: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      resource_clicks: {
        Row: {
          cta_placement: string
          event_id: string
          id: string
          is_affiliate: boolean
          link_type: string
          occurred_at: string
          referrer_host: string | null
          resource_id: string
          resource_link_id: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        Insert: {
          cta_placement?: string
          event_id: string
          id?: string
          is_affiliate?: boolean
          link_type: string
          occurred_at?: string
          referrer_host?: string | null
          resource_id: string
          resource_link_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          cta_placement?: string
          event_id?: string
          id?: string
          is_affiliate?: boolean
          link_type?: string
          occurred_at?: string
          referrer_host?: string | null
          resource_id?: string
          resource_link_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_clicks_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_clicks_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_clicks_resource_link_id_fkey"
            columns: ["resource_link_id"]
            isOneToOne: false
            referencedRelation: "public_resource_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_clicks_resource_link_id_fkey"
            columns: ["resource_link_id"]
            isOneToOne: false
            referencedRelation: "resource_links"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_links: {
        Row: {
          affiliate_program_id: string | null
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          is_primary: boolean
          is_verified: boolean
          label: string
          link_type: string
          resource_id: string
          sort_order: number
          starts_at: string | null
          updated_at: string
          url: string
          verified_at: string | null
        }
        Insert: {
          affiliate_program_id?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          is_primary?: boolean
          is_verified?: boolean
          label: string
          link_type: string
          resource_id: string
          sort_order?: number
          starts_at?: string | null
          updated_at?: string
          url: string
          verified_at?: string | null
        }
        Update: {
          affiliate_program_id?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          is_primary?: boolean
          is_verified?: boolean
          label?: string
          link_type?: string
          resource_id?: string
          sort_order?: number
          starts_at?: string | null
          updated_at?: string
          url?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_links_affiliate_program_id_fkey"
            columns: ["affiliate_program_id"]
            isOneToOne: false
            referencedRelation: "affiliate_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_links_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_links_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_slug_history: {
        Row: {
          created_at: string
          id: string
          old_slug: string
          resource_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          old_slug: string
          resource_id: string
        }
        Update: {
          created_at?: string
          id?: string
          old_slug?: string
          resource_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_slug_history_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_slug_history_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_views: {
        Row: {
          campaign: string | null
          event_id: string
          id: string
          medium: string | null
          occurred_at: string
          page_type: string
          referrer_host: string | null
          resource_id: string
          source: string | null
          utm_content: string | null
          utm_term: string | null
        }
        Insert: {
          campaign?: string | null
          event_id: string
          id?: string
          medium?: string | null
          occurred_at?: string
          page_type: string
          referrer_host?: string | null
          resource_id: string
          source?: string | null
          utm_content?: string | null
          utm_term?: string | null
        }
        Update: {
          campaign?: string | null
          event_id?: string
          id?: string
          medium?: string | null
          occurred_at?: string
          page_type?: string
          referrer_host?: string | null
          resource_id?: string
          source?: string | null
          utm_content?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_views_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_views_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          archived_at: string | null
          best_for: string[]
          billing_interval: string | null
          category_id: string
          cons: string[]
          cover_image_alt: string | null
          cover_image_path: string | null
          created_at: string
          created_by: string | null
          experience_level: string
          experience_note: string | null
          id: string
          is_featured: boolean
          key_features: string[]
          last_reviewed_at: string | null
          license_type: string | null
          logo_alt: string | null
          logo_path: string | null
          personal_recommendation: string | null
          practical_use_cases: string[]
          pricing_checked_at: string | null
          pricing_currency: string | null
          pricing_model: string
          pricing_note: string | null
          pros: string[]
          published_at: string | null
          related_blog_slugs: string[]
          related_project_slugs: string[]
          related_service_slugs: string[]
          review_body: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          starting_price: number | null
          status: string
          summary: string | null
          tagline: string | null
          think_twice_if: string[]
          title: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          archived_at?: string | null
          best_for?: string[]
          billing_interval?: string | null
          category_id: string
          cons?: string[]
          cover_image_alt?: string | null
          cover_image_path?: string | null
          created_at?: string
          created_by?: string | null
          experience_level?: string
          experience_note?: string | null
          id?: string
          is_featured?: boolean
          key_features?: string[]
          last_reviewed_at?: string | null
          license_type?: string | null
          logo_alt?: string | null
          logo_path?: string | null
          personal_recommendation?: string | null
          practical_use_cases?: string[]
          pricing_checked_at?: string | null
          pricing_currency?: string | null
          pricing_model?: string
          pricing_note?: string | null
          pros?: string[]
          published_at?: string | null
          related_blog_slugs?: string[]
          related_project_slugs?: string[]
          related_service_slugs?: string[]
          review_body?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          starting_price?: number | null
          status?: string
          summary?: string | null
          tagline?: string | null
          think_twice_if?: string[]
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          best_for?: string[]
          billing_interval?: string | null
          category_id?: string
          cons?: string[]
          cover_image_alt?: string | null
          cover_image_path?: string | null
          created_at?: string
          created_by?: string | null
          experience_level?: string
          experience_note?: string | null
          id?: string
          is_featured?: boolean
          key_features?: string[]
          last_reviewed_at?: string | null
          license_type?: string | null
          logo_alt?: string | null
          logo_path?: string | null
          personal_recommendation?: string | null
          practical_use_cases?: string[]
          pricing_checked_at?: string | null
          pricing_currency?: string | null
          pricing_model?: string
          pricing_note?: string | null
          pros?: string[]
          published_at?: string | null
          related_blog_slugs?: string[]
          related_project_slugs?: string[]
          related_service_slugs?: string[]
          review_body?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          starting_price?: number | null
          status?: string
          summary?: string | null
          tagline?: string | null
          think_twice_if?: string[]
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resources_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "public_resource_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resources_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "resource_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resources_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resources_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_resource_categories: {
        Row: {
          description: string | null
          icon: string | null
          id: string | null
          name: string | null
          slug: string | null
          sort_order: number | null
        }
        Insert: {
          description?: string | null
          icon?: string | null
          id?: string | null
          name?: string | null
          slug?: string | null
          sort_order?: number | null
        }
        Update: {
          description?: string | null
          icon?: string | null
          id?: string | null
          name?: string | null
          slug?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      public_resource_links: {
        Row: {
          allows_redirect: boolean | null
          id: string | null
          is_affiliate: boolean | null
          is_primary: boolean | null
          label: string | null
          link_type: string | null
          resource_id: string | null
          sort_order: number | null
          url: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_links_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_links_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      public_resources: {
        Row: {
          best_for: string[] | null
          billing_interval: string | null
          category_id: string | null
          category_name: string | null
          category_slug: string | null
          cons: string[] | null
          cover_image_alt: string | null
          cover_image_path: string | null
          created_at: string | null
          experience_level: string | null
          experience_note: string | null
          id: string | null
          is_featured: boolean | null
          key_features: string[] | null
          last_reviewed_at: string | null
          license_type: string | null
          logo_alt: string | null
          logo_path: string | null
          personal_recommendation: string | null
          practical_use_cases: string[] | null
          pricing_checked_at: string | null
          pricing_currency: string | null
          pricing_model: string | null
          pricing_note: string | null
          pros: string[] | null
          published_at: string | null
          related_blog_slugs: string[] | null
          related_project_slugs: string[] | null
          related_service_slugs: string[] | null
          review_body: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          sort_order: number | null
          starting_price: number | null
          summary: string | null
          tagline: string | null
          think_twice_if: string[] | null
          title: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resources_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "public_resource_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resources_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "resource_categories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      check_auth_rate_limit: {
        Args: {
          p_key_hash: string
          p_namespace: string
          p_record_hit: boolean
          p_server_secret: string
        }
        Returns: {
          allowed: boolean
          retry_after_seconds: number
        }[]
      }
      complete_owner_mfa_bootstrap: { Args: never; Returns: undefined }
      record_owner_login: { Args: never; Returns: undefined }
      record_resource_click: {
        Args: {
          p_cta_placement: string
          p_event_id?: string
          p_is_affiliate?: boolean
          p_link_type: string
          p_referrer_host?: string
          p_resource_id: string
          p_resource_link_id: string
          p_utm_campaign?: string
          p_utm_content?: string
          p_utm_medium?: string
          p_utm_source?: string
          p_utm_term?: string
        }
        Returns: boolean
      }
      record_resource_view: {
        Args: {
          p_campaign?: string
          p_event_id?: string
          p_medium?: string
          p_page_type: string
          p_referrer_host?: string
          p_resource_id: string
          p_source?: string
          p_utm_content?: string
          p_utm_term?: string
        }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

