export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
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
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
        }
        Update: {
          action?: string
          admin_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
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
        ComputedFields: never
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
      affiliate_payout_items: {
        Row: {
          allocated_base_amount: number
          created_at: string
          id: string
          payout_id: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          allocated_base_amount: number
          created_at?: string
          id?: string
          payout_id: string
          transaction_id: string
        }
        Update: {
          allocated_base_amount?: number
          created_at?: string
          id?: string
          payout_id?: string
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_payout_items_payout_id_fkey"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "affiliate_payouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_payout_items_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "affiliate_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_payouts: {
        Row: {
          affiliate_program_id: string
          attachment_path: string | null
          base_currency: string
          base_currency_amount: number
          created_at: string
          currency: string
          exchange_rate: number
          exchange_rate_date: string | null
          exchange_rate_source: string | null
          external_payout_reference: string | null
          fees: number
          gross_amount: number
          id: string
          net_amount: number | null
          notes: string | null
          payment_method: string
          payout_date: string
          status: string
          updated_at: string
          withholding_amount: number
        }
        ComputedFields: never
        Insert: {
          affiliate_program_id: string
          attachment_path?: string | null
          base_currency?: string
          base_currency_amount: number
          created_at?: string
          currency?: string
          exchange_rate?: number
          exchange_rate_date?: string | null
          exchange_rate_source?: string | null
          external_payout_reference?: string | null
          fees?: number
          gross_amount: number
          id?: string
          net_amount?: never
          notes?: string | null
          payment_method?: string
          payout_date?: string
          status?: string
          updated_at?: string
          withholding_amount?: number
        }
        Update: {
          affiliate_program_id?: string
          attachment_path?: string | null
          base_currency?: string
          base_currency_amount?: number
          created_at?: string
          currency?: string
          exchange_rate?: number
          exchange_rate_date?: string | null
          exchange_rate_source?: string | null
          external_payout_reference?: string | null
          fees?: number
          gross_amount?: number
          id?: string
          net_amount?: never
          notes?: string | null
          payment_method?: string
          payout_date?: string
          status?: string
          updated_at?: string
          withholding_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_payouts_affiliate_program_id_fkey"
            columns: ["affiliate_program_id"]
            isOneToOne: false
            referencedRelation: "affiliate_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_programs: {
        Row: {
          activated_at: string | null
          affiliate_account_ref: string | null
          allows_coupons: boolean
          allows_redirect: boolean
          application_date: string | null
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
          last_review_date: string | null
          last_verified_at: string | null
          merchant_name: string
          minimum_payout: number | null
          name: string
          network: string | null
          payment_schedule: string | null
          private_notes: string | null
          programme_url: string | null
          recurring_duration: string | null
          recurring_period: string | null
          status: string
          terms_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          affiliate_account_ref?: string | null
          allows_coupons?: boolean
          allows_redirect?: boolean
          application_date?: string | null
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
          last_review_date?: string | null
          last_verified_at?: string | null
          merchant_name: string
          minimum_payout?: number | null
          name: string
          network?: string | null
          payment_schedule?: string | null
          private_notes?: string | null
          programme_url?: string | null
          recurring_duration?: string | null
          recurring_period?: string | null
          status?: string
          terms_url?: string | null
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          affiliate_account_ref?: string | null
          allows_coupons?: boolean
          allows_redirect?: boolean
          application_date?: string | null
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
          last_review_date?: string | null
          last_verified_at?: string | null
          merchant_name?: string
          minimum_payout?: number | null
          name?: string
          network?: string | null
          payment_schedule?: string | null
          private_notes?: string | null
          programme_url?: string | null
          recurring_duration?: string | null
          recurring_period?: string | null
          status?: string
          terms_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      affiliate_transactions: {
        Row: {
          affiliate_program_id: string
          base_currency: string
          base_currency_amount: number
          campaign_id: string | null
          commission_amount: number
          confirmation_date: string | null
          conversion_date: string | null
          created_at: string
          currency: string
          exchange_rate: number
          exchange_rate_date: string | null
          exchange_rate_source: string | null
          external_transaction_id: string | null
          id: string
          notes: string | null
          order_amount: number | null
          resource_id: string | null
          resource_link_id: string | null
          reversal_date: string | null
          source: string
          status: string
          transaction_date: string
          transaction_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliate_program_id: string
          base_currency?: string
          base_currency_amount: number
          campaign_id?: string | null
          commission_amount: number
          confirmation_date?: string | null
          conversion_date?: string | null
          created_at?: string
          currency?: string
          exchange_rate?: number
          exchange_rate_date?: string | null
          exchange_rate_source?: string | null
          external_transaction_id?: string | null
          id?: string
          notes?: string | null
          order_amount?: number | null
          resource_id?: string | null
          resource_link_id?: string | null
          reversal_date?: string | null
          source?: string
          status?: string
          transaction_date?: string
          transaction_type?: string
          updated_at?: string
        }
        Update: {
          affiliate_program_id?: string
          base_currency?: string
          base_currency_amount?: number
          campaign_id?: string | null
          commission_amount?: number
          confirmation_date?: string | null
          conversion_date?: string | null
          created_at?: string
          currency?: string
          exchange_rate?: number
          exchange_rate_date?: string | null
          exchange_rate_source?: string | null
          external_transaction_id?: string | null
          id?: string
          notes?: string | null
          order_amount?: number | null
          resource_id?: string | null
          resource_link_id?: string | null
          reversal_date?: string | null
          source?: string
          status?: string
          transaction_date?: string
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_transactions_affiliate_program_id_fkey"
            columns: ["affiliate_program_id"]
            isOneToOne: false
            referencedRelation: "affiliate_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_transactions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "resource_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_transactions_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_transactions_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_transactions_resource_link_id_fkey"
            columns: ["resource_link_id"]
            isOneToOne: false
            referencedRelation: "public_resource_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_transactions_resource_link_id_fkey"
            columns: ["resource_link_id"]
            isOneToOne: false
            referencedRelation: "resource_links"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_resources: {
        Row: {
          collection_id: string
          created_at: string
          editorial_note: string | null
          id: string
          is_featured: boolean
          resource_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          editorial_note?: string | null
          id?: string
          is_featured?: boolean
          resource_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          editorial_note?: string | null
          id?: string
          is_featured?: boolean
          resource_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_resources_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "public_resource_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_resources_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "resource_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_resources_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_resources_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_email_outbox: {
        Row: {
          attempt_count: number
          body_html: string
          body_text: string
          created_at: string
          delivery_status: string
          email_type: string
          id: string
          idempotency_key: string
          last_error: string | null
          locked_at: string | null
          message_id: string | null
          next_attempt_at: string
          provider_message_id: string | null
          query_id: string
          recipient_email: string
          reply_to_email: string | null
          sent_at: string | null
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          body_html: string
          body_text: string
          created_at?: string
          delivery_status?: string
          email_type: string
          id?: string
          idempotency_key: string
          last_error?: string | null
          locked_at?: string | null
          message_id?: string | null
          next_attempt_at?: string
          provider_message_id?: string | null
          query_id: string
          recipient_email: string
          reply_to_email?: string | null
          sent_at?: string | null
          subject: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          body_html?: string
          body_text?: string
          created_at?: string
          delivery_status?: string
          email_type?: string
          id?: string
          idempotency_key?: string
          last_error?: string | null
          locked_at?: string | null
          message_id?: string | null
          next_attempt_at?: string
          provider_message_id?: string | null
          query_id?: string
          recipient_email?: string
          reply_to_email?: string | null
          sent_at?: string | null
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_email_outbox_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "contact_query_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_email_outbox_query_id_fkey"
            columns: ["query_id"]
            isOneToOne: false
            referencedRelation: "contact_queries"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_queries: {
        Row: {
          archived_at: string | null
          budget_currency: string | null
          budget_range: string | null
          closed_at: string | null
          created_at: string
          email: string
          expected_timeline: string | null
          first_read_at: string | null
          first_replied_at: string | null
          follow_up_at: string | null
          full_name: string
          id: string
          is_read: boolean
          is_starred: boolean
          is_test: boolean
          last_activity_at: string
          last_replied_at: string | null
          normalized_email: string
          phone_country: string | null
          phone_e164: string | null
          priority: string
          project_description: string
          reference_id: string
          service_id: string
          service_name: string
          source: string
          source_page: string
          status: string
          updated_at: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          budget_currency?: string | null
          budget_range?: string | null
          closed_at?: string | null
          created_at?: string
          email: string
          expected_timeline?: string | null
          first_read_at?: string | null
          first_replied_at?: string | null
          follow_up_at?: string | null
          full_name: string
          id?: string
          is_read?: boolean
          is_starred?: boolean
          is_test?: boolean
          last_activity_at?: string
          last_replied_at?: string | null
          normalized_email: string
          phone_country?: string | null
          phone_e164?: string | null
          priority?: string
          project_description: string
          reference_id: string
          service_id: string
          service_name: string
          source?: string
          source_page?: string
          status?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          archived_at?: string | null
          budget_currency?: string | null
          budget_range?: string | null
          closed_at?: string | null
          created_at?: string
          email?: string
          expected_timeline?: string | null
          first_read_at?: string | null
          first_replied_at?: string | null
          follow_up_at?: string | null
          full_name?: string
          id?: string
          is_read?: boolean
          is_starred?: boolean
          is_test?: boolean
          last_activity_at?: string
          last_replied_at?: string | null
          normalized_email?: string
          phone_country?: string | null
          phone_e164?: string | null
          priority?: string
          project_description?: string
          reference_id?: string
          service_id?: string
          service_name?: string
          source?: string
          source_page?: string
          status?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      contact_query_activity: {
        Row: {
          action: string
          actor_id: string | null
          actor_type: string
          created_at: string
          id: string
          metadata: NonNullable<Json>
          query_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_type: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          query_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_type?: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          query_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_query_activity_query_id_fkey"
            columns: ["query_id"]
            isOneToOne: false
            referencedRelation: "contact_queries"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_query_followups: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          note: string | null
          query_id: string
          reminder_sent_at: string | null
          reminder_type: string
          scheduled_for: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          note?: string | null
          query_id: string
          reminder_sent_at?: string | null
          reminder_type?: string
          scheduled_for: string
          status?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          note?: string | null
          query_id?: string
          reminder_sent_at?: string | null
          reminder_type?: string
          scheduled_for?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_query_followups_query_id_fkey"
            columns: ["query_id"]
            isOneToOne: false
            referencedRelation: "contact_queries"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_query_messages: {
        Row: {
          body_text: string
          bounced_at: string | null
          created_at: string
          created_by: string | null
          delivered_at: string | null
          delivery_status: string
          direction: string
          failed_at: string | null
          failure_reason: string | null
          id: string
          in_reply_to: string | null
          message_type: string
          provider: string
          provider_message_id: string | null
          provider_thread_reference: string | null
          query_id: string
          recipient_email: string
          sanitized_body_html: string | null
          sender_email: string
          sender_name: string
          sent_at: string | null
          subject: string
        }
        ComputedFields: never
        Insert: {
          body_text: string
          bounced_at?: string | null
          created_at?: string
          created_by?: string | null
          delivered_at?: string | null
          delivery_status?: string
          direction: string
          failed_at?: string | null
          failure_reason?: string | null
          id?: string
          in_reply_to?: string | null
          message_type: string
          provider?: string
          provider_message_id?: string | null
          provider_thread_reference?: string | null
          query_id: string
          recipient_email: string
          sanitized_body_html?: string | null
          sender_email: string
          sender_name: string
          sent_at?: string | null
          subject: string
        }
        Update: {
          body_text?: string
          bounced_at?: string | null
          created_at?: string
          created_by?: string | null
          delivered_at?: string | null
          delivery_status?: string
          direction?: string
          failed_at?: string | null
          failure_reason?: string | null
          id?: string
          in_reply_to?: string | null
          message_type?: string
          provider?: string
          provider_message_id?: string | null
          provider_thread_reference?: string | null
          query_id?: string
          recipient_email?: string
          sanitized_body_html?: string | null
          sender_email?: string
          sender_name?: string
          sent_at?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_query_messages_query_id_fkey"
            columns: ["query_id"]
            isOneToOne: false
            referencedRelation: "contact_queries"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_query_notes: {
        Row: {
          author_id: string
          created_at: string
          id: string
          is_pinned: boolean
          note: string
          query_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          note: string
          query_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          note?: string
          query_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_query_notes_query_id_fkey"
            columns: ["query_id"]
            isOneToOne: false
            referencedRelation: "contact_queries"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_reply_templates: {
        Row: {
          body_template: string
          created_at: string
          id: string
          is_archived: boolean
          is_system: boolean
          slug: string
          sort_order: number
          subject_template: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_template: string
          created_at?: string
          id?: string
          is_archived?: boolean
          is_system?: boolean
          slug: string
          sort_order?: number
          subject_template: string
          title: string
          updated_at?: string
        }
        Update: {
          body_template?: string
          created_at?: string
          id?: string
          is_archived?: boolean
          is_system?: boolean
          slug?: string
          sort_order?: number
          subject_template?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_webhook_events: {
        Row: {
          event_type: string
          id: string
          payload_summary: NonNullable<Json>
          processed_at: string
          provider: string
          provider_event_id: string
        }
        ComputedFields: never
        Insert: {
          event_type: string
          id?: string
          payload_summary?: NonNullable<Json>
          processed_at?: string
          provider?: string
          provider_event_id: string
        }
        Update: {
          event_type?: string
          id?: string
          payload_summary?: NonNullable<Json>
          processed_at?: string
          provider?: string
          provider_event_id?: string
        }
        Relationships: []
      }
      resource_campaigns: {
        Row: {
          collection_id: string | null
          created_at: string
          destination_path: string
          ends_at: string | null
          id: string
          name: string
          notes: string | null
          offer_id: string | null
          resource_id: string | null
          slug: string
          starts_at: string | null
          status: string
          updated_at: string
          utm_campaign: string
          utm_content: string | null
          utm_medium: string
          utm_source: string
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          collection_id?: string | null
          created_at?: string
          destination_path: string
          ends_at?: string | null
          id?: string
          name: string
          notes?: string | null
          offer_id?: string | null
          resource_id?: string | null
          slug: string
          starts_at?: string | null
          status?: string
          updated_at?: string
          utm_campaign: string
          utm_content?: string | null
          utm_medium: string
          utm_source: string
          utm_term?: string | null
        }
        Update: {
          collection_id?: string | null
          created_at?: string
          destination_path?: string
          ends_at?: string | null
          id?: string
          name?: string
          notes?: string | null
          offer_id?: string | null
          resource_id?: string | null
          slug?: string
          starts_at?: string | null
          status?: string
          updated_at?: string
          utm_campaign?: string
          utm_content?: string | null
          utm_medium?: string
          utm_source?: string
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_campaigns_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "public_resource_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_campaigns_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "resource_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_campaigns_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "public_resource_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_campaigns_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "resource_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_campaigns_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_campaigns_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        ComputedFields: never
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
      resource_collections: {
        Row: {
          archived_at: string | null
          cover_image_alt: string | null
          cover_image_path: string | null
          created_at: string
          created_by: string | null
          description: string
          icon: string
          id: string
          introduction: string | null
          is_featured: boolean
          published_at: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          status: string
          subtitle: string | null
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          cover_image_alt?: string | null
          cover_image_path?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          icon?: string
          id?: string
          introduction?: string | null
          is_featured?: boolean
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          status?: string
          subtitle?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          cover_image_alt?: string | null
          cover_image_path?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          icon?: string
          id?: string
          introduction?: string | null
          is_featured?: boolean
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          status?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_collections_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_collections_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_engagement_events: {
        Row: {
          entity_id: string | null
          event_id: string
          event_type: string
          id: string
          occurred_at: string
          referrer_host: string | null
          resource_id: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          entity_id?: string | null
          event_id: string
          event_type: string
          id?: string
          occurred_at?: string
          referrer_host?: string | null
          resource_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          entity_id?: string | null
          event_id?: string
          event_type?: string
          id?: string
          occurred_at?: string
          referrer_host?: string | null
          resource_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_engagement_events_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_engagement_events_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_link_health_checks: {
        Row: {
          checked_at: string
          consecutive_failures: number
          failure_reason: string | null
          http_status: number | null
          id: string
          next_check_at: string | null
          resource_link_id: string
          response_time_ms: number | null
          result: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          consecutive_failures?: number
          failure_reason?: string | null
          http_status?: number | null
          id?: string
          next_check_at?: string | null
          resource_link_id: string
          response_time_ms?: number | null
          result: string
        }
        Update: {
          checked_at?: string
          consecutive_failures?: number
          failure_reason?: string | null
          http_status?: number | null
          id?: string
          next_check_at?: string | null
          resource_link_id?: string
          response_time_ms?: number | null
          result?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_link_health_checks_resource_link_id_fkey"
            columns: ["resource_link_id"]
            isOneToOne: false
            referencedRelation: "public_resource_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_link_health_checks_resource_link_id_fkey"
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
        ComputedFields: never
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
      resource_offers: {
        Row: {
          affiliate_program_id: string | null
          coupon_code: string | null
          created_at: string
          currency: string | null
          description: string
          destination_url: string
          discount_type: string
          discount_value: number | null
          eligibility: string | null
          expires_at: string | null
          id: string
          is_featured: boolean
          last_verified_at: string | null
          offer_type: string
          redemption_instructions: string | null
          resource_id: string
          slug: string
          starts_at: string | null
          status: string
          terms: string | null
          terms_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliate_program_id?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string | null
          description?: string
          destination_url: string
          discount_type?: string
          discount_value?: number | null
          eligibility?: string | null
          expires_at?: string | null
          id?: string
          is_featured?: boolean
          last_verified_at?: string | null
          offer_type?: string
          redemption_instructions?: string | null
          resource_id: string
          slug: string
          starts_at?: string | null
          status?: string
          terms?: string | null
          terms_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          affiliate_program_id?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string | null
          description?: string
          destination_url?: string
          discount_type?: string
          discount_value?: number | null
          eligibility?: string | null
          expires_at?: string | null
          id?: string
          is_featured?: boolean
          last_verified_at?: string | null
          offer_type?: string
          redemption_instructions?: string | null
          resource_id?: string
          slug?: string
          starts_at?: string | null
          status?: string
          terms?: string | null
          terms_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_offers_affiliate_program_id_fkey"
            columns: ["affiliate_program_id"]
            isOneToOne: false
            referencedRelation: "affiliate_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_offers_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_offers_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_relationships: {
        Row: {
          created_at: string
          id: string
          relationship_type: string
          sort_order: number
          source_resource_id: string
          target_resource_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          relationship_type: string
          sort_order?: number
          source_resource_id: string
          target_resource_id: string
        }
        Update: {
          created_at?: string
          id?: string
          relationship_type?: string
          sort_order?: number
          source_resource_id?: string
          target_resource_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_relationships_source_resource_id_fkey"
            columns: ["source_resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_relationships_source_resource_id_fkey"
            columns: ["source_resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_relationships_target_resource_id_fkey"
            columns: ["target_resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_relationships_target_resource_id_fkey"
            columns: ["target_resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_settings: {
        Row: {
          analytics_retention_days: number
          default_listing_sort: string
          default_reporting_currency: string
          disclosure_summary: string
          id: number
          link_health_check_interval_hours: number
          offer_expiry_reminder_days: number
          owner_timezone: string
          review_interval_days: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analytics_retention_days?: number
          default_listing_sort?: string
          default_reporting_currency?: string
          disclosure_summary?: string
          id?: number
          link_health_check_interval_hours?: number
          offer_expiry_reminder_days?: number
          owner_timezone?: string
          review_interval_days?: number
          updated_at?: string
        }
        Update: {
          analytics_retention_days?: number
          default_listing_sort?: string
          default_reporting_currency?: string
          disclosure_summary?: string
          id?: number
          link_health_check_interval_hours?: number
          offer_expiry_reminder_days?: number
          owner_timezone?: string
          review_interval_days?: number
          updated_at?: string
        }
        Relationships: []
      }
      resource_slug_history: {
        Row: {
          created_at: string
          id: string
          old_slug: string
          resource_id: string
        }
        ComputedFields: never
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
        ComputedFields: never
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
          alternatives: string[]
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
          faq: NonNullable<Json>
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
          secondary_tags: string[]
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
        ComputedFields: never
        Insert: {
          alternatives?: string[]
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
          faq?: NonNullable<Json>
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
          secondary_tags?: string[]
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
          alternatives?: string[]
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
          faq?: NonNullable<Json>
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
          secondary_tags?: string[]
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
      public_collection_resources: {
        Row: {
          collection_id: string | null
          editorial_note: string | null
          id: string | null
          is_featured: boolean | null
          resource_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "collection_resources_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "public_resource_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_resources_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "resource_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_resources_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_resources_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      public_resource_categories: {
        Row: {
          description: string | null
          icon: string | null
          id: string | null
          name: string | null
          slug: string | null
          sort_order: number | null
        }
        ComputedFields: never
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
      public_resource_collections: {
        Row: {
          cover_image_alt: string | null
          cover_image_path: string | null
          description: string | null
          icon: string | null
          id: string | null
          introduction: string | null
          is_featured: boolean | null
          published_at: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          sort_order: number | null
          subtitle: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          cover_image_alt?: string | null
          cover_image_path?: string | null
          description?: string | null
          icon?: string | null
          id?: string | null
          introduction?: string | null
          is_featured?: boolean | null
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          sort_order?: number | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          cover_image_alt?: string | null
          cover_image_path?: string | null
          description?: string | null
          icon?: string | null
          id?: string | null
          introduction?: string | null
          is_featured?: boolean | null
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          sort_order?: number | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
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
        ComputedFields: never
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
      public_resource_offers: {
        Row: {
          coupon_code: string | null
          currency: string | null
          description: string | null
          destination_url: string | null
          discount_type: string | null
          discount_value: number | null
          eligibility: string | null
          expires_at: string | null
          id: string | null
          is_affiliate_eligible: boolean | null
          is_featured: boolean | null
          last_verified_at: string | null
          offer_type: string | null
          redemption_instructions: string | null
          resource_id: string | null
          slug: string | null
          starts_at: string | null
          terms: string | null
          terms_url: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "resource_offers_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "public_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_offers_resource_id_fkey"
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
        ComputedFields: never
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
      check_contact_rate_limit: {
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
      claim_contact_outbox_item: {
        Args: { p_outbox_id: string; p_server_secret: string }
        Returns: {
          attempt_count: number
          body_html: string
          body_text: string
          email_type: string
          id: string
          idempotency_key: string
          message_id: string
          query_id: string
          recipient_email: string
          reply_to_email: string
          subject: string
        }[]
      }
      complete_contact_outbox_item: {
        Args: {
          p_error_message: string
          p_outbox_id: string
          p_provider_message_id: string
          p_server_secret: string
          p_success: boolean
        }
        Returns: undefined
      }
      complete_owner_mfa_bootstrap: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_payout_atomic: {
        Args: {
          p_affiliate_program_id: string
          p_allocations?: Json
          p_base_currency: string
          p_base_currency_amount: number
          p_currency: string
          p_exchange_rate: number
          p_exchange_rate_date: string
          p_exchange_rate_source: string
          p_external_payout_reference: string
          p_fees: number
          p_gross_amount: number
          p_notes: string
          p_payment_method: string
          p_payout_date: string
          p_status: string
          p_withholding_amount: number
        }
        Returns: string
      }
      get_contact_dashboard_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_contact_unread_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_pending_contact_outbox_items: {
        Args: { p_limit: number; p_server_secret: string }
        Returns: {
          id: string
        }[]
      }
      get_v2_earnings_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_v2_engagement_summary: {
        Args: { p_end: string; p_start: string }
        Returns: Json
      }
      import_affiliate_transactions_atomic: {
        Args: { p_rows: Json }
        Returns: Json
      }
      process_resend_webhook_event: {
        Args: {
          p_event_id: string
          p_event_timestamp: string
          p_event_type: string
          p_failure_reason: string
          p_provider_message_id: string
          p_server_secret: string
        }
        Returns: {
          deduplicated: boolean
          updated_message: boolean
        }[]
      }
      record_owner_login: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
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
      record_resource_engagement: {
        Args: {
          p_entity_id: string
          p_event_id: string
          p_event_type: string
          p_referrer_host?: string
          p_resource_id: string
          p_utm_campaign?: string
          p_utm_medium?: string
          p_utm_source?: string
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
      reverse_affiliate_payout: {
        Args: { p_payout_id: string; p_reason?: string }
        Returns: undefined
      }
      submit_contact_inquiry_atomic: {
        Args: {
          p_budget_currency: string
          p_budget_range: string
          p_email: string
          p_expected_timeline: string
          p_full_name: string
          p_idempotency_key: string
          p_is_test?: boolean
          p_normalized_email: string
          p_notification_html: string
          p_notification_subject: string
          p_notification_text: string
          p_owner_email: string
          p_phone_country: string
          p_phone_e164: string
          p_project_description: string
          p_server_secret: string
          p_service_id: string
          p_service_name: string
          p_source: string
          p_source_page: string
          p_utm_campaign: string
          p_utm_medium: string
          p_utm_source: string
        }
        Returns: {
          is_duplicate: boolean
          message_id: string
          outbox_id: string
          query_id: string
          reference_id: string
        }[]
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
