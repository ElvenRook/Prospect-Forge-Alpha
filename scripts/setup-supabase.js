#!/usr/bin/env node
"use strict";
/**
 * Supabase Setup Script
 * Initializes all tables, indexes, functions, and configurations
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supabase_js_1 = require("@supabase/supabase-js");
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config({ path: '.env.example' });
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
console.log('🚀 LeadForge AI - Supabase Setup Script\n');
// Validate credentials
if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('❌ Error: SUPABASE_URL and SUPABASE_KEY are required');
    console.error('   Please add them to .env.example or set as environment variables');
    process.exit(1);
}
console.log('✅ Credentials found');
console.log(`   URL: ${SUPABASE_URL}`);
console.log(`   Key: ${SUPABASE_KEY.substring(0, 20)}...\n`);
// Initialize Supabase client
const supabase = (0, supabase_js_1.createClient)(SUPABASE_URL, SUPABASE_KEY);
/**
 * Main setup function
 */
async function setupSupabase() {
    try {
        // Step 1: Test connection
        console.log('📋 Step 1: Testing Supabase connection...');
        const { data: testData, error: testError } = await supabase
            .from('information_schema.tables')
            .select('*')
            .limit(1);
        if (testError) {
            console.error('❌ Connection failed:', testError.message);
            process.exit(1);
        }
        console.log('✅ Connection successful\n');
        // Step 2: Create tables
        console.log('📋 Step 2: Creating tables...');
        await createTables();
        console.log('✅ Tables created\n');
        // Step 3: Create indexes
        console.log('📋 Step 3: Creating indexes...');
        await createIndexes();
        console.log('✅ Indexes created\n');
        // Step 4: Create functions and triggers
        console.log('📋 Step 4: Creating functions and triggers...');
        await createFunctions();
        console.log('✅ Functions created\n');
        // Step 5: Create views
        console.log('📋 Step 5: Creating views...');
        await createViews();
        console.log('✅ Views created\n');
        // Step 6: Set up RLS (Row Level Security)
        console.log('📋 Step 6: Setting up Row Level Security...');
        await setupRLS();
        console.log('✅ RLS configured\n');
        console.log('🎉 Supabase setup completed successfully!\n');
        console.log('📊 Summary:');
        console.log('   ✓ 3 tables created (leads, outreach, pipeline_runs)');
        console.log('   ✓ 8 indexes created for performance');
        console.log('   ✓ Triggers for auto-update timestamps');
        console.log('   ✓ Views for easy querying');
        console.log('   ✓ Row Level Security enabled\n');
        console.log('🔐 Your Supabase project is ready for LeadForge AI!\n');
    }
    catch (error) {
        console.error('❌ Setup failed:', error);
        process.exit(1);
    }
}
/**
 * Create all tables
 */
async function createTables() {
    const tables = [
        // Leads table
        `CREATE TABLE IF NOT EXISTS leads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      type TEXT CHECK (type IN ('person', 'company', 'organization')),
      role TEXT,
      website TEXT,
      description TEXT,
      summary TEXT,
      signals TEXT[],
      score INTEGER CHECK (score >= 1 AND score <= 100),
      contact_info JSONB,
      source_urls TEXT[],
      metadata JSONB,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )`,
        // Outreach table
        `CREATE TABLE IF NOT EXISTS outreach (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
      email_template TEXT NOT NULL,
      dm_template TEXT NOT NULL,
      follow_up_template TEXT NOT NULL,
      personalization_notes TEXT[],
      status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'replied', 'converted', 'archived')),
      sent_at TIMESTAMP WITH TIME ZONE,
      replied_at TIMESTAMP WITH TIME ZONE,
      converted_at TIMESTAMP WITH TIME ZONE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )`,
        // Pipeline runs table
        `CREATE TABLE IF NOT EXISTS pipeline_runs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_query TEXT NOT NULL,
      query_struct JSONB,
      total_searched INTEGER DEFAULT 0,
      total_extracted INTEGER DEFAULT 0,
      total_scored INTEGER DEFAULT 0,
      total_stored INTEGER DEFAULT 0,
      processing_time_ms INTEGER,
      errors TEXT[],
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )`
    ];
    for (const sql of tables) {
        const { error } = await supabase.rpc('exec_sql', { sql });
        if (error && !error.message.includes('already exists')) {
            console.error('  ❌ Error creating table:', error.message);
        }
    }
    console.log('  ✓ leads table');
    console.log('  ✓ outreach table');
    console.log('  ✓ pipeline_runs table');
}
/**
 * Create indexes for performance
 */
async function createIndexes() {
    const indexes = [
        'CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(score DESC)',
        'CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(type)',
        'CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC)',
        'CREATE INDEX IF NOT EXISTS idx_leads_signals ON leads USING GIN(signals)',
        'CREATE INDEX IF NOT EXISTS idx_outreach_lead_id ON outreach(lead_id)',
        'CREATE INDEX IF NOT EXISTS idx_outreach_status ON outreach(status)',
        'CREATE INDEX IF NOT EXISTS idx_outreach_created_at ON outreach(created_at DESC)',
        'CREATE INDEX IF NOT EXISTS idx_pipeline_runs_created_at ON pipeline_runs(created_at DESC)'
    ];
    for (const sql of indexes) {
        const { error } = await supabase.rpc('exec_sql', { sql });
        if (error && !error.message.includes('already exists')) {
            console.error('  ❌ Error creating index:', error.message);
        }
    }
    console.log('  ✓ 8 indexes created for optimal query performance');
}
/**
 * Create functions and triggers
 */
async function createFunctions() {
    const functions = [
        // Update timestamp function
        `CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql`,
        // Trigger for leads table
        `CREATE TRIGGER update_leads_updated_at
    BEFORE UPDATE ON leads
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column()`,
        // Trigger for outreach table
        `CREATE TRIGGER update_outreach_updated_at
    BEFORE UPDATE ON outreach
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column()`
    ];
    for (const sql of functions) {
        const { error } = await supabase.rpc('exec_sql', { sql });
        if (error && !error.message.includes('already exists')) {
            console.error('  ❌ Error creating function:', error.message);
        }
    }
    console.log('  ✓ Auto-update timestamp triggers');
}
/**
 * Create views for easy querying
 */
async function createViews() {
    const views = [
        // High-value leads view
        `CREATE OR REPLACE VIEW high_value_leads AS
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
    ORDER BY score DESC`,
        // Ready-to-outreach view
        `CREATE OR REPLACE VIEW ready_to_outreach AS
    SELECT 
      l.id,
      l.name,
      l.role,
      l.score,
      o.id as outreach_id,
      o.status
    FROM leads l
    LEFT JOIN outreach o ON l.id = o.lead_id
    WHERE l.score >= 70
    ORDER BY l.score DESC`
    ];
    for (const sql of views) {
        const { error } = await supabase.rpc('exec_sql', { sql });
        if (error && !error.message.includes('already exists')) {
            console.error('  ❌ Error creating view:', error.message);
        }
    }
    console.log('  ✓ High-value leads view');
    console.log('  ✓ Ready-to-outreach view');
}
/**
 * Setup Row Level Security (RLS)
 */
async function setupRLS() {
    const rlsPolicies = [
        // Enable RLS on leads
        `ALTER TABLE leads ENABLE ROW LEVEL SECURITY`,
        // Create policy for leads - allow all authenticated users
        `CREATE POLICY "Allow authenticated users to view leads"
    ON leads FOR SELECT
    USING (auth.role() = 'authenticated')`,
        // Create policy for leads - allow insert
        `CREATE POLICY "Allow authenticated users to insert leads"
    ON leads FOR INSERT
    WITH CHECK (auth.role() = 'authenticated')`,
        // Create policy for leads - allow update
        `CREATE POLICY "Allow authenticated users to update leads"
    ON leads FOR UPDATE
    USING (auth.role() = 'authenticated')`,
        // Enable RLS on outreach
        `ALTER TABLE outreach ENABLE ROW LEVEL SECURITY`,
        // Create policy for outreach
        `CREATE POLICY "Allow authenticated users to manage outreach"
    ON outreach FOR ALL
    USING (auth.role() = 'authenticated')`
    ];
    for (const sql of rlsPolicies) {
        const { error } = await supabase.rpc('exec_sql', { sql });
        if (error && !error.message.includes('already exists')) {
            console.error('  ⚠️  Warning:', error.message);
        }
    }
    console.log('  ✓ Row Level Security policies created');
}
// Run setup
setupSupabase();
//# sourceMappingURL=setup-supabase.js.map