-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  location TEXT,
  current_title TEXT,
  experience_level TEXT,
  years_experience INTEGER,
  skills TEXT[],
  industries TEXT[],
  work_experience JSONB,
  education JSONB,
  job_titles_seeking TEXT[],
  remote_preference TEXT,
  preferred_locations TEXT[],
  salary_expectation TEXT,
  cover_letter_tone TEXT,
  linkedin_url TEXT,
  portfolio_url TEXT,
  work_authorization TEXT,
  resume_pdf_url TEXT,
  is_complete BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER handle_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 2. Create agent_runs table
CREATE TABLE public.agent_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  job_title_searched TEXT,
  location_searched TEXT,
  jobs_found INTEGER,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- 3. Create jobs table
CREATE TABLE public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id UUID REFERENCES public.agent_runs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source TEXT NOT NULL,
  source_url TEXT,
  external_apply_url TEXT,
  title TEXT,
  company TEXT,
  location TEXT,
  salary TEXT,
  job_type TEXT,
  about_role TEXT,
  responsibilities TEXT[],
  requirements TEXT[],
  nice_to_have TEXT[],
  benefits TEXT[],
  about_company TEXT,
  match_score INTEGER,
  match_reason TEXT,
  matched_skills TEXT[],
  missing_skills TEXT[],
  company_research JSONB,
  found_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Create agent_logs table
CREATE TABLE public.agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id UUID NOT NULL REFERENCES public.agent_runs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  level TEXT NOT NULL,
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_logs ENABLE ROW LEVEL SECURITY;

-- Create Policies
-- profiles
CREATE POLICY "Users can view own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id) 
WITH CHECK (auth.uid() = id);

-- agent_runs
CREATE POLICY "Users can view own agent_runs" 
ON public.agent_runs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own agent_runs" 
ON public.agent_runs FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own agent_runs" 
ON public.agent_runs FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own agent_runs" 
ON public.agent_runs FOR DELETE 
USING (auth.uid() = user_id);

-- jobs
CREATE POLICY "Users can view own jobs" 
ON public.jobs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own jobs" 
ON public.jobs FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own jobs" 
ON public.jobs FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own jobs" 
ON public.jobs FOR DELETE 
USING (auth.uid() = user_id);

-- agent_logs
CREATE POLICY "Users can view own agent_logs" 
ON public.agent_logs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own agent_logs" 
ON public.agent_logs FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own agent_logs" 
ON public.agent_logs FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own agent_logs" 
ON public.agent_logs FOR DELETE 
USING (auth.uid() = user_id);



