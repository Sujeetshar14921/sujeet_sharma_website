-- Add certificate columns to experience table
ALTER TABLE experience 
ADD COLUMN certificate_url TEXT;

-- Add certificate and marksheet columns to education table
ALTER TABLE education 
ADD COLUMN marksheet_url TEXT,
ADD COLUMN certificate_url TEXT;
