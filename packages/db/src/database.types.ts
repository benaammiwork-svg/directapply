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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      career_sources: {
        Row: {
          ats: string
          board_token: string
          careers_url: string | null
          company_id: string
          consecutive_failures: number
          created_at: string
          id: string
          last_success_at: string | null
          state: string
        }
        ComputedFields: never
        Insert: {
          ats: string
          board_token: string
          careers_url?: string | null
          company_id: string
          consecutive_failures?: number
          created_at?: string
          id?: string
          last_success_at?: string | null
          state?: string
        }
        Update: {
          ats?: string
          board_token?: string
          careers_url?: string | null
          company_id?: string
          consecutive_failures?: number
          created_at?: string
          id?: string
          last_success_at?: string | null
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "career_sources_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          careers_url: string | null
          created_at: string
          domain: string | null
          id: string
          name: string
          slug: string
          updated_at: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          careers_url?: string | null
          created_at?: string
          domain?: string | null
          id?: string
          name: string
          slug: string
          updated_at?: string
          verified?: boolean
        }
        Update: {
          careers_url?: string | null
          created_at?: string
          domain?: string | null
          id?: string
          name?: string
          slug?: string
          updated_at?: string
          verified?: boolean
        }
        Relationships: []
      }
      jobs: {
        Row: {
          apply_url: string
          closed_at: string | null
          company_id: string
          country_codes: string[]
          dedupe_key: string | null
          description_text: string | null
          employment_type: string | null
          experience_max_years: number | null
          experience_min_years: number | null
          external_id: string
          first_seen_at: string
          id: string
          last_seen_at: string
          last_verified_at: string | null
          location_raw: string | null
          posted_at: string | null
          remote_scope: string
          salary_raw: string | null
          search_vector: unknown
          seniority: string | null
          source_id: string
          status: string
          technologies: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          apply_url: string
          closed_at?: string | null
          company_id: string
          country_codes?: string[]
          dedupe_key?: string | null
          description_text?: string | null
          employment_type?: string | null
          experience_max_years?: number | null
          experience_min_years?: number | null
          external_id: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          last_verified_at?: string | null
          location_raw?: string | null
          posted_at?: string | null
          remote_scope?: string
          salary_raw?: string | null
          search_vector?: never
          seniority?: string | null
          source_id: string
          status?: string
          technologies?: string[]
          title: string
        }
        Update: {
          apply_url?: string
          closed_at?: string | null
          company_id?: string
          country_codes?: string[]
          dedupe_key?: string | null
          description_text?: string | null
          employment_type?: string | null
          experience_max_years?: number | null
          experience_min_years?: number | null
          external_id?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          last_verified_at?: string | null
          location_raw?: string | null
          posted_at?: string | null
          remote_scope?: string
          salary_raw?: string | null
          search_vector?: never
          seniority?: string | null
          source_id?: string
          status?: string
          technologies?: string[]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_source_company_fkey"
            columns: ["source_id", "company_id"]
            isOneToOne: false
            referencedRelation: "career_sources"
            referencedColumns: ["id", "company_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  public: {
    Enums: {},
  },
} as const
