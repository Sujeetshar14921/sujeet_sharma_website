-- Add missing columns to projects table for admin management
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Update existing projects table to use is_featured instead of featured
ALTER TABLE projects 
RENAME COLUMN featured TO is_featured_old;

UPDATE projects 
SET is_featured = COALESCE(is_featured_old, FALSE);

ALTER TABLE projects 
DROP COLUMN IF EXISTS is_featured_old;

-- Enable RLS on projects if not already enabled
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for public read
DROP POLICY IF EXISTS "Public can view projects" ON projects;
CREATE POLICY "Public can view projects" ON projects FOR SELECT USING (true);

-- Create RLS policies for authenticated users (portfolio owner only)
DROP POLICY IF EXISTS "Users can insert their own projects" ON projects;
CREATE POLICY "Users can insert their own projects" ON projects 
FOR INSERT WITH CHECK (profile_id IN (SELECT id FROM profile WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can update their own projects" ON projects;
CREATE POLICY "Users can update their own projects" ON projects 
FOR UPDATE USING (profile_id IN (SELECT id FROM profile WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can delete their own projects" ON projects;
CREATE POLICY "Users can delete their own projects" ON projects 
FOR DELETE USING (profile_id IN (SELECT id FROM profile WHERE user_id = auth.uid()));
