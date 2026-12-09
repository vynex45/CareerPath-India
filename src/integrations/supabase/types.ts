export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      assessments: {
        Row: {
          answers: Json | null;
          created_at: string;
          id: string;
          insights: Json | null;
          kind: string;
          score: number | null;
          user_id: string;
        };
        Insert: {
          answers?: Json | null;
          created_at?: string;
          id?: string;
          insights?: Json | null;
          kind: string;
          score?: number | null;
          user_id: string;
        };
        Update: {
          answers?: Json | null;
          created_at?: string;
          id?: string;
          insights?: Json | null;
          kind?: string;
          score?: number | null;
          user_id?: string;
        };
        Relationships: [];
      };
      careers_live: {
        Row: {
          ai_automation_risk: string;
          books: Json;
          category: string;
          certifications: Json;
          courses: Json;
          created_at: string;
          daily_responsibilities: string[];
          demand_score: number;
          description: string | null;
          duration: string | null;
          eligibility: string | null;
          emoji: string | null;
          entrance_exams: Json;
          faqs: Json;
          fees_inr: string | null;
          future_proof: boolean;
          hero_image_url: string | null;
          id: string;
          is_active: boolean;
          is_featured: boolean;
          min_education: string;
          name: string;
          news_url: string | null;
          physical_requirement: string | null;
          promotion_path: string[];
          qualifications: Json;
          recruiters: Json;
          related_slugs: string[];
          remote_friendly: boolean;
          required_skills: string[];
          required_subjects: string[];
          roadmap: Json;
          salary: Json;
          scholarships: Json;
          sector: string;
          seo_description: string | null;
          seo_title: string | null;
          short_name: string | null;
          slug: string;
          sub_category: string | null;
          tagline: string | null;
          tags: string[];
          top_colleges: Json;
          updated_at: string;
          videos: Json;
          women_friendly: boolean;
          work_environment: string | null;
          work_life_balance: number | null;
        };
        Insert: {
          ai_automation_risk?: string;
          books?: Json;
          category: string;
          certifications?: Json;
          courses?: Json;
          created_at?: string;
          daily_responsibilities?: string[];
          demand_score?: number;
          description?: string | null;
          duration?: string | null;
          eligibility?: string | null;
          emoji?: string | null;
          entrance_exams?: Json;
          faqs?: Json;
          fees_inr?: string | null;
          future_proof?: boolean;
          hero_image_url?: string | null;
          id?: string;
          is_active?: boolean;
          is_featured?: boolean;
          min_education?: string;
          name: string;
          news_url?: string | null;
          physical_requirement?: string | null;
          promotion_path?: string[];
          qualifications?: Json;
          recruiters?: Json;
          related_slugs?: string[];
          remote_friendly?: boolean;
          required_skills?: string[];
          required_subjects?: string[];
          roadmap?: Json;
          salary?: Json;
          scholarships?: Json;
          sector?: string;
          seo_description?: string | null;
          seo_title?: string | null;
          short_name?: string | null;
          slug: string;
          sub_category?: string | null;
          tagline?: string | null;
          tags?: string[];
          top_colleges?: Json;
          updated_at?: string;
          videos?: Json;
          women_friendly?: boolean;
          work_environment?: string | null;
          work_life_balance?: number | null;
        };
        Update: {
          ai_automation_risk?: string;
          books?: Json;
          category?: string;
          certifications?: Json;
          courses?: Json;
          created_at?: string;
          daily_responsibilities?: string[];
          demand_score?: number;
          description?: string | null;
          duration?: string | null;
          eligibility?: string | null;
          emoji?: string | null;
          entrance_exams?: Json;
          faqs?: Json;
          fees_inr?: string | null;
          future_proof?: boolean;
          hero_image_url?: string | null;
          id?: string;
          is_active?: boolean;
          is_featured?: boolean;
          min_education?: string;
          name?: string;
          news_url?: string | null;
          physical_requirement?: string | null;
          promotion_path?: string[];
          qualifications?: Json;
          recruiters?: Json;
          related_slugs?: string[];
          remote_friendly?: boolean;
          required_skills?: string[];
          required_subjects?: string[];
          roadmap?: Json;
          salary?: Json;
          scholarships?: Json;
          sector?: string;
          seo_description?: string | null;
          seo_title?: string | null;
          short_name?: string | null;
          slug?: string;
          sub_category?: string | null;
          tagline?: string | null;
          tags?: string[];
          top_colleges?: Json;
          updated_at?: string;
          videos?: Json;
          women_friendly?: boolean;
          work_environment?: string | null;
          work_life_balance?: number | null;
        };
        Relationships: [];
      };
      college_cutoffs: {
        Row: {
          category: string;
          closing_value: string;
          college_slug: string;
          created_at: string;
          exam: string;
          id: string;
          is_sample: boolean;
          last_updated: string;
          metric_label: string;
          program: string;
          pwd: boolean;
          quota: string;
          round: string;
          source_url: string;
          year: number;
        };
        Insert: {
          category: string;
          closing_value: string;
          college_slug: string;
          created_at?: string;
          exam: string;
          id?: string;
          is_sample?: boolean;
          last_updated?: string;
          metric_label?: string;
          program: string;
          pwd?: boolean;
          quota: string;
          round: string;
          source_url: string;
          year: number;
        };
        Update: {
          category?: string;
          closing_value?: string;
          college_slug?: string;
          created_at?: string;
          exam?: string;
          id?: string;
          is_sample?: boolean;
          last_updated?: string;
          metric_label?: string;
          program?: string;
          pwd?: boolean;
          quota?: string;
          round?: string;
          source_url?: string;
          year?: number;
        };
        Relationships: [];
      };
      colleges: {
        Row: {
          avg_package_inr: string | null;
          branches: string[] | null;
          category: string | null;
          city: string | null;
          created_at: string;
          cutoff: Json | null;
          description: string | null;
          entrance_exams: string[] | null;
          established: number | null;
          facilities: string[] | null;
          fees_inr: string | null;
          id: string;
          image_url: string | null;
          is_active: boolean;
          name: string;
          nirf_rank: number | null;
          nirf_category: string | null;
          short_name: string | null;
          slug: string;
          state: string | null;
          type: string;
          updated_at: string;
          website: string | null;
        };
        Insert: {
          avg_package_inr?: string | null;
          branches?: string[] | null;
          category?: string | null;
          city?: string | null;
          created_at?: string;
          cutoff?: Json | null;
          description?: string | null;
          entrance_exams?: string[] | null;
          established?: number | null;
          facilities?: string[] | null;
          fees_inr?: string | null;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          name: string;
          nirf_rank?: number | null;
          nirf_category?: string | null;
          short_name?: string | null;
          slug: string;
          state?: string | null;
          type?: string;
          updated_at?: string;
          website?: string | null;
        };
        Update: {
          avg_package_inr?: string | null;
          branches?: string[] | null;
          category?: string | null;
          city?: string | null;
          created_at?: string;
          cutoff?: Json | null;
          description?: string | null;
          entrance_exams?: string[] | null;
          established?: number | null;
          facilities?: string[] | null;
          fees_inr?: string | null;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          name?: string;
          nirf_rank?: number | null;
          nirf_category?: string | null;
          short_name?: string | null;
          slug?: string;
          state?: string | null;
          type?: string;
          updated_at?: string;
          website?: string | null;
        };
        Relationships: [];
      };
      community_posts: {
        Row: {
          body: string;
          category: string | null;
          created_at: string;
          id: string;
          reply_count: number;
          tags: string[] | null;
          title: string;
          updated_at: string;
          upvotes: number;
          user_id: string;
        };
        Insert: {
          body: string;
          category?: string | null;
          created_at?: string;
          id?: string;
          reply_count?: number;
          tags?: string[] | null;
          title: string;
          updated_at?: string;
          upvotes?: number;
          user_id: string;
        };
        Update: {
          body?: string;
          category?: string | null;
          created_at?: string;
          id?: string;
          reply_count?: number;
          tags?: string[] | null;
          title?: string;
          updated_at?: string;
          upvotes?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      community_replies: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          post_id: string;
          user_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          post_id: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          post_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "community_replies_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "community_posts";
            referencedColumns: ["id"];
          },
        ];
      };
      exams_live: {
        Row: {
          apply_url: string | null;
          board: string;
          category: string;
          created_at: string;
          description: string | null;
          eligibility: string | null;
          exam_date: string | null;
          id: string;
          is_active: boolean;
          name: string;
          notification_date: string | null;
          official_url: string | null;
          priority: string;
          registration_end: string | null;
          registration_start: string | null;
          result_date: string | null;
          short_name: string | null;
          slug: string;
          status: string;
          tags: string[];
          updated_at: string;
        };
        Insert: {
          apply_url?: string | null;
          board: string;
          category: string;
          created_at?: string;
          description?: string | null;
          eligibility?: string | null;
          exam_date?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          notification_date?: string | null;
          official_url?: string | null;
          priority?: string;
          registration_end?: string | null;
          registration_start?: string | null;
          result_date?: string | null;
          short_name?: string | null;
          slug: string;
          status?: string;
          tags?: string[];
          updated_at?: string;
        };
        Update: {
          apply_url?: string | null;
          board?: string;
          category?: string;
          created_at?: string;
          description?: string | null;
          eligibility?: string | null;
          exam_date?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          notification_date?: string | null;
          official_url?: string | null;
          priority?: string;
          registration_end?: string | null;
          registration_start?: string | null;
          result_date?: string | null;
          short_name?: string | null;
          slug?: string;
          status?: string;
          tags?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      govt_jobs: {
        Row: {
          age_limit: string | null;
          apply_url: string | null;
          category: string | null;
          created_at: string;
          description: string | null;
          exam_date: string | null;
          id: string;
          is_active: boolean;
          last_date: string | null;
          location: string | null;
          notification_date: string | null;
          organization: string | null;
          qualification: string | null;
          salary_range: string | null;
          slug: string;
          tags: string[] | null;
          title: string;
          updated_at: string;
          vacancies: number | null;
        };
        Insert: {
          age_limit?: string | null;
          apply_url?: string | null;
          category?: string | null;
          created_at?: string;
          description?: string | null;
          exam_date?: string | null;
          id?: string;
          is_active?: boolean;
          last_date?: string | null;
          location?: string | null;
          notification_date?: string | null;
          organization?: string | null;
          qualification?: string | null;
          salary_range?: string | null;
          slug: string;
          tags?: string[] | null;
          title: string;
          updated_at?: string;
          vacancies?: number | null;
        };
        Update: {
          age_limit?: string | null;
          apply_url?: string | null;
          category?: string | null;
          created_at?: string;
          description?: string | null;
          exam_date?: string | null;
          id?: string;
          is_active?: boolean;
          last_date?: string | null;
          location?: string | null;
          notification_date?: string | null;
          organization?: string | null;
          qualification?: string | null;
          salary_range?: string | null;
          slug?: string;
          tags?: string[] | null;
          title?: string;
          updated_at?: string;
          vacancies?: number | null;
        };
        Relationships: [];
      };
      mentors: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          city: string | null;
          contact_email: string | null;
          created_at: string;
          experience_years: number | null;
          expertise: string[] | null;
          hourly_rate_inr: number | null;
          id: string;
          is_active: boolean;
          is_available: boolean;
          languages: string[] | null;
          linkedin_url: string | null;
          name: string;
          title: string | null;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          city?: string | null;
          contact_email?: string | null;
          created_at?: string;
          experience_years?: number | null;
          expertise?: string[] | null;
          hourly_rate_inr?: number | null;
          id?: string;
          is_active?: boolean;
          is_available?: boolean;
          languages?: string[] | null;
          linkedin_url?: string | null;
          name: string;
          title?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          city?: string | null;
          contact_email?: string | null;
          created_at?: string;
          experience_years?: number | null;
          expertise?: string[] | null;
          hourly_rate_inr?: number | null;
          id?: string;
          is_active?: boolean;
          is_available?: boolean;
          languages?: string[] | null;
          linkedin_url?: string | null;
          name?: string;
          title?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          body: string | null;
          created_at: string;
          id: string;
          kind: string | null;
          link: string | null;
          read: boolean;
          title: string;
          user_id: string;
        };
        Insert: {
          body?: string | null;
          created_at?: string;
          id?: string;
          kind?: string | null;
          link?: string | null;
          read?: boolean;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          id?: string;
          kind?: string | null;
          link?: string | null;
          read?: boolean;
          title?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          city: string | null;
          created_at: string;
          full_name: string | null;
          id: string;
          income_bracket: string;
          interests: string[] | null;
          is_pwd: boolean;
          language: string;
          preferred_state: string | null;
          quota_preference: string;
          reservation_category: string;
          role: Database["public"]["Enums"]["user_role"];
          stream: string | null;
          student_class: string | null;
          updated_at: string;
        };
        Insert: {
          city?: string | null;
          created_at?: string;
          full_name?: string | null;
          id: string;
          income_bracket?: string;
          interests?: string[] | null;
          is_pwd?: boolean;
          language?: string;
          preferred_state?: string | null;
          quota_preference?: string;
          reservation_category?: string;
          role?: Database["public"]["Enums"]["user_role"];
          stream?: string | null;
          student_class?: string | null;
          updated_at?: string;
        };
        Update: {
          city?: string | null;
          created_at?: string;
          full_name?: string | null;
          id?: string;
          income_bracket?: string;
          interests?: string[] | null;
          is_pwd?: boolean;
          language?: string;
          preferred_state?: string | null;
          quota_preference?: string;
          reservation_category?: string;
          role?: Database["public"]["Enums"]["user_role"];
          stream?: string | null;
          student_class?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      saved_items: {
        Row: {
          created_at: string;
          id: string;
          item_slug: string;
          kind: Database["public"]["Enums"]["item_kind"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          item_slug: string;
          kind: Database["public"]["Enums"]["item_kind"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          item_slug?: string;
          kind?: Database["public"]["Enums"]["item_kind"];
          user_id?: string;
        };
        Relationships: [];
      };
      scholarships: {
        Row: {
          amount_inr: string | null;
          apply_url: string | null;
          category: string | null;
          class_level: string | null;
          created_at: string;
          deadline: string | null;
          description: string | null;
          eligibility: string | null;
          id: string;
          is_active: boolean;
          name: string;
          provider: string | null;
          sector: string | null;
          slug: string;
          state: string | null;
          tags: string[] | null;
          updated_at: string;
        };
        Insert: {
          amount_inr?: string | null;
          apply_url?: string | null;
          category?: string | null;
          class_level?: string | null;
          created_at?: string;
          deadline?: string | null;
          description?: string | null;
          eligibility?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          provider?: string | null;
          sector?: string | null;
          slug: string;
          state?: string | null;
          tags?: string[] | null;
          updated_at?: string;
        };
        Update: {
          amount_inr?: string | null;
          apply_url?: string | null;
          category?: string | null;
          class_level?: string | null;
          created_at?: string;
          deadline?: string | null;
          description?: string | null;
          eligibility?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          provider?: string | null;
          sector?: string | null;
          slug?: string;
          state?: string | null;
          tags?: string[] | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: boolean;
          maintenance_enabled: boolean;
          maintenance_message: string;
          coming_soon_enabled: boolean;
          coming_soon_title: string;
          coming_soon_message: string;
          coming_soon_launch_date: string | null;
          free_campaign_enabled: boolean;
          free_campaign_start_date: string;
          free_campaign_end_date: string;
          free_campaign_expired_message: string;
          updated_at: string;
        };
        Insert: {
          id?: boolean;
          maintenance_enabled?: boolean;
          maintenance_message?: string;
          coming_soon_enabled?: boolean;
          coming_soon_title?: string;
          coming_soon_message?: string;
          coming_soon_launch_date?: string | null;
          free_campaign_enabled?: boolean;
          free_campaign_start_date?: string;
          free_campaign_end_date?: string;
          free_campaign_expired_message?: string;
          updated_at?: string;
        };
        Update: {
          id?: boolean;
          maintenance_enabled?: boolean;
          maintenance_message?: string;
          coming_soon_enabled?: boolean;
          coming_soon_title?: string;
          coming_soon_message?: string;
          coming_soon_launch_date?: string | null;
          free_campaign_enabled?: boolean;
          free_campaign_start_date?: string;
          free_campaign_end_date?: string;
          free_campaign_expired_message?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      free_campaign_access_logs: {
        Row: {
          user_id: string;
          first_accessed_at: string;
          last_accessed_at: string;
          access_count: number;
        };
        Insert: {
          user_id: string;
          first_accessed_at?: string;
          last_accessed_at?: string;
          access_count?: number;
        };
        Update: {
          user_id?: string;
          first_accessed_at?: string;
          last_accessed_at?: string;
          access_count?: number;
        };
        Relationships: [];
      };
      study_tasks: {
        Row: {
          created_at: string;
          done: boolean;
          due_date: string | null;
          id: string;
          notes: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          done?: boolean;
          due_date?: string | null;
          id?: string;
          notes?: string | null;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          done?: boolean;
          due_date?: string | null;
          id?: string;
          notes?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      student_stories: {
        Row: {
          city: string | null;
          consent_to_publish: boolean;
          created_at: string;
          id: string;
          is_published: boolean;
          is_verified: boolean;
          journey: string;
          student_name: string;
          story: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          city?: string | null;
          consent_to_publish?: boolean;
          created_at?: string;
          id?: string;
          is_published?: boolean;
          is_verified?: boolean;
          journey: string;
          student_name: string;
          story: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          city?: string | null;
          consent_to_publish?: boolean;
          created_at?: string;
          id?: string;
          is_published?: boolean;
          is_verified?: boolean;
          journey?: string;
          student_name?: string;
          story?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      deadline_reminders: {
        Row: {
          attempts: number;
          created_at: string;
          dedupe_key: string;
          due_date: string;
          id: string;
          item_id: string;
          item_kind: string;
          item_title: string;
          last_error: string | null;
          next_retry_at: string | null;
          offset_days: number;
          official_url: string;
          phone_e164: string;
          remind_at: string;
          sent_at: string | null;
          status: string;
          subscription_id: string | null;
          user_id: string | null;
        };
        Insert: {
          attempts?: number;
          created_at?: string;
          dedupe_key: string;
          due_date: string;
          id?: string;
          item_id: string;
          item_kind: string;
          item_title: string;
          last_error?: string | null;
          next_retry_at?: string | null;
          offset_days: number;
          official_url: string;
          phone_e164: string;
          remind_at: string;
          sent_at?: string | null;
          status?: string;
          subscription_id?: string | null;
          user_id?: string | null;
        };
        Update: {
          attempts?: number;
          created_at?: string;
          dedupe_key?: string;
          due_date?: string;
          id?: string;
          item_id?: string;
          item_kind?: string;
          item_title?: string;
          last_error?: string | null;
          next_retry_at?: string | null;
          offset_days?: number;
          official_url?: string;
          phone_e164?: string;
          remind_at?: string;
          sent_at?: string | null;
          status?: string;
          subscription_id?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      whatsapp_alert_subscriptions: {
        Row: {
          consent_at: string | null;
          consent_given: boolean;
          created_at: string;
          default_offsets: number[];
          id: string;
          is_pwd: boolean;
          is_verified: boolean;
          phone_e164: string;
          preferred_state: string | null;
          reservation_category: string;
          subscribed: boolean;
          unsubscribed_at: string | null;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          consent_at?: string | null;
          consent_given?: boolean;
          created_at?: string;
          default_offsets?: number[];
          id?: string;
          is_pwd?: boolean;
          is_verified?: boolean;
          phone_e164: string;
          preferred_state?: string | null;
          reservation_category?: string;
          subscribed?: boolean;
          unsubscribed_at?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          consent_at?: string | null;
          consent_given?: boolean;
          created_at?: string;
          default_offsets?: number[];
          id?: string;
          is_pwd?: boolean;
          is_verified?: boolean;
          phone_e164?: string;
          preferred_state?: string | null;
          reservation_category?: string;
          subscribed?: boolean;
          unsubscribed_at?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      whatsapp_otp_challenges: {
        Row: {
          attempts: number;
          created_at: string;
          expires_at: string;
          otp_hash: string;
          phone_e164: string;
        };
        Insert: {
          attempts?: number;
          created_at?: string;
          expires_at: string;
          otp_hash: string;
          phone_e164: string;
        };
        Update: {
          attempts?: number;
          created_at?: string;
          expires_at?: string;
          otp_hash?: string;
          phone_e164?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      admin_list_users: {
        Args: {
          _limit?: number;
          _offset?: number;
          _query?: string;
        };
        Returns: {
          admin_count: number;
          created_at: string;
          email: string | null;
          is_admin: boolean;
          is_verified: boolean;
          last_sign_in_at: string | null;
          total_count: number;
          user_id: string;
        }[];
      };
      admin_set_user_admin: {
        Args: {
          _make_admin: boolean;
          _target_user_id: string;
        };
        Returns: boolean;
      };
      admin_get_campaign_stats: {
        Args: Record<PropertyKey, never>;
        Returns: {
          total_registered_users: number;
          new_users_during_campaign: number;
          active_users_during_campaign: number;
          tracked_campaign_users: number;
        }[];
      };
    };
    Enums: {
      app_role: "admin" | "student";
      item_kind: "career" | "college" | "exam";
      user_role: "student" | "parent" | "teacher";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "student"],
      item_kind: ["career", "college", "exam"],
      user_role: ["student", "parent", "teacher"],
    },
  },
} as const;
