-- =====================================================
-- XENDIT PAYMENT SYSTEM - DATABASE SCHEMA
-- =====================================================

-- 1. Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id VARCHAR(255) UNIQUE NOT NULL,
  invoice_id VARCHAR(255),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  paid_amount DECIMAL(15, 2),
  platform_fee DECIMAL(15, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'pending', -- pending, success, expired, failed
  payment_method VARCHAR(100),
  payment_channel VARCHAR(100),
  invoice_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for payments
CREATE INDEX IF NOT EXISTS idx_payments_external_id ON payments(external_id);
CREATE INDEX IF NOT EXISTS idx_payments_project_id ON payments(project_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- 2. Disbursements Table
CREATE TABLE IF NOT EXISTS disbursements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id VARCHAR(255) UNIQUE NOT NULL,
  disbursement_id VARCHAR(255),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  contractor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for disbursements
CREATE INDEX IF NOT EXISTS idx_disbursements_external_id ON disbursements(external_id);
CREATE INDEX IF NOT EXISTS idx_disbursements_project_id ON disbursements(project_id);
CREATE INDEX IF NOT EXISTS idx_disbursements_contractor_id ON disbursements(contractor_id);
CREATE INDEX IF NOT EXISTS idx_disbursements_status ON disbursements(status);

-- 3. Add payment_status column to projects table
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) DEFAULT 'unpaid'; -- unpaid, paid, partial

-- 4. Add bank information columns to profiles table (for contractors)
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS bank_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS bank_account_number VARCHAR(50),
ADD COLUMN IF NOT EXISTS bank_account_holder VARCHAR(255);

-- 5. Create function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. Create triggers for auto-updating updated_at
DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;
CREATE TRIGGER update_payments_updated_at
BEFORE UPDATE ON payments
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_disbursements_updated_at ON disbursements;
CREATE TRIGGER update_disbursements_updated_at
BEFORE UPDATE ON disbursements
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 7. Create view for payment summary
CREATE OR REPLACE VIEW payment_summary AS
SELECT 
  p.id,
  p.external_id,
  p.amount,
  p.platform_fee,
  p.status,
  p.created_at,
  proj.title AS project_title,
  prof.full_name AS payer_name,
  prof.email AS payer_email
FROM payments p
LEFT JOIN projects proj ON p.project_id = proj.id
LEFT JOIN profiles prof ON p.user_id = prof.id
ORDER BY p.created_at DESC;

-- 8. Create view for disbursement summary
CREATE OR REPLACE VIEW disbursement_summary AS
SELECT 
  d.id,
  d.external_id,
  d.amount,
  d.status,
  d.created_at,
  proj.title AS project_title,
  prof.full_name AS contractor_name,
  prof.bank_name,
  prof.bank_account_number
FROM disbursements d
LEFT JOIN projects proj ON d.project_id = proj.id
LEFT JOIN profiles prof ON d.contractor_id = prof.id
ORDER BY d.created_at DESC;

-- =====================================================
-- RUN THIS IN SUPABASE SQL EDITOR
-- =====================================================

-- Grant permissions (if needed)
-- GRANT ALL ON payments TO authenticated;
-- GRANT ALL ON disbursements TO authenticated;
