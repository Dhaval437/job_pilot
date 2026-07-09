export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          email: string | null
          phone: string | null
          location: string | null
          current_title: string | null
          experience_level: string | null
          years_experience: number | null
          skills: string[] | null
          industries: string[] | null
          work_experience: Json | null
          education: Json | null
          job_titles_seeking: string[] | null
          remote_preference: string | null
          preferred_locations: string[] | null
          salary_expectation: string | null
          cover_letter_tone: string | null
          linkedin_url: string | null
          portfolio_url: string | null
          work_authorization: string | null
          resume_pdf_url: string | null
          is_complete: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: string
          full_name?: string | null
          email?: string | null
          phone?: string | null
          location?: string | null
          current_title?: string | null
          experience_level?: string | null
          years_experience?: number | null
          skills?: string[] | null
          industries?: string[] | null
          work_experience?: Json | null
          education?: Json | null
          job_titles_seeking?: string[] | null
          remote_preference?: string | null
          preferred_locations?: string[] | null
          salary_expectation?: string | null
          cover_letter_tone?: string | null
          linkedin_url?: string | null
          portfolio_url?: string | null
          work_authorization?: string | null
          resume_pdf_url?: string | null
          is_complete?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          full_name?: string | null
          email?: string | null
          phone?: string | null
          location?: string | null
          current_title?: string | null
          experience_level?: string | null
          years_experience?: number | null
          skills?: string[] | null
          industries?: string[] | null
          work_experience?: Json | null
          education?: Json | null
          job_titles_seeking?: string[] | null
          remote_preference?: string | null
          preferred_locations?: string[] | null
          salary_expectation?: string | null
          cover_letter_tone?: string | null
          linkedin_url?: string | null
          portfolio_url?: string | null
          work_authorization?: string | null
          resume_pdf_url?: string | null
          is_complete?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      agent_runs: {
        Row: {
          id: string
          user_id: string
          status: string
          job_title_searched: string | null
          location_searched: string | null
          jobs_found: number | null
          started_at: string | null
          completed_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          status: string
          job_title_searched?: string | null
          location_searched?: string | null
          jobs_found?: number | null
          started_at?: string | null
          completed_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          status?: string
          job_title_searched?: string | null
          location_searched?: string | null
          jobs_found?: number | null
          started_at?: string | null
          completed_at?: string | null
        }
      }
      jobs: {
        Row: {
          id: string
          run_id: string | null
          user_id: string
          source: string
          source_url: string | null
          external_apply_url: string | null
          title: string | null
          company: string | null
          location: string | null
          salary: string | null
          job_type: string | null
          about_role: string | null
          responsibilities: string[] | null
          requirements: string[] | null
          nice_to_have: string[] | null
          benefits: string[] | null
          about_company: string | null
          match_score: number | null
          match_reason: string | null
          matched_skills: string[] | null
          missing_skills: string[] | null
          company_research: Json | null
          found_at: string | null
        }
        Insert: {
          id?: string
          run_id?: string | null
          user_id: string
          source: string
          source_url?: string | null
          external_apply_url?: string | null
          title?: string | null
          company?: string | null
          location?: string | null
          salary?: string | null
          job_type?: string | null
          about_role?: string | null
          responsibilities?: string[] | null
          requirements?: string[] | null
          nice_to_have?: string[] | null
          benefits?: string[] | null
          about_company?: string | null
          match_score?: number | null
          match_reason?: string | null
          matched_skills?: string[] | null
          missing_skills?: string[] | null
          company_research?: Json | null
          found_at?: string | null
        }
        Update: {
          id?: string
          run_id?: string | null
          user_id?: string
          source?: string
          source_url?: string | null
          external_apply_url?: string | null
          title?: string | null
          company?: string | null
          location?: string | null
          salary?: string | null
          job_type?: string | null
          about_role?: string | null
          responsibilities?: string[] | null
          requirements?: string[] | null
          nice_to_have?: string[] | null
          benefits?: string[] | null
          about_company?: string | null
          match_score?: number | null
          match_reason?: string | null
          matched_skills?: string[] | null
          missing_skills?: string[] | null
          company_research?: Json | null
          found_at?: string | null
        }
      }
      agent_logs: {
        Row: {
          id: string
          run_id: string
          user_id: string
          message: string
          level: string
          job_id: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          run_id: string
          user_id: string
          message: string
          level: string
          job_id?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          run_id?: string
          user_id?: string
          message?: string
          level?: string
          job_id?: string | null
          created_at?: string | null
        }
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
  }
}
