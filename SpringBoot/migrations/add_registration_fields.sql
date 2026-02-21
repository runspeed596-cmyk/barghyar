-- Add new registration fields to users table
ALTER TABLE users ADD COLUMN fathers_name VARCHAR(255);
ALTER TABLE users ADD COLUMN company_phone VARCHAR(255);
ALTER TABLE users ADD COLUMN company_registration_number VARCHAR(255);
ALTER TABLE users ADD COLUMN owner_national_id VARCHAR(255);
