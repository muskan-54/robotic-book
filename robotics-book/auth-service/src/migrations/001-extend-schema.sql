-- Migration: Extend schema for better-auth compatibility
-- This migration adds additional columns and tables to support
-- better-auth features like OAuth, email verification, and 2FA

-- Extend users table with better-auth fields
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS image VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN DEFAULT FALSE;

-- Create verifications table for email verification
CREATE TABLE IF NOT EXISTS verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier VARCHAR(255) NOT NULL,
  value TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(identifier, value)
);

CREATE INDEX IF NOT EXISTS idx_verifications_identifier ON verifications(identifier);
CREATE INDEX IF NOT EXISTS idx_verifications_expires_at ON verifications(expires_at);

-- Create accounts table for OAuth providers
CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL,
  provider_account_id VARCHAR(255) NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(provider, provider_account_id)
);

CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_accounts_provider ON accounts(provider);

-- Extend sessions table with better-auth fields
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS ip_address VARCHAR(45);
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS user_agent TEXT;

-- Create two-factor authentication table
CREATE TABLE IF NOT EXISTS two_factor_confirmations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  credential_id VARCHAR(255) NOT NULL,
  credential_public_key TEXT NOT NULL,
  counter INTEGER,
  transports TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, credential_id)
);

CREATE INDEX IF NOT EXISTS idx_two_factor_confirmations_user_id ON two_factor_confirmations(user_id);

-- Create backup codes table for 2FA recovery
CREATE TABLE IF NOT EXISTS backup_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code VARCHAR(8) NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, code)
);

CREATE INDEX IF NOT EXISTS idx_backup_codes_user_id ON backup_codes(user_id);

-- Create email change verification table
CREATE TABLE IF NOT EXISTS email_change_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  new_email VARCHAR(255) NOT NULL,
  verification_token VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_email_change_verifications_user_id ON email_change_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_email_change_verifications_token ON email_change_verifications(verification_token);

-- Create user activity log table for audit trails
CREATE TABLE IF NOT EXISTS user_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  details JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_activity_logs_user_id ON user_activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_logs_action ON user_activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_user_activity_logs_created_at ON user_activity_logs(created_at);

-- Drop old password_hash column if it exists and add it with a different approach
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

-- Create a view for active sessions
CREATE OR REPLACE VIEW active_sessions AS
SELECT
  s.id,
  s.user_id,
  s.token,
  s.expires_at,
  s.ip_address,
  s.user_agent,
  s.created_at,
  u.email,
  u.name
FROM sessions s
JOIN users u ON s.user_id = u.id
WHERE s.expires_at > NOW();

-- Grant necessary permissions (if using role-based access)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON verifications TO robotics_app_user;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON accounts TO robotics_app_user;
-- GRANT SELECT, INSERT, UPDATE ON sessions TO robotics_app_user;

-- Create refresh materialized view if needed for performance
-- CREATE MATERIALIZED VIEW IF NOT EXISTS user_session_summary AS
-- SELECT
--   u.id,
--   u.email,
--   u.name,
--   COUNT(s.id) as active_session_count,
--   MAX(s.created_at) as last_session,
--   u.last_login
-- FROM users u
-- LEFT JOIN sessions s ON u.id = s.user_id AND s.expires_at > NOW()
-- GROUP BY u.id, u.email, u.name, u.last_login;

-- Cleanup: Remove expired sessions periodically (you can set this as a cron job)
-- DELETE FROM sessions WHERE expires_at < NOW() - INTERVAL '7 days';
-- DELETE FROM verifications WHERE expires_at < NOW();
-- DELETE FROM email_change_verifications WHERE expires_at < NOW();
