-- Migration Script: Add verification columns to users table
-- Run this in PostgreSQL to fix the missing columns error

-- Add verification columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_email_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_phone_verified BOOLEAN DEFAULT FALSE;

-- Also fix the conversation last_message_content column if needed
ALTER TABLE conversations ALTER COLUMN last_message_content TYPE TEXT;

-- Verify the changes
SELECT column_name, data_type, character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'users' 
  AND column_name IN ('is_email_verified', 'is_phone_verified');

SELECT column_name, data_type, character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'conversations' 
  AND column_name = 'last_message_content';
