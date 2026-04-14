-- =========================================
-- LEADFORGE AI - DATABASE SCHEMA
-- =========================================
-- PostgreSQL/Supabase schema for CRM storage
-- Run this in your Supabase SQL Editor or PostgreSQL instance

-- =========================================
-- EXTENSIONS
-- =========================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================
-- LEADS TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Basic Info
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('person', 'company', 'organization')),
  role TEXT,
  website TEXT,
  
  -- Descriptions
  description TEXT,
  summary TEXT,
  
  -- Signals & Scoring
  signals TEXT[],  -- Array of pain points, opportunities, buying signals
  score INTEGER CHECK (score >= 1 AND score <= 100),
  
  -- Contact Information
  contact_info JSONB,  -- { email, phone, linkedin, twitter, github }
  
  -- Source Tracking
  source_urls TEXT[],
  
  -- Metadata
  metadata JSONB,  -- { discovered_at, last_verified, confidence }
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments
COMMENT ON TABLE leads IS 'Stores prospect leads discovered by the research agent';
COMMENT ON COLUMN leads.type IS 'Type of lead: person, company, or organization';
COMMENT ON COLUMN leads.signals IS 'Array of detected signals: pain points, opportunities, buying signals';
COMMENT ON COLUMN leads.score IS 'Opportunity score from 1-100';
COMMENT ON COLUMN leads.contact_info IS 'JSON object with contact details: email, phone, social links';

-- =========================================
-- OUTREACH TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS outreach (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Relationships
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  
  -- Message Templates
  email_template TEXT NOT NULL,
  dm_template TEXT NOT NULL,
  follow_up_template TEXT NOT NULL,
  
  -- Personalization
  personalization_notes TEXT[],
  
  -- Status Tracking
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'replied', 'converted', 'archived')),
  
  -- Timestamps
  sent_at TIMESTAMP WITH TIME ZONE,
  replied_at TIMESTAMP WITH TIME ZONE,
  converted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments
COMMENT ON TABLE outreach IS 'Stores outreach messages generated for each lead';
COMMENT ON COLUMN outreach.lead_id IS 'Foreign key to leads table';
COMMENT ON COLUMN outreach.status IS 'Current status: draft, sent, replied, converted, archived';
COMMENT ON COLUMN outreach.personalization_notes IS 'Array of personalization hooks used in messages';

-- =========================================
-- PIPELINE RUNS TABLE (Optional - for tracking)
-- =========================================

CREATE TABLE IF NOT EXISTS pipeline_runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Query Info
  user_query TEXT NOT NULL,
  query_struct JSONB,  -- Parsed query structure
  
  -- Results
  total_searched INTEGER DEFAULT 0,
  total_extracted INTEGER DEFAULT 0,
  total_scored INTEGER DEFAULT 0,
  total_stored INTEGER DEFAULT 0,
  
  -- Performance
  processing_time_ms INTEGER,
  
  -- Errors
  errors TEXT[],
  
  -- Timestamp
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments
COMMENT ON TABLE pipeline_runs IS 'Tracks each pipeline execution for analytics and debugging';

-- =========================================
-- INDEXES
-- =========================================

-- Leads indexes
CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(score DESC);
CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(type);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_signals ON leads USING GIN(signals);

-- Outreach indexes
CREATE INDEX IF NOT EXISTS idx_outreach_lead_id ON outreach(lead_id);
CREATE INDEX IF NOT EXISTS idx_outreach_status ON outreach(status);
CREATE INDEX IF NOT EXISTS idx_outreach_created_at ON outreach(created_at DESC);

-- Pipeline runs indexes
CREATE INDEX IF NOT EXISTS idx_pipeline_runs_created_at ON pipeline_runs(created_at DESC);

-- =========================================
-- FUNCTIONS & TRIGGERS
-- =========================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to leads table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_trigger
        WHERE tgname = 'update_leads_updated_at'
        AND tgrelid = 'leads'::regclass
    ) THEN
        CREATE TRIGGER update_leads_updated_at
          BEFORE UPDATE ON leads
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Apply to outreach table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_trigger
        WHERE tgname = 'update_outreach_updated_at'
        AND tgrelid = 'outreach'::regclass
    ) THEN
        CREATE TRIGGER update_outreach_updated_at
          BEFORE UPDATE ON outreach
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- =========================================
-- VIEWS
-- =========================================

-- High-value leads view
CREATE OR REPLACE VIEW high_value_leads AS
SELECT 
  id,
  name,
  type,
  role,
  score,
  signals,
  summary,
  created_at
FROM leads
WHERE score >= 75
ORDER BY score DESC;

-- Comment
COMMENT ON VIEW high_value_leads IS 'Quick access to top-scoring leads (score >= 75)';

-- =========================================
-- SAMPLE DATA (Optional - for testing)
-- =========================================

-- Uncomment to insert sample lead
-- INSERT INTO leads (name, type, role, description, signals, score, summary)
-- VALUES (
--   'Jane Smith',
--   'person',
--   'CTO at FinTech Startup',
--   'Building the future of payments with 10+ years experience',
--   ARRAY['Decision maker', 'Well-funded', 'Growth phase'],
--   87,
--   'CTO with 10+ years in fintech. Signals: Decision maker, Well-funded'
-- );

-- =========================================
-- USAGE QUERIES
-- =========================================

-- Get top 25 leads
-- SELECT * FROM leads ORDER BY score DESC LIMIT 25;

-- Get leads by type
-- SELECT * FROM leads WHERE type = 'person' AND score >= 70;

-- Get draft outreach messages
-- SELECT o.*, l.name as lead_name 
-- FROM outreach o 
-- JOIN leads l ON o.lead_id = l.id 
-- WHERE o.status = 'draft';

-- Update outreach status
-- UPDATE outreach SET status = 'sent', sent_at = NOW() WHERE id = 'your-uuid-here';

-- Get pipeline run statistics
-- SELECT 
--   COUNT(*) as total_runs,
--   AVG(processing_time_ms) as avg_time_ms,
--   AVG(total_extracted) as avg_leads
-- FROM pipeline_runs;

-- =========================================
-- CLEANUP (Optional - for development)
-- =========================================

-- To drop all tables (USE WITH CAUTION):
-- DROP VIEW IF EXISTS high_value_leads CASCADE;
-- DROP TABLE IF EXISTS pipeline_runs CASCADE;
-- DROP TABLE IF EXISTS outreach CASCADE;
-- DROP TABLE IF EXISTS leads CASCADE;
