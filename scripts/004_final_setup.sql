-- Final Database Optimization & Setup
-- Run this to ensure all columns exist and unnecessary ones are handled

-- 1. Add missing columns to education table
ALTER TABLE education 
ADD COLUMN IF NOT EXISTS marksheet_url TEXT,
ADD COLUMN IF NOT EXISTS certificate_url TEXT;

-- 2. Add missing columns to experience table
ALTER TABLE experience 
ADD COLUMN IF NOT EXISTS certificate_url TEXT,
ADD COLUMN IF NOT EXISTS technologies TEXT[] DEFAULT ARRAY[]::TEXT[];

-- 3. Verify the schema is correct
-- SELECT table_name, column_name, data_type 
-- FROM information_schema.columns 
-- WHERE table_name IN ('profile', 'education', 'experience', 'skills', 'projects') 
-- ORDER BY table_name, ordinal_position;
