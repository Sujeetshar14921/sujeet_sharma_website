-- Add logo_url column to skills table for displaying technology logos
ALTER TABLE skills 
ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_skills_profile_id ON skills(profile_id);
