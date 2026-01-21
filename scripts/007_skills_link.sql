-- Add link_url column to skills table for storing technology documentation/website links
ALTER TABLE skills 
ADD COLUMN IF NOT EXISTS link_url TEXT;
