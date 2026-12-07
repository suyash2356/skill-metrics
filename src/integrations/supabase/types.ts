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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string
          email: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      blocked_domains: {
        Row: {
          added_at: string
          domain: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          domain: string
          reason?: string | null
        }
        Update: {
          added_at?: string
          domain?: string
          reason?: string | null
        }
        Relationships: []
      }
      blocked_terms: {
        Row: {
          added_at: string
          added_by: string | null
          id: string
          language: string
          severity: string
          term: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          added_by?: string | null
          id?: string
          language?: string
          severity?: string
          term: string
        }
        Update: {
          added_at?: string
          added_by?: string | null
          id?: string
          language?: string
          severity?: string
          term?: string
        }
        Relationships: []
      }
      bookmarks: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmarks_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          display_order: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          type: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_password_otps: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          otp_hash: string
          used: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          otp_hash: string
          used?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          otp_hash?: string
          used?: boolean
          user_id?: string
        }
        Relationships: []
      }
      comments: {
        Row: {
          content: string
          created_at: string
          id: string
          moderated_at: string | null
          moderation_attempts: number
          moderation_reason: string | null
          moderation_scores: Json | null
          moderation_status: string
          post_id: string
          roadmap_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderation_attempts?: number
          moderation_reason?: string | null
          moderation_scores?: Json | null
          moderation_status?: string
          post_id: string
          roadmap_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderation_attempts?: number
          moderation_reason?: string | null
          moderation_scores?: Json | null
          moderation_status?: string
          post_id?: string
          roadmap_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reports: {
        Row: {
          content_id: string
          content_type: string
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_type: string
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reporter_id: string
          status?: string
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          status?: string
        }
        Relationships: []
      }
      conversation_participants: {
        Row: {
          added_by: string | null
          conversation_id: string
          id: string
          is_muted: boolean
          joined_at: string
          last_read_at: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          conversation_id: string
          id?: string
          is_muted?: boolean
          joined_at?: string
          last_read_at?: string | null
          role?: string
          user_id: string
        }
        Update: {
          added_by?: string | null
          conversation_id?: string
          id?: string
          is_muted?: boolean
          joined_at?: string
          last_read_at?: string | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          group_avatar_url: string | null
          group_name: string | null
          id: string
          is_group: boolean
          max_members: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          group_avatar_url?: string | null
          group_name?: string | null
          id?: string
          is_group?: boolean
          max_members?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          group_avatar_url?: string | null
          group_name?: string | null
          id?: string
          is_group?: boolean
          max_members?: number
          updated_at?: string
        }
        Relationships: []
      }
      external_community_links: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          link: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          link: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          link?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      focus_sessions: {
        Row: {
          created_at: string
          duration_minutes: number
          ended_at: string | null
          id: string
          roadmap_id: string | null
          started_at: string
          step_id: string | null
          user_id: string
          xp_earned: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_minutes?: number
          ended_at?: string | null
          id?: string
          roadmap_id?: string | null
          started_at?: string
          step_id?: string | null
          user_id: string
          xp_earned?: number
        }
        Update: {
          created_at?: string
          duration_minutes?: number
          ended_at?: string | null
          id?: string
          roadmap_id?: string | null
          started_at?: string
          step_id?: string | null
          user_id?: string
          xp_earned?: number
        }
        Relationships: [
          {
            foreignKeyName: "focus_sessions_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "focus_sessions_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "roadmap_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_requests: {
        Row: {
          created_at: string
          id: string
          requested_id: string
          requester_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          requested_id: string
          requester_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          requested_id?: string
          requester_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      followers: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
          status?: string | null
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
          status?: string | null
        }
        Relationships: []
      }
      interaction_events: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2026_08: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2026_09: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2026_10: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2026_11: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2026_12: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_01: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_02: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_03: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_04: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_05: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_06: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_07: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_08: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_09: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_2027_10: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_future: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interaction_events_history: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          dwell_ms: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id: number
          model_version: string | null
          occurred_at: string
          position: number | null
          sequence_no: number | null
          session_id: string | null
          subject_id: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id: string
          variant?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          dwell_ms?: number | null
          event_type?: Database["public"]["Enums"]["interaction_verb"]
          id?: number
          model_version?: string | null
          occurred_at?: string
          position?: number | null
          sequence_no?: number | null
          session_id?: string | null
          subject_id?: string | null
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          surface?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: []
      }
      interactions_ml: {
        Row: {
          created_at: string | null
          id: string
          interaction_type: string
          item_id: string
          item_type: string
          metadata: Json | null
          score: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          interaction_type: string
          item_id: string
          item_type: string
          metadata?: Json | null
          score?: number | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          interaction_type?: string
          item_id?: string
          item_type?: string
          metadata?: Json | null
          score?: number | null
          user_id?: string
        }
        Relationships: []
      }
      learning_streaks: {
        Row: {
          current_streak: number
          id: string
          last_active_date: string | null
          longest_streak: number
          total_xp: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_streak?: number
          id?: string
          last_active_date?: string | null
          longest_streak?: number
          total_xp?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          current_streak?: number
          id?: string
          last_active_date?: string | null
          longest_streak?: number
          total_xp?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string | null
          conversation_id: string
          created_at: string
          id: string
          is_deleted: boolean
          is_edited: boolean
          message_type: string
          reply_to_id: string | null
          sender_id: string
          shared_post_id: string | null
          shared_resource_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          conversation_id: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          is_edited?: boolean
          message_type?: string
          reply_to_id?: string | null
          sender_id: string
          shared_post_id?: string | null
          shared_resource_id?: string | null
          updated_at?: string
        }
        Update: {
          content?: string | null
          conversation_id?: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          is_edited?: boolean
          message_type?: string
          reply_to_id?: string | null
          sender_id?: string
          shared_post_id?: string | null
          shared_resource_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_shared_post_id_fkey"
            columns: ["shared_post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_shared_resource_id_fkey"
            columns: ["shared_resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_shared_resource_id_fkey"
            columns: ["shared_resource_id"]
            isOneToOne: false
            referencedRelation: "v_resource_features"
            referencedColumns: ["resource_id"]
          },
        ]
      }
      moderation_appeals: {
        Row: {
          content_id: string
          content_type: string
          created_at: string
          id: string
          message: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_type: string
          created_at?: string
          id?: string
          message: string
          status?: string
          user_id: string
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string
          id?: string
          message?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      moderation_events: {
        Row: {
          auto_decision: string | null
          content_id: string
          content_type: string
          created_at: string
          error: string | null
          final_decision: string | null
          id: string
          image_scores: Json | null
          model_version: string | null
          reviewed_by: string | null
          rule_flags: NonNullable<Json>
          text_scores: Json | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          auto_decision?: string | null
          content_id: string
          content_type: string
          created_at?: string
          error?: string | null
          final_decision?: string | null
          id?: string
          image_scores?: Json | null
          model_version?: string | null
          reviewed_by?: string | null
          rule_flags?: NonNullable<Json>
          text_scores?: Json | null
          user_id?: string | null
        }
        Update: {
          auto_decision?: string | null
          content_id?: string
          content_type?: string
          created_at?: string
          error?: string | null
          final_decision?: string | null
          id?: string
          image_scores?: Json | null
          model_version?: string | null
          reviewed_by?: string | null
          rule_flags?: NonNullable<Json>
          text_scores?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      moderation_settings: {
        Row: {
          approve_threshold: number
          auto_approve_enabled: boolean
          auto_reject_enabled: boolean
          created_at: string
          id: string
          max_submissions_per_hour: number
          reject_threshold: number
          report_hide_threshold: number
          strike_limit: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approve_threshold?: number
          auto_approve_enabled?: boolean
          auto_reject_enabled?: boolean
          created_at?: string
          id?: string
          max_submissions_per_hour?: number
          reject_threshold?: number
          report_hide_threshold?: number
          strike_limit?: number
          updated_at?: string
        }
        Update: {
          approve_threshold?: number
          auto_approve_enabled?: boolean
          auto_reject_enabled?: boolean
          created_at?: string
          id?: string
          max_submissions_per_hour?: number
          reject_threshold?: number
          report_hide_threshold?: number
          strike_limit?: number
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string | null
          id: string
          read_at: string | null
          title: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string | null
          id?: string
          read_at?: string | null
          title: string
          type?: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          id?: string
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      post_engagement: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_engagement_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_preferences: {
        Row: {
          created_at: string
          id: string
          post_id: string
          preference_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          preference_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          preference_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_preferences_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reports: {
        Row: {
          created_at: string
          description: string | null
          id: string
          post_id: string
          reason: string
          reporter_id: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          post_id: string
          reason: string
          reporter_id: string
          status?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          post_id?: string
          reason?: string
          reporter_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "post_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          category: string | null
          content: string | null
          created_at: string
          id: string
          media_paths: string[]
          moderated_at: string | null
          moderation_attempts: number
          moderation_reason: string | null
          moderation_scores: Json | null
          moderation_status: string
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content?: string | null
          created_at?: string
          id?: string
          media_paths?: string[]
          moderated_at?: string | null
          moderation_attempts?: number
          moderation_reason?: string | null
          moderation_scores?: Json | null
          moderation_status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          content?: string | null
          created_at?: string
          id?: string
          media_paths?: string[]
          moderated_at?: string | null
          moderation_attempts?: number
          moderation_reason?: string | null
          moderation_scores?: Json | null
          moderation_status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          banner_url: string | null
          bio: string | null
          created_at: string
          full_name: string | null
          id: string
          location: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          location?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          location?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      recommendation_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          model_version: string | null
          rank_position: number | null
          reason: string | null
          resource_id: string
          surface: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          model_version?: string | null
          rank_position?: number | null
          reason?: string | null
          resource_id: string
          surface?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          model_version?: string | null
          rank_position?: number | null
          reason?: string | null
          resource_id?: string
          surface?: string | null
          user_id?: string
        }
        Relationships: []
      }
      resource_ratings: {
        Row: {
          created_at: string
          id: string
          resource_id: string
          stars: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          resource_id: string
          stars: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          resource_id?: string
          stars?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_ratings_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_ratings_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "v_resource_features"
            referencedColumns: ["resource_id"]
          },
        ]
      }
      resource_review_helpful: {
        Row: {
          created_at: string
          id: string
          review_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          review_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          review_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_review_helpful_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "resource_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_reviews: {
        Row: {
          created_at: string
          helpful_count: number
          id: string
          is_verified: boolean
          resource_id: string
          review_text: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          helpful_count?: number
          id?: string
          is_verified?: boolean
          resource_id: string
          review_text: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          helpful_count?: number
          id?: string
          is_verified?: boolean
          resource_id?: string
          review_text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_reviews_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_reviews_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "v_resource_features"
            referencedColumns: ["resource_id"]
          },
        ]
      }
      resource_skills: {
        Row: {
          created_at: string
          id: string
          resource_id: string
          skill_name: string
          skill_node_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          resource_id: string
          skill_name: string
          skill_node_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          resource_id?: string
          skill_name?: string
          skill_node_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_skills_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_skills_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "v_resource_features"
            referencedColumns: ["resource_id"]
          },
          {
            foreignKeyName: "resource_skills_skill_node_id_fkey"
            columns: ["skill_node_id"]
            isOneToOne: false
            referencedRelation: "skill_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_stats: {
        Row: {
          avg_rating: number | null
          click_count: number
          recommend_percent: number | null
          resource_id: string
          total_dwell_ms: number
          total_ratings: number
          total_reviews: number
          total_votes: number
          updated_at: string
          view_count: number
          weighted_rating: number | null
        }
        ComputedFields: never
        Insert: {
          avg_rating?: number | null
          click_count?: number
          recommend_percent?: number | null
          resource_id: string
          total_dwell_ms?: number
          total_ratings?: number
          total_reviews?: number
          total_votes?: number
          updated_at?: string
          view_count?: number
          weighted_rating?: number | null
        }
        Update: {
          avg_rating?: number | null
          click_count?: number
          recommend_percent?: number | null
          resource_id?: string
          total_dwell_ms?: number
          total_ratings?: number
          total_reviews?: number
          total_votes?: number
          updated_at?: string
          view_count?: number
          weighted_rating?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_stats_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: true
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_stats_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: true
            referencedRelation: "v_resource_features"
            referencedColumns: ["resource_id"]
          },
        ]
      }
      resource_votes: {
        Row: {
          created_at: string
          id: string
          resource_id: string
          user_id: string
          vote_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          resource_id: string
          user_id: string
          vote_type: string
        }
        Update: {
          created_at?: string
          id?: string
          resource_id?: string
          user_id?: string
          vote_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_votes_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_votes_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "v_resource_features"
            referencedColumns: ["resource_id"]
          },
        ]
      }
      resources: {
        Row: {
          avg_rating: number | null
          category: string
          color: string | null
          created_at: string
          description: string
          difficulty: string
          domain: string
          duration: string | null
          education_levels: string[] | null
          estimated_time: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          is_featured: boolean | null
          is_free: boolean
          language: string
          learning_outcomes: string[] | null
          link: string
          prerequisites: string[] | null
          provider: string | null
          quality_score: number | null
          rating: number | null
          recommend_percent: number | null
          recommended_stage: string | null
          related_skills: string[] | null
          relevant_backgrounds: string[] | null
          resource_type: string
          section_type: string
          skill_node_id: string | null
          subdomain: string
          target_countries: string[] | null
          title: string
          total_ratings: number | null
          total_reviews: number | null
          total_votes: number | null
          updated_at: string
          weighted_rating: number | null
        }
        ComputedFields: never
        Insert: {
          avg_rating?: number | null
          category: string
          color?: string | null
          created_at?: string
          description: string
          difficulty?: string
          domain: string
          duration?: string | null
          education_levels?: string[] | null
          estimated_time?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          is_free?: boolean
          language?: string
          learning_outcomes?: string[] | null
          link: string
          prerequisites?: string[] | null
          provider?: string | null
          quality_score?: number | null
          rating?: number | null
          recommend_percent?: number | null
          recommended_stage?: string | null
          related_skills?: string[] | null
          relevant_backgrounds?: string[] | null
          resource_type?: string
          section_type?: string
          skill_node_id?: string | null
          subdomain: string
          target_countries?: string[] | null
          title: string
          total_ratings?: number | null
          total_reviews?: number | null
          total_votes?: number | null
          updated_at?: string
          weighted_rating?: number | null
        }
        Update: {
          avg_rating?: number | null
          category?: string
          color?: string | null
          created_at?: string
          description?: string
          difficulty?: string
          domain?: string
          duration?: string | null
          education_levels?: string[] | null
          estimated_time?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          is_free?: boolean
          language?: string
          learning_outcomes?: string[] | null
          link?: string
          prerequisites?: string[] | null
          provider?: string | null
          quality_score?: number | null
          rating?: number | null
          recommend_percent?: number | null
          recommended_stage?: string | null
          related_skills?: string[] | null
          relevant_backgrounds?: string[] | null
          resource_type?: string
          section_type?: string
          skill_node_id?: string | null
          subdomain?: string
          target_countries?: string[] | null
          title?: string
          total_ratings?: number | null
          total_reviews?: number | null
          total_votes?: number | null
          updated_at?: string
          weighted_rating?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "resources_skill_node_id_fkey"
            columns: ["skill_node_id"]
            isOneToOne: false
            referencedRelation: "skill_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_skills: {
        Row: {
          created_at: string
          id: string
          is_checked: boolean
          roadmap_id: string
          skill_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_checked?: boolean
          roadmap_id: string
          skill_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_checked?: boolean
          roadmap_id?: string
          skill_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_skills_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_step_resources: {
        Row: {
          created_at: string
          difficulty: string | null
          duration: string | null
          id: string
          step_id: string
          title: string
          type: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          difficulty?: string | null
          duration?: string | null
          id?: string
          step_id: string
          title: string
          type?: string | null
          url?: string | null
        }
        Update: {
          created_at?: string
          difficulty?: string | null
          duration?: string | null
          id?: string
          step_id?: string
          title?: string
          type?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_step_resources_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "roadmap_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_steps: {
        Row: {
          assessment_criteria: Json | null
          common_pitfalls: Json | null
          completed: boolean
          created_at: string
          description: string | null
          due_date: string | null
          duration: string | null
          estimated_hours: number | null
          id: string
          learning_objectives: Json | null
          milestones: Json | null
          notes: string | null
          order_index: number
          prerequisites: Json | null
          real_world_examples: Json | null
          roadmap_id: string
          task: string | null
          tasks: Json | null
          title: string
          topics: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assessment_criteria?: Json | null
          common_pitfalls?: Json | null
          completed?: boolean
          created_at?: string
          description?: string | null
          due_date?: string | null
          duration?: string | null
          estimated_hours?: number | null
          id?: string
          learning_objectives?: Json | null
          milestones?: Json | null
          notes?: string | null
          order_index: number
          prerequisites?: Json | null
          real_world_examples?: Json | null
          roadmap_id: string
          task?: string | null
          tasks?: Json | null
          title: string
          topics?: string[] | null
          updated_at?: string
        }
        Update: {
          assessment_criteria?: Json | null
          common_pitfalls?: Json | null
          completed?: boolean
          created_at?: string
          description?: string | null
          due_date?: string | null
          duration?: string | null
          estimated_hours?: number | null
          id?: string
          learning_objectives?: Json | null
          milestones?: Json | null
          notes?: string | null
          order_index?: number
          prerequisites?: Json | null
          real_world_examples?: Json | null
          roadmap_id?: string
          task?: string | null
          tasks?: Json | null
          title?: string
          topics?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_steps_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_templates: {
        Row: {
          created_at: string
          id: string
          is_public: boolean | null
          name: string | null
          roadmap_id: string
          template_data: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_public?: boolean | null
          name?: string | null
          roadmap_id: string
          template_data?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_public?: boolean | null
          name?: string | null
          roadmap_id?: string
          template_data?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_templates_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmaps: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          difficulty: string | null
          estimated_time: string | null
          id: string
          is_public: boolean
          progress: number
          status: string
          technologies: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          difficulty?: string | null
          estimated_time?: string | null
          id?: string
          is_public?: boolean
          progress?: number
          status?: string
          technologies?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          difficulty?: string | null
          estimated_time?: string | null
          id?: string
          is_public?: boolean
          progress?: number
          status?: string
          technologies?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_items: {
        Row: {
          collection_id: string | null
          created_at: string
          id: string
          notes: string | null
          subject_id: string
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          collection_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          subject_id: string
          subject_type: Database["public"]["Enums"]["interaction_subject"]
          updated_at?: string
          user_id: string
        }
        Update: {
          collection_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          subject_id?: string
          subject_type?: Database["public"]["Enums"]["interaction_subject"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_items_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "saved_posts_collections"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_posts: {
        Row: {
          collection_id: string | null
          created_at: string
          id: string
          notes: string | null
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          collection_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          post_id: string
          user_id: string
        }
        Update: {
          collection_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_posts_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "saved_posts_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_posts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_posts_collections: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          id: string
          is_default: boolean | null
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_default?: boolean | null
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_default?: boolean | null
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      search_edges: {
        Row: {
          dst: string
          edge_type: string
          src: string
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          dst: string
          edge_type: string
          src: string
          weight?: number | null
        }
        Update: {
          dst?: string
          edge_type?: string
          src?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "search_edges_dst_fkey"
            columns: ["dst"]
            isOneToOne: false
            referencedRelation: "search_index"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "search_edges_src_fkey"
            columns: ["src"]
            isOneToOne: false
            referencedRelation: "search_index"
            referencedColumns: ["key"]
          },
        ]
      }
      search_events: {
        Row: {
          clicked_key: string | null
          created_at: string | null
          id: number
          n_results: number | null
          position: number | null
          query: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          clicked_key?: string | null
          created_at?: string | null
          id?: number
          n_results?: number | null
          position?: number | null
          query?: string | null
          user_id?: string | null
        }
        Update: {
          clicked_key?: string | null
          created_at?: string | null
          id?: number
          n_results?: number | null
          position?: number | null
          query?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      search_index: {
        Row: {
          body: string | null
          display_title: string
          embedding: string | null
          entity_id: string
          entity_type: string
          key: string
          popularity: number | null
          subtitle: string | null
          title: string
          tsv: unknown
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          display_title: string
          embedding?: string | null
          entity_id: string
          entity_type: string
          key: string
          popularity?: number | null
          subtitle?: string | null
          title: string
          tsv?: never
          updated_at?: string | null
        }
        Update: {
          body?: string | null
          display_title?: string
          embedding?: string | null
          entity_id?: string
          entity_type?: string
          key?: string
          popularity?: number | null
          subtitle?: string | null
          title?: string
          tsv?: never
          updated_at?: string | null
        }
        Relationships: []
      }
      skill_dependencies: {
        Row: {
          created_at: string | null
          dependency_type: string
          id: string
          prerequisite_id: string
          skill_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          dependency_type?: string
          id?: string
          prerequisite_id: string
          skill_id: string
        }
        Update: {
          created_at?: string | null
          dependency_type?: string
          id?: string
          prerequisite_id?: string
          skill_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_dependencies_prerequisite_id_fkey"
            columns: ["prerequisite_id"]
            isOneToOne: false
            referencedRelation: "skill_nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skill_dependencies_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skill_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_nodes: {
        Row: {
          content_type: string
          created_at: string | null
          description: string | null
          difficulty_level: string
          display_order: number | null
          domain: string
          estimated_hours: number | null
          id: string
          is_active: boolean | null
          learning_outcomes: string[] | null
          name: string
          subdomain: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content_type?: string
          created_at?: string | null
          description?: string | null
          difficulty_level?: string
          display_order?: number | null
          domain: string
          estimated_hours?: number | null
          id?: string
          is_active?: boolean | null
          learning_outcomes?: string[] | null
          name: string
          subdomain?: string | null
          updated_at?: string | null
        }
        Update: {
          content_type?: string
          created_at?: string | null
          description?: string | null
          difficulty_level?: string
          display_order?: number | null
          domain?: string
          estimated_hours?: number | null
          id?: string
          is_active?: boolean | null
          learning_outcomes?: string[] | null
          name?: string
          subdomain?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          created_at: string | null
          id: string
          message: string
          status: string
          subject: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          status?: string
          subject: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          status?: string
          subject?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_activity: {
        Row: {
          activity_type: string
          created_at: string
          device_type: string | null
          id: string
          ip_address: unknown
          metadata: Json | null
          post_id: string | null
          roadmap_id: string | null
          target_user_id: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          created_at?: string
          device_type?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          post_id?: string | null
          roadmap_id?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          activity_type?: string
          created_at?: string
          device_type?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          post_id?: string | null
          roadmap_id?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_activity_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_activity_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      user_encryption_keys: {
        Row: {
          created_at: string
          encrypted_private_key: string
          id: string
          key_salt: string
          key_version: number
          public_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encrypted_private_key: string
          id?: string
          key_salt: string
          key_version?: number
          public_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          encrypted_private_key?: string
          id?: string
          key_salt?: string
          key_version?: number
          public_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          allow_follow_requests: boolean | null
          created_at: string
          display_name: string | null
          email_notifications: boolean | null
          id: string
          interests: string[] | null
          language: string | null
          login_notifications: boolean | null
          marketing_emails: boolean | null
          primary_domain: string | null
          profile_visibility: string | null
          push_notifications: boolean | null
          show_online_status: boolean | null
          theme: string | null
          timezone: string | null
          two_factor_enabled: boolean | null
          updated_at: string
          user_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          allow_follow_requests?: boolean | null
          created_at?: string
          display_name?: string | null
          email_notifications?: boolean | null
          id?: string
          interests?: string[] | null
          language?: string | null
          login_notifications?: boolean | null
          marketing_emails?: boolean | null
          primary_domain?: string | null
          profile_visibility?: string | null
          push_notifications?: boolean | null
          show_online_status?: boolean | null
          theme?: string | null
          timezone?: string | null
          two_factor_enabled?: boolean | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          allow_follow_requests?: boolean | null
          created_at?: string
          display_name?: string | null
          email_notifications?: boolean | null
          id?: string
          interests?: string[] | null
          language?: string | null
          login_notifications?: boolean | null
          marketing_emails?: boolean | null
          primary_domain?: string | null
          profile_visibility?: string | null
          push_notifications?: boolean | null
          show_online_status?: boolean | null
          theme?: string | null
          timezone?: string | null
          two_factor_enabled?: boolean | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      user_profile_details: {
        Row: {
          achievements: Json | null
          bio: string | null
          company: string | null
          created_at: string
          experience_level: string | null
          id: string
          interested_domains: string[] | null
          interested_subdomains: string[] | null
          job_title: string | null
          join_date: string | null
          learning_path: Json | null
          location: string | null
          portfolio_url: string | null
          skills: Json | null
          social_links: Json | null
          total_comments_received: number | null
          total_likes_received: number | null
          total_posts: number | null
          total_roadmaps: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievements?: Json | null
          bio?: string | null
          company?: string | null
          created_at?: string
          experience_level?: string | null
          id?: string
          interested_domains?: string[] | null
          interested_subdomains?: string[] | null
          job_title?: string | null
          join_date?: string | null
          learning_path?: Json | null
          location?: string | null
          portfolio_url?: string | null
          skills?: Json | null
          social_links?: Json | null
          total_comments_received?: number | null
          total_likes_received?: number | null
          total_posts?: number | null
          total_roadmaps?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          achievements?: Json | null
          bio?: string | null
          company?: string | null
          created_at?: string
          experience_level?: string | null
          id?: string
          interested_domains?: string[] | null
          interested_subdomains?: string[] | null
          job_title?: string | null
          join_date?: string | null
          learning_path?: Json | null
          location?: string | null
          portfolio_url?: string | null
          skills?: Json | null
          social_links?: Json | null
          total_comments_received?: number | null
          total_likes_received?: number | null
          total_posts?: number | null
          total_roadmaps?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_resource_ratings: {
        Row: {
          created_at: string
          id: string
          resource_id: string
          stars: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          resource_id: string
          stars: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          resource_id?: string
          stars?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_resource_ratings_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "user_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      user_resource_reports: {
        Row: {
          created_at: string
          description: string | null
          id: string
          reason: string
          reporter_id: string
          resource_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          reason: string
          reporter_id: string
          resource_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          resource_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_resource_reports_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "user_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      user_resources: {
        Row: {
          avg_rating: number | null
          category: string
          created_at: string
          description: string
          difficulty: string
          file_type: string | null
          file_url: string | null
          id: string
          is_active: boolean
          link: string | null
          moderation_note: string | null
          resource_type: string
          status: string
          tags: string[] | null
          title: string
          total_ratings: number
          updated_at: string
          user_id: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          avg_rating?: number | null
          category: string
          created_at?: string
          description: string
          difficulty?: string
          file_type?: string | null
          file_url?: string | null
          id?: string
          is_active?: boolean
          link?: string | null
          moderation_note?: string | null
          resource_type?: string
          status?: string
          tags?: string[] | null
          title: string
          total_ratings?: number
          updated_at?: string
          user_id: string
          view_count?: number
        }
        Update: {
          avg_rating?: number | null
          category?: string
          created_at?: string
          description?: string
          difficulty?: string
          file_type?: string | null
          file_url?: string | null
          id?: string
          is_active?: boolean
          link?: string | null
          moderation_note?: string | null
          resource_type?: string
          status?: string
          tags?: string[] | null
          title?: string
          total_ratings?: number
          updated_at?: string
          user_id?: string
          view_count?: number
        }
        Relationships: []
      }
      user_seen_resources: {
        Row: {
          id: string
          resource_id: string
          seen_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          resource_id: string
          seen_at?: string | null
          user_id: string
        }
        Update: {
          id?: string
          resource_id?: string
          seen_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_seen_resources_resource_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_seen_resources_resource_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "v_resource_features"
            referencedColumns: ["resource_id"]
          },
        ]
      }
      user_sessions: {
        Row: {
          browser: string | null
          city: string | null
          country: string | null
          created_at: string
          device_name: string | null
          device_type: string | null
          expires_at: string | null
          id: string
          ip_address: unknown
          is_active: boolean | null
          last_activity: string
          masked_ip: string | null
          os: string | null
          security_notes: string | null
          timezone: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          device_name?: string | null
          device_type?: string | null
          expires_at?: string | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string
          masked_ip?: string | null
          os?: string | null
          security_notes?: string | null
          timezone?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          browser?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          device_name?: string | null
          device_type?: string | null
          expires_at?: string | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string
          masked_ip?: string | null
          os?: string | null
          security_notes?: string | null
          timezone?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          allow_follow_requests: boolean
          company: string | null
          created_at: string
          email_notifications: boolean
          experience_level: string | null
          interested_domains: string[]
          interested_subdomains: string[]
          interests: string[]
          language: string
          login_notifications: boolean
          marketing_emails: boolean
          portfolio_url: string | null
          primary_domain: string | null
          profile_visibility: string
          push_notifications: boolean
          show_online_status: boolean
          skills: NonNullable<Json>
          social_links: NonNullable<Json>
          theme: string
          timezone: string | null
          two_factor_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allow_follow_requests?: boolean
          company?: string | null
          created_at?: string
          email_notifications?: boolean
          experience_level?: string | null
          interested_domains?: string[]
          interested_subdomains?: string[]
          interests?: string[]
          language?: string
          login_notifications?: boolean
          marketing_emails?: boolean
          portfolio_url?: string | null
          primary_domain?: string | null
          profile_visibility?: string
          push_notifications?: boolean
          show_online_status?: boolean
          skills?: NonNullable<Json>
          social_links?: NonNullable<Json>
          theme?: string
          timezone?: string | null
          two_factor_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          allow_follow_requests?: boolean
          company?: string | null
          created_at?: string
          email_notifications?: boolean
          experience_level?: string | null
          interested_domains?: string[]
          interested_subdomains?: string[]
          interests?: string[]
          language?: string
          login_notifications?: boolean
          marketing_emails?: boolean
          portfolio_url?: string | null
          primary_domain?: string | null
          profile_visibility?: string
          push_notifications?: boolean
          show_online_status?: boolean
          skills?: NonNullable<Json>
          social_links?: NonNullable<Json>
          theme?: string
          timezone?: string | null
          two_factor_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_skill_progress: {
        Row: {
          completed_at: string | null
          confidence_level: number | null
          created_at: string | null
          id: string
          skill_node_id: string
          started_at: string | null
          status: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          confidence_level?: number | null
          created_at?: string | null
          id?: string
          skill_node_id: string
          started_at?: string | null
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          confidence_level?: number | null
          created_at?: string | null
          id?: string
          skill_node_id?: string
          started_at?: string | null
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_skill_progress_skill_node_id_fkey"
            columns: ["skill_node_id"]
            isOneToOne: false
            referencedRelation: "skill_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      videos: {
        Row: {
          category: string | null
          channel: string | null
          channel_avatar: string | null
          created_at: string
          duration: string | null
          id: string
          thumbnail: string | null
          title: string
          upload_time: string | null
          views: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          channel?: string | null
          channel_avatar?: string | null
          created_at?: string
          duration?: string | null
          id?: string
          thumbnail?: string | null
          title: string
          upload_time?: string | null
          views?: string | null
        }
        Update: {
          category?: string | null
          channel?: string | null
          channel_avatar?: string | null
          created_at?: string
          duration?: string | null
          id?: string
          thumbnail?: string | null
          title?: string
          upload_time?: string | null
          views?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      interactions_training_view: {
        Row: {
          created_at: string | null
          id: string | null
          interaction_type: string | null
          item_id: string | null
          item_type: string | null
          metadata: Json | null
          score: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          interaction_type?: string | null
          item_id?: string | null
          item_type?: string | null
          metadata?: Json | null
          score?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          interaction_type?: string | null
          item_id?: string | null
          item_type?: string | null
          metadata?: Json | null
          score?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      v_recommendation_outcomes: {
        Row: {
          converted: boolean | null
          impressed_at: string | null
          model_version: string | null
          position: number | null
          resource_id: string | null
          surface: string | null
          user_id: string | null
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          converted?: never
          impressed_at?: string | null
          model_version?: string | null
          position?: number | null
          resource_id?: string | null
          surface?: string | null
          user_id?: string | null
          variant?: string | null
        }
        Update: {
          converted?: never
          impressed_at?: string | null
          model_version?: string | null
          position?: number | null
          resource_id?: string | null
          surface?: string | null
          user_id?: string | null
          variant?: string | null
        }
        Relationships: []
      }
      v_resource_features: {
        Row: {
          avg_rating: number | null
          category: string | null
          click_count: number | null
          created_at: string | null
          description: string | null
          difficulty: string | null
          domain: string | null
          duration: string | null
          estimated_time: string | null
          is_active: boolean | null
          is_featured: boolean | null
          is_free: boolean | null
          language: string | null
          link: string | null
          provider: string | null
          recommend_percent: number | null
          resource_id: string | null
          resource_type: string | null
          section_type: string | null
          skills: string[] | null
          subdomain: string | null
          title: string | null
          total_dwell_ms: number | null
          total_ratings: number | null
          total_reviews: number | null
          total_votes: number | null
          view_count: number | null
          weighted_rating: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_session_sequences: {
        Row: {
          ended_at: string | null
          event_count: number | null
          session_id: string | null
          started_at: string | null
          subject_path: string[] | null
          surface_path: string[] | null
          total_dwell_ms: number | null
          user_id: string | null
          verb_path: string[] | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_user_item_implicit: {
        Row: {
          event_count: number | null
          last_seen_at: string | null
          resource_id: string | null
          score: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      add_group_member: {
        Args: { _conversation_id: string; _new_member_id: string }
        Returns: undefined
      }
      calculate_weighted_rating: {
        Args: { p_resource_id: string }
        Returns: number
      }
      can_message_user: {
        Args: { _recipient_id: string; _sender_id: string }
        Returns: boolean
      }
      can_view_profile: {
        Args: { _profile_user_id: string; _viewer_id: string }
        Returns: boolean
      }
      check_rating_rate_limit: { Args: { p_user_id: string }; Returns: boolean }
      cleanup_old_activity: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      contains_blocked_content: {
        Args: { p_content: string }
        Returns: boolean
      }
      create_default_collections_for_existing_users: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_default_preferences_for_existing_users: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_group_conversation: {
        Args: { _description?: string; _member_ids: string[]; _name: string }
        Returns: string
      }
      delete_user_account: {
        Args: { user_id_to_delete: string }
        Returns: undefined
      }
      find_or_create_conversation: {
        Args: { _user1: string; _user2: string }
        Returns: string
      }
      get_basic_profile_info: {
        Args: { target_user_id: string }
        Returns: Json
      }
      get_my_sessions: {
        Args: Record<PropertyKey, never>
        Returns: {
          browser: string
          country: string
          created_at: string
          device_type: string
          id: string
          is_active: boolean
          last_activity: string
          os: string
        }[]
      }
      get_post_author_info: {
        Args: { _author_id: string; _viewer_id: string }
        Returns: Json
      }
      get_profile_stats: { Args: { target_user_id: string }; Returns: Json }
      get_recommendations: {
        Args: { domain_input?: string; user_id_input: string }
        Returns: {
          id: string
          reason: string
          score: number
          title: string
        }[]
      }
      get_site_average_rating: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_user_public_key: { Args: { target_user_id: string }; Returns: string }
      get_visible_user_activity: {
        Args: { target_user_id: string }
        Returns: {
          activity_type: string
          created_at: string
          id: string
          post_id: string
          roadmap_id: string
          target_profile_id: string
          user_id: string
        }[]
      }
      has_community_role: {
        Args: {
          _community_id: string
          _role: Database["public"]["Enums"]["community_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin:
        | { Args: Record<PropertyKey, never>; Returns: boolean }
        | { Args: { user_uuid: string }; Returns: boolean }
      is_conversation_participant: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      leave_group: { Args: { _conversation_id: string }; Returns: undefined }
      mask_ip_address: { Args: { ip: unknown }; Returns: string }
      migrate_profile_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      next_steps: {
        Args: { p_k?: number; p_key: string }
        Returns: {
          display_title: string
          item_key: string
          reason: string
        }[]
      }
      register_first_admin: {
        Args: { admin_email: string; admin_user_id: string }
        Returns: boolean
      }
      related_items: {
        Args: { p_k?: number; p_key: string }
        Returns: {
          display_title: string
          entity_type: string
          item_key: string
          reason: string
          score: number
        }[]
      }
      remove_group_member: {
        Args: { _conversation_id: string; _member_id: string }
        Returns: undefined
      }
      search_items: {
        Args: { p_k?: number; q_text: string; q_vec: string; types?: string[] }
        Returns: {
          dense: number
          display_title: string
          entity_id: string
          entity_type: string
          item_key: string
          lexical: number
          score: number
          subtitle: string
        }[]
      }
      search_profiles: {
        Args: { result_limit?: number; search_query: string }
        Returns: {
          avatar_url: string
          full_name: string
          user_id: string
        }[]
      }
      send_comment_notification: {
        Args: {
          p_comment_text: string
          p_post_id: string
          p_post_owner_id: string
          p_post_title: string
        }
        Returns: undefined
      }
      send_follow_accepted_notification: {
        Args: { p_requester_id: string }
        Returns: undefined
      }
      send_follow_notification: {
        Args: { p_followed_user_id: string }
        Returns: undefined
      }
      send_follow_request_notification: {
        Args: { p_requested_user_id: string }
        Returns: undefined
      }
      send_like_notification: {
        Args: {
          p_post_id: string
          p_post_owner_id: string
          p_post_title: string
        }
        Returns: undefined
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      sidx_upsert: {
        Args: {
          p_body: string
          p_disp: string
          p_id: string
          p_sub: string
          p_type: string
        }
        Returns: undefined
      }
      suggest: {
        Args: { per_type?: number; q_text: string }
        Returns: {
          display_title: string
          entity_id: string
          entity_type: string
          item_key: string
          subtitle: string
        }[]
      }
      toggle_group_admin: {
        Args: { _conversation_id: string; _member_id: string }
        Returns: undefined
      }
      track_interaction: {
        Args: {
          _context?: Json
          _dwell_ms?: number
          _event_type: Database["public"]["Enums"]["interaction_verb"]
          _model_version?: string
          _position?: number
          _session_id?: string
          _subject_id?: string
          _subject_type: Database["public"]["Enums"]["interaction_subject"]
          _surface?: string
          _variant?: string
        }
        Returns: number
      }
      update_group_settings: {
        Args: {
          _avatar_url?: string
          _conversation_id: string
          _description?: string
          _name?: string
        }
        Returns: undefined
      }
    }
    Enums: {
      community_role: "admin" | "moderator" | "member"
      interaction_subject:
        | "resource"
        | "post"
        | "roadmap"
        | "skill"
        | "profile"
        | "search"
        | "user_resource"
      interaction_verb:
        | "impression"
        | "click"
        | "open"
        | "dwell"
        | "download"
        | "like"
        | "unlike"
        | "save"
        | "unsave"
        | "share"
        | "comment"
        | "rate"
        | "vote"
        | "complete"
        | "search"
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
    Enums: {
      community_role: ["admin", "moderator", "member"],
      interaction_subject: [
        "resource",
        "post",
        "roadmap",
        "skill",
        "profile",
        "search",
        "user_resource",
      ],
      interaction_verb: [
        "impression",
        "click",
        "open",
        "dwell",
        "download",
        "like",
        "unlike",
        "save",
        "unsave",
        "share",
        "comment",
        "rate",
        "vote",
        "complete",
        "search",
      ],
    },
  },
} as const
