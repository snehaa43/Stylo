export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string | null;
          age: number | null;
          city: string | null;
          gender: string | null;
          referral_source: string | null;
          avatar_url: string | null;
          budget: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name?: string | null;
          age?: number | null;
          city?: string | null;
          gender?: string | null;
          referral_source?: string | null;
          avatar_url?: string | null;
          budget?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string | null;
          age?: number | null;
          city?: string | null;
          gender?: string | null;
          referral_source?: string | null;
          avatar_url?: string | null;
          budget?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      style_profiles: {
        Row: {
          id: string;
          user_id: string;
          preferred_styles: string[];
          preferred_colors: string[];
          preferred_fits: string[];
          disliked_styles: string[];
          comfort_preferences: string[];
          summary: string | null;
          onboarding_completed: boolean;
          questionnaire_responses: Json | null;
          questionnaire_analysis: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          preferred_styles?: string[];
          preferred_colors?: string[];
          preferred_fits?: string[];
          disliked_styles?: string[];
          comfort_preferences?: string[];
          summary?: string | null;
          onboarding_completed?: boolean;
          questionnaire_responses?: Json | null;
          questionnaire_analysis?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          preferred_styles?: string[];
          preferred_colors?: string[];
          preferred_fits?: string[];
          disliked_styles?: string[];
          comfort_preferences?: string[];
          summary?: string | null;
          onboarding_completed?: boolean;
          questionnaire_responses?: Json | null;
          questionnaire_analysis?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      wardrobe_items: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          category: string;
          subcategory: string | null;
          color: string;
          pattern: string | null;
          style: string | null;
          fit: string | null;
          occasions: string[];
          image_path: string;
          status: string;
          is_favorite: boolean;
          price: number | null;
          currency: string;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          category: string;
          subcategory?: string | null;
          color: string;
          pattern?: string | null;
          style?: string | null;
          fit?: string | null;
          occasions?: string[];
          image_path: string;
          status?: string;
          is_favorite?: boolean;
          price?: number | null;
          currency?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          category?: string;
          subcategory?: string | null;
          color?: string;
          pattern?: string | null;
          style?: string | null;
          fit?: string | null;
          occasions?: string[];
          image_path?: string;
          status?: string;
          is_favorite?: boolean;
          price?: number | null;
          currency?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      outfits: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          occasion: string;
          style: string;
          explanation: string;
          styling_tip: string | null;
          context_used: Json;
          is_saved: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          occasion: string;
          style: string;
          explanation: string;
          styling_tip?: string | null;
          context_used?: Json;
          is_saved?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          occasion?: string;
          style?: string;
          explanation?: string;
          styling_tip?: string | null;
          context_used?: Json;
          is_saved?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      outfit_items: {
        Row: {
          id: string;
          outfit_id: string;
          wardrobe_item_id: string;
          position: number;
        };
        Insert: {
          id?: string;
          outfit_id: string;
          wardrobe_item_id: string;
          position?: number;
        };
        Update: {
          id?: string;
          outfit_id?: string;
          wardrobe_item_id?: string;
          position?: number;
        };
        Relationships: [];
      };
      outfit_feedback: {
        Row: {
          id: string;
          user_id: string;
          outfit_id: string;
          feedback_type: string;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          outfit_id: string;
          feedback_type: string;
          comment?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          outfit_id?: string;
          feedback_type?: string;
          comment?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      outfit_history: {
        Row: {
          id: string;
          user_id: string;
          outfit_id: string;
          worn_at: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          outfit_id: string;
          worn_at?: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          outfit_id?: string;
          worn_at?: string;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      outfit_calendar: {
        Row: {
          id: string;
          user_id: string;
          outfit_id: string;
          scheduled_date: string;
          event_name: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          outfit_id: string;
          scheduled_date: string;
          event_name: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          outfit_id?: string;
          scheduled_date?: string;
          event_name?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      shopping_items: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          image_path: string;
          price: number | null;
          currency: string;
          report: Json;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          image_path: string;
          price?: number | null;
          currency?: string;
          report?: Json;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          image_path?: string;
          price?: number | null;
          currency?: string;
          report?: Json;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      style_preferences: {
        Row: {
          id: string;
          user_id: string;
          preference_type: string;
          preference_value: string;
          sentiment: string;
          source: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          preference_type: string;
          preference_value: string;
          sentiment?: string;
          source: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          preference_type?: string;
          preference_value?: string;
          sentiment?: string;
          source?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      chat_sessions: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      chat_messages: {
        Row: {
          id: string;
          session_id: string;
          role: string;
          content: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          role: string;
          content: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          role?: string;
          content?: string;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      affiliate_products: {
        Row: {
          id: string;
          name: string;
          category: string;
          color: string;
          style: string;
          keywords: string[];
          image_url: string | null;
          affiliate_url: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          category: string;
          color?: string;
          style?: string;
          keywords?: string[];
          image_url?: string | null;
          affiliate_url: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          category?: string;
          color?: string;
          style?: string;
          keywords?: string[];
          image_url?: string | null;
          affiliate_url?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      affiliate_clicks: {
        Row: {
          id: string;
          product_id: string;
          matched_category: string | null;
          occasion: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          matched_category?: string | null;
          occasion?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          matched_category?: string | null;
          occasion?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      user_outfit_usage: {
        Row: {
          user_id: string;
          total_generations: number;
          total_outfits_generated: number;
          gemini_generations: number;
          fallback_generations: number;
          last_occasion: string | null;
          last_generated_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          total_generations?: number;
          total_outfits_generated?: number;
          gemini_generations?: number;
          fallback_generations?: number;
          last_occasion?: string | null;
          last_generated_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          total_generations?: number;
          total_outfits_generated?: number;
          gemini_generations?: number;
          fallback_generations?: number;
          last_occasion?: string | null;
          last_generated_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      gemini_usage_logs: {
        Row: {
          id: string;
          user_id: string | null;
          operation: string;
          model: string;
          status: "ok" | "fallback" | "error" | "cache_hit";
          prompt_tokens: number;
          output_tokens: number;
          total_tokens: number;
          latency_ms: number;
          error_code: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          operation: string;
          model: string;
          status: "ok" | "fallback" | "error" | "cache_hit";
          prompt_tokens?: number;
          output_tokens?: number;
          total_tokens?: number;
          latency_ms?: number;
          error_code?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          operation?: string;
          model?: string;
          status?: "ok" | "fallback" | "error" | "cache_hit";
          prompt_tokens?: number;
          output_tokens?: number;
          total_tokens?: number;
          latency_ms?: number;
          error_code?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      increment_user_outfit_usage: {
        Args: {
          p_user_id: string;
          p_outfits_count: number;
          p_used_fallback: boolean;
          p_occasion?: string | null;
        };
        Returns: {
          total_generations: number;
          total_outfits_generated: number;
          gemini_generations: number;
          fallback_generations: number;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
