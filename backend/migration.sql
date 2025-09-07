-- Migration script to add missing columns to existing database
-- Run this if you already have a database without the balance and status columns

USE gripinvest;

-- Add balance column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS balance DECIMAL(12,2) DEFAULT 100000.00;

-- Add status column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS status ENUM('active','suspended') DEFAULT 'active';

-- Update existing users to have default balance and status
UPDATE users SET balance = 100000.00 WHERE balance IS NULL;
UPDATE users SET status = 'active' WHERE status IS NULL;
