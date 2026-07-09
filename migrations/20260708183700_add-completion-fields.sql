-- Add completion tracking fields to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS completion_percentage integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS missing_fields text[] DEFAULT '{}';
