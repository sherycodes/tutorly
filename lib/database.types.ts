
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "bookmarks": {
                  Row: {
                    "companion_id": string,"created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "companion_id": string,"created_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "companion_id"?: string,"created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bookmarks_companion_id_fkey"
      columns: ["companion_id"]
isOneToOne: false
      referencedRelation: "companions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bookmarks_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"companion_documents": {
                  Row: {
                    "companion_id": string,"created_at": string,"file_size": number | null,"id": string,"name": string,"storage_path": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "companion_id": string,"created_at"?: string,"file_size"?: number | null,"id"?: string,"name": string,"storage_path"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "companion_id"?: string,"created_at"?: string,"file_size"?: number | null,"id"?: string,"name"?: string,"storage_path"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "companion_documents_companion_id_fkey"
      columns: ["companion_id"]
isOneToOne: false
      referencedRelation: "companions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "companion_documents_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"companions": {
                  Row: {
                    "created_at": string,"duration_minutes": number,"id": string,"is_public": boolean,"name": string,"style": Database["public"]['Enums']["teaching_style"],"subject": Database["public"]['Enums']["companion_subject"],"topic": string,"updated_at": string,"user_id": string,"voice": Database["public"]['Enums']["companion_voice"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"duration_minutes": number,"id"?: string,"is_public"?: boolean,"name": string,"style": Database["public"]['Enums']["teaching_style"],"subject": Database["public"]['Enums']["companion_subject"],"topic": string,"updated_at"?: string,"user_id"?: string,"voice": Database["public"]['Enums']["companion_voice"]
                  }
                  Update: {
                    "created_at"?: string,"duration_minutes"?: number,"id"?: string,"is_public"?: boolean,"name"?: string,"style"?: Database["public"]['Enums']["teaching_style"],"subject"?: Database["public"]['Enums']["companion_subject"],"topic"?: string,"updated_at"?: string,"user_id"?: string,"voice"?: Database["public"]['Enums']["companion_voice"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "companions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"document_chunks": {
                  Row: {
                    "chunk_index": number,"companion_id": string,"content": string,"document_id": string,"embedding": string,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "chunk_index": number,"companion_id": string,"content": string,"document_id": string,"embedding": string,"id"?: string
                  }
                  Update: {
                    "chunk_index"?: number,"companion_id"?: string,"content"?: string,"document_id"?: string,"embedding"?: string,"id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "document_chunks_companion_id_fkey"
      columns: ["companion_id"]
isOneToOne: false
      referencedRelation: "companions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "document_chunks_document_id_fkey"
      columns: ["document_id"]
isOneToOne: false
      referencedRelation: "companion_documents"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"created_at": string,"full_name": string | null,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"created_at"?: string,"full_name"?: string | null,"id": string
                  }
                  Update: {
                    "avatar_url"?: string | null,"created_at"?: string,"full_name"?: string | null,"id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"sessions": {
                  Row: {
                    "companion_id": string | null,"companion_name": string,"duration_seconds": number,"ended_at": string | null,"id": string,"key_points": (string)[] | null,"started_at": string,"status": Database["public"]['Enums']["session_status"],"summary": string | null,"transcript": Json | null,"user_id": string,"vapi_call_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "companion_id"?: string | null,"companion_name": string,"duration_seconds"?: number,"ended_at"?: string | null,"id"?: string,"key_points"?: (string)[] | null,"started_at"?: string,"status"?: Database["public"]['Enums']["session_status"],"summary"?: string | null,"transcript"?: Json | null,"user_id"?: string,"vapi_call_id"?: string | null
                  }
                  Update: {
                    "companion_id"?: string | null,"companion_name"?: string,"duration_seconds"?: number,"ended_at"?: string | null,"id"?: string,"key_points"?: (string)[] | null,"started_at"?: string,"status"?: Database["public"]['Enums']["session_status"],"summary"?: string | null,"transcript"?: Json | null,"user_id"?: string,"vapi_call_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "sessions_companion_id_fkey"
      columns: ["companion_id"]
isOneToOne: false
      referencedRelation: "companions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sessions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"subscriptions": {
                  Row: {
                    "cancel_at_period_end": boolean,"created_at": string,"current_period_end": string | null,"current_period_start": string | null,"price_id": string | null,"status": Database["public"]['Enums']["subscription_status"] | null,"stripe_customer_id": string,"stripe_subscription_id": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cancel_at_period_end"?: boolean,"created_at"?: string,"current_period_end"?: string | null,"current_period_start"?: string | null,"price_id"?: string | null,"status"?: Database["public"]['Enums']["subscription_status"] | null,"stripe_customer_id": string,"stripe_subscription_id"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "cancel_at_period_end"?: boolean,"created_at"?: string,"current_period_end"?: string | null,"current_period_start"?: string | null,"price_id"?: string | null,"status"?: Database["public"]['Enums']["subscription_status"] | null,"stripe_customer_id"?: string,"stripe_subscription_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "subscriptions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "add_companion_document":
{ Args: { "p_chunks": Json,"p_companion_id": string,"p_file_size"?: number,"p_name": string,"p_storage_path"?: string }; Returns: string
                           },
"match_companion_chunks":
{ Args: { "match_count"?: number,"p_companion_id": string,"query_embedding": string }; Returns: {
              "chunk_index": number,"content": string,"document_id": string,"id": string,"similarity": number
            }[]
                           }
          }
          Enums: {
            "companion_subject": "maths"|"science"|"language"|"history"|"coding"|"economics","companion_voice": "male"|"female","session_status": "in_progress"|"ended"|"failed","subscription_status": "incomplete"|"incomplete_expired"|"trialing"|"active"|"past_due"|"unpaid"|"canceled"|"paused","teaching_style": "formal"|"casual"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "companion_subject": ["maths", "science", "language", "history", "coding", "economics"],"companion_voice": ["male", "female"],"session_status": ["in_progress", "ended", "failed"],"subscription_status": ["incomplete", "incomplete_expired", "trialing", "active", "past_due", "unpaid", "canceled", "paused"],"teaching_style": ["formal", "casual"]
          }
        }
} as const
