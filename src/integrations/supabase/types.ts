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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      admin_notifications: {
        Row: {
          body: string | null
          created_at: string
          delivered_at: string | null
          id: string
          kind: string
          payload: Json
          title: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          delivered_at?: string | null
          id?: string
          kind: string
          payload?: Json
          title: string
        }
        Update: {
          body?: string | null
          created_at?: string
          delivered_at?: string | null
          id?: string
          kind?: string
          payload?: Json
          title?: string
        }
        Relationships: []
      }
      ambassadors: {
        Row: {
          ambassador_code: string
          approved_at: string | null
          approved_by: string | null
          cohort: string
          commission_rate: number
          course: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          institution: string | null
          invite_token: string
          invited_at: string
          notes: string | null
          phone: string | null
          referral_code: string
          status: Database["public"]["Enums"]["ambassador_status"]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          ambassador_code: string
          approved_at?: string | null
          approved_by?: string | null
          cohort?: string
          commission_rate?: number
          course?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          institution?: string | null
          invite_token?: string
          invited_at?: string
          notes?: string | null
          phone?: string | null
          referral_code: string
          status?: Database["public"]["Enums"]["ambassador_status"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ambassador_code?: string
          approved_at?: string | null
          approved_by?: string | null
          cohort?: string
          commission_rate?: number
          course?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          institution?: string | null
          invite_token?: string
          invited_at?: string
          notes?: string | null
          phone?: string | null
          referral_code?: string
          status?: Database["public"]["Enums"]["ambassador_status"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      article_views: {
        Row: {
          created_at: string
          edition: string
          id: string
          is_subscriber: boolean
          referral_code: string | null
          section: string | null
          session_id: string | null
          slug: string
          title: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          edition?: string
          id?: string
          is_subscriber?: boolean
          referral_code?: string | null
          section?: string | null
          session_id?: string | null
          slug: string
          title?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          edition?: string
          id?: string
          is_subscriber?: boolean
          referral_code?: string | null
          section?: string | null
          session_id?: string | null
          slug?: string
          title?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      bookmarks: {
        Row: {
          created_at: string
          id: string
          slug: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          slug: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          slug?: string
          user_id?: string
        }
        Relationships: []
      }
      commissions: {
        Row: {
          ambassador_id: string
          amount: number
          category: Database["public"]["Enums"]["subscriber_category"]
          commission_rate: number
          created_at: string
          currency: string
          id: string
          paid_at: string | null
          paid_reference: string | null
          payment_date: string | null
          payment_reference: string | null
          period_month: string
          plan_amount: number
          referral_code: string | null
          referral_id: string
          status: Database["public"]["Enums"]["commission_status"]
          subscriber_id: string | null
          subscription_id: string | null
          updated_at: string
        }
        Insert: {
          ambassador_id: string
          amount: number
          category: Database["public"]["Enums"]["subscriber_category"]
          commission_rate?: number
          created_at?: string
          currency?: string
          id?: string
          paid_at?: string | null
          paid_reference?: string | null
          payment_date?: string | null
          payment_reference?: string | null
          period_month?: string
          plan_amount: number
          referral_code?: string | null
          referral_id: string
          status?: Database["public"]["Enums"]["commission_status"]
          subscriber_id?: string | null
          subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          ambassador_id?: string
          amount?: number
          category?: Database["public"]["Enums"]["subscriber_category"]
          commission_rate?: number
          created_at?: string
          currency?: string
          id?: string
          paid_at?: string | null
          paid_reference?: string | null
          payment_date?: string | null
          payment_reference?: string | null
          period_month?: string
          plan_amount?: number
          referral_code?: string | null
          referral_id?: string
          status?: Database["public"]["Enums"]["commission_status"]
          subscriber_id?: string | null
          subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commissions_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_research: {
        Row: {
          audience_strategy: string | null
          content_categories: string | null
          created_at: string
          created_by: string | null
          id: string
          kind: string
          name: string
          opportunity: string | null
          pricing_model: string | null
          region: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          audience_strategy?: string | null
          content_categories?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          name: string
          opportunity?: string | null
          pricing_model?: string | null
          region?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          audience_strategy?: string | null
          content_categories?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          name?: string
          opportunity?: string | null
          pricing_model?: string | null
          region?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      payment_submissions: {
        Row: {
          admin_note: string | null
          amount: number
          category: Database["public"]["Enums"]["subscriber_category"]
          created_at: string
          currency: string
          edition: string
          email: string
          full_name: string
          id: string
          institution: string | null
          mpesa_code: string
          payment_date: string
          phone: string
          provider: string
          provider_payload: Json | null
          provider_reference: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["payment_status"]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          admin_note?: string | null
          amount: number
          category: Database["public"]["Enums"]["subscriber_category"]
          created_at?: string
          currency?: string
          edition?: string
          email: string
          full_name: string
          id?: string
          institution?: string | null
          mpesa_code: string
          payment_date: string
          phone: string
          provider?: string
          provider_payload?: Json | null
          provider_reference?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_note?: string | null
          amount?: number
          category?: Database["public"]["Enums"]["subscriber_category"]
          created_at?: string
          currency?: string
          edition?: string
          email?: string
          full_name?: string
          id?: string
          institution?: string | null
          mpesa_code?: string
          payment_date?: string
          phone?: string
          provider?: string
          provider_payload?: Json | null
          provider_reference?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          category: Database["public"]["Enums"]["subscriber_category"] | null
          created_at: string
          email: string
          full_name: string
          id: string
          institution: string | null
          phone: string | null
          updated_at: string
        }
        Insert: {
          category?: Database["public"]["Enums"]["subscriber_category"] | null
          created_at?: string
          email?: string
          full_name?: string
          id: string
          institution?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["subscriber_category"] | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          institution?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      reading_progress: {
        Row: {
          id: string
          progress: number
          slug: string
          updated_at: string
          user_id: string
        }
        Insert: {
          id?: string
          progress?: number
          slug: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          progress?: number
          slug?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_clicks: {
        Row: {
          ambassador_id: string
          created_at: string
          id: string
          landing_path: string | null
          referral_code: string
          source: string | null
        }
        Insert: {
          ambassador_id: string
          created_at?: string
          id?: string
          landing_path?: string | null
          referral_code: string
          source?: string | null
        }
        Update: {
          ambassador_id?: string
          created_at?: string
          id?: string
          landing_path?: string | null
          referral_code?: string
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referral_clicks_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          ambassador_id: string
          created_at: string
          id: string
          referral_code: string
          user_id: string
        }
        Insert: {
          ambassador_id: string
          created_at?: string
          id?: string
          referral_code: string
          user_id: string
        }
        Update: {
          ambassador_id?: string
          created_at?: string
          id?: string
          referral_code?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          activated_at: string
          category: Database["public"]["Enums"]["subscriber_category"]
          created_at: string
          edition: string
          expires_at: string | null
          id: string
          status: Database["public"]["Enums"]["access_status"]
          submission_id: string | null
          user_id: string
        }
        Insert: {
          activated_at?: string
          category: Database["public"]["Enums"]["subscriber_category"]
          created_at?: string
          edition?: string
          expires_at?: string | null
          id?: string
          status?: Database["public"]["Enums"]["access_status"]
          submission_id?: string | null
          user_id: string
        }
        Update: {
          activated_at?: string
          category?: Database["public"]["Enums"]["subscriber_category"]
          created_at?: string
          edition?: string
          expires_at?: string | null
          id?: string
          status?: Database["public"]["Enums"]["access_status"]
          submission_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "payment_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      access_status: "active" | "revoked"
      ambassador_status: "invited" | "active" | "suspended"
      app_role: "admin" | "subscriber" | "ambassador"
      commission_status: "pending" | "approved" | "paid"
      payment_status: "pending" | "approved" | "rejected"
      subscriber_category: "professional" | "student"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      access_status: ["active", "revoked"],
      ambassador_status: ["invited", "active", "suspended"],
      app_role: ["admin", "subscriber", "ambassador"],
      commission_status: ["pending", "approved", "paid"],
      payment_status: ["pending", "approved", "rejected"],
      subscriber_category: ["professional", "student"],
    },
  },
} as const
