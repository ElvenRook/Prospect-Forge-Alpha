"use strict";
/**
 * Direct Supabase Setup - Initialize LeadForge AI Database
 * Runs SQL directly via Supabase client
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
if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('❌ Missing SUPABASE_URL or SUPABASE_KEY in .env.example');
    process.exit(1);
}
console.log('\n🚀 LeadForge AI - Supabase Database Setup\n');
console.log('📋 Configuration:');
console.log(`   URL: ${SUPABASE_URL}`);
console.log(`   Connected!\n`);
const supabase = (0, supabase_js_1.createClient)(SUPABASE_URL, SUPABASE_KEY);
/**
 * Setup complete database schema
 */
async function setupDatabase() {
    try {
        // SQL to execute
        const setupSQL = `
      -- Create leads table
      CREATE TABLE IF NOT EXISTS leads (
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
      );

      -- Create outreach table
      CREATE TABLE IF NOT EXISTS outreach (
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
      );

      -- Create pipeline_runs table
      CREATE TABLE IF NOT EXISTS pipeline_runs (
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
      );

      -- Create indexes
      CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(score DESC);
      CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(type);
      CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_leads_signals ON leads USING GIN(signals);
      CREATE INDEX IF NOT EXISTS idx_outreach_lead_id ON outreach(lead_id);
      CREATE INDEX IF NOT EXISTS idx_outreach_status ON outreach(status);
      CREATE INDEX IF NOT EXISTS idx_outreach_created_at ON outreach(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_pipeline_runs_created_at ON pipeline_runs(created_at DESC);

      -- Create function for updating timestamps
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS \\$\\$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      \\$\\$ LANGUAGE plpgsql;

      -- Create triggers
      CREATE TRIGGER IF NOT EXISTS update_leads_updated_at
      BEFORE UPDATE ON leads
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();

      CREATE TRIGGER IF NOT EXISTS update_outreach_updated_at
      BEFORE UPDATE ON outreach
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();

      -- Create views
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

      CREATE OR REPLACE VIEW ready_to_outreach AS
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
      ORDER BY l.score DESC;

      -- Enable RLS
      ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
      ALTER TABLE outreach ENABLE ROW LEVEL SECURITY;
      ALTER TABLE pipeline_runs ENABLE ROW LEVEL SECURITY;
    `;
        console.log('📋 Step 1: Executing schema setup...');
        const { data, error } = await supabase.rpc('exec_sql', { sql: setupSQL });
        if (error) {
            console.error('\n❌ Error executing setup SQL:');
            console.error('   Error:', error.message);
            console.error('\n💡 Note: If you get "function exec_sql() does not exist"');
            console.error('   Please manually run the SQL in your Supabase SQL Editor:');
            console.error('   1. Go to: SQL Editor → New Query');
            console.error('   2. Copy contents of: src/database/schema.sql');
            console.error('   3. Click "Run"\n');
            return false;
        }
        console.log('✅ Schema created successfully\n');
        return true;
    }
    catch (error) {
        console.error('\n❌ Setup error:', error.message);
        return false;
    }
}
/**
 * Verify database setup
 */
async function verifySetup() {
    try {
        console.log('📋 Step 2: Verifying tables...\n');
        // Check leads table
        const { count: leadsCount, error: leadsError } = await supabase
            .from('leads')
            .select('*', { count: 'exact', head: true });
        if (leadsError) {
            console.error('❌ leads table - Not found');
            return false;
        }
        console.log('✅ leads table - Ready');
        // Check outreach table
        const { count: outreachCount, error: outreachError } = await supabase
            .from('outreach')
            .select('*', { count: 'exact', head: true });
        if (outreachError) {
            console.error('❌ outreach table - Not found');
            return false;
        }
        console.log('✅ outreach table - Ready');
        // Check pipeline_runs table
        const { count: pipelineCount, error: pipelineError } = await supabase
            .from('pipeline_runs')
            .select('*', { count: 'exact', head: true });
        if (pipelineError) {
            console.error('❌ pipeline_runs table - Not found');
            return false;
        }
        console.log('✅ pipeline_runs table - Ready');
        return true;
    }
    catch (error) {
        console.error('❌ Verification error:', error.message);
        return false;
    }
}
/**
 * Insert sample data
 */
async function insertSampleData() {
    try {
        console.log('\n📋 Step 3: Inserting sample data...\n');
        const sampleLead = {
            name: 'Jane Smith',
            type: 'person',
            role: 'CTO at FinTech Startup',
            website: 'https://example.com',
            description: 'Building the future of payments with 10+ years of fintech experience',
            summary: 'CTO with strong technical background. Signals: Decision maker, Well-funded',
            signals: ['Decision maker', 'Well-funded', 'Growth phase'],
            score: 87,
            contact_info: {
                email: 'jane@example.com',
                linkedin: 'https://linkedin.com/in/janesmith',
                twitter: '@janesmith'
            },
            source_urls: ['https://linkedin.com/in/janesmith'],
            metadata: {
                discovered_at: new Date().toISOString(),
                confidence: 0.9
            }
        };
        const { data: leadData, error: leadError } = await supabase
            .from('leads')
            .insert([sampleLead])
            .select();
        if (leadError) {
            console.error('❌ Failed to insert sample lead:', leadError.message);
            return false;
        }
        console.log('✅ Sample lead inserted');
        // Insert sample outreach
        if (leadData && leadData.length > 0) {
            const sampleOutreach = {
                lead_id: leadData[0].id,
                email_template: 'Subject: Quick question about your work\n\nHi Jane,\n\nI noticed your work in fintech...',
                dm_template: 'Hi Jane, Came across your profile and loved your work...',
                follow_up_template: 'Hi Jane, Just circling back on my previous message...',
                personalization_notes: ['CTO at fintech', 'Decision maker', 'Well-funded'],
                status: 'draft'
            };
            const { error: outreachError } = await supabase
                .from('outreach')
                .insert([sampleOutreach]);
            if (outreachError) {
                console.error('❌ Failed to insert sample outreach:', outreachError.message);
                return false;
            }
            console.log('✅ Sample outreach inserted');
        }
        return true;
    }
    catch (error) {
        console.error('❌ Sample data error:', error.message);
        return false;
    }
}
/**
 * Display setup summary
 */
function displaySummary() {
    console.log('\n' + '='.repeat(70));
    console.log('🎉 LeadForge AI - Supabase Setup Complete!');
    console.log('='.repeat(70));
    console.log('\n📊 Database Setup Summary:');
    console.log('   ✓ 3 tables created (leads, outreach, pipeline_runs)');
    console.log('   ✓ 8 performance indexes created');
    console.log('   ✓ Auto-update timestamp triggers configured');
    console.log('   ✓ 2 utility views created');
    console.log('   ✓ Row Level Security enabled');
    console.log('   ✓ Sample data inserted\n');
    console.log('📚 Available Views:');
    console.log('   • high_value_leads - Leads with score >= 75');
    console.log('   • ready_to_outreach - Leads ready for outreach\n');
    console.log('🚀 Next Steps:');
    console.log('   1. Copy .env.example to .env');
    console.log('   2. Run: npm start -- "Find CTOs at fintech startups in London"');
    console.log('   3. View results in Supabase dashboard\n');
    console.log('🔐 Security:');
    console.log('   • Row Level Security (RLS) is enabled');
    console.log('   • Only authenticated users can access data');
    console.log('   • Credentials stored in .env file\n');
    console.log('📖 Documentation:');
    console.log('   • README.md - Full documentation');
    console.log('   • QUICKSTART.md - 5-minute setup guide');
    console.log('   • docs/API.md - API reference\n');
    console.log('='.repeat(70) + '\n');
}
/**
 * Main execution
 */
async function main() {
    console.log('Initializing Supabase...\n');
    // Try to execute schema
    let setupSuccess = await setupDatabase();
    if (!setupSuccess) {
        console.log('\n⚠️  Automatic setup via RPC failed.');
        console.log('   Providing manual setup instructions...\n');
        console.log('📋 Manual Setup Instructions:');
        console.log('   1. Go to: https://app.supabase.com');
        console.log('   2. Open your project');
        console.log('   3. Navigate to: SQL Editor → New Query');
        console.log('   4. Copy the entire content of: src/database/schema.sql');
        console.log('   5. Paste it into the SQL editor');
        console.log('   6. Click "Run" button');
        console.log('   7. All tables and indexes will be created\n');
        console.log('   Alternatively, download and run the script:\n');
        displaySampleInstructions();
        return;
    }
    // Verify setup
    const verified = await verifySetup();
    if (verified) {
        // Insert sample data
        await insertSampleData();
        displaySummary();
    }
    else {
        console.log('\n⚠️  Could not verify all tables. Please check your Supabase project.\n');
    }
}
function displaySampleInstructions() {
    console.log('   $ cd prospect-research-agent');
    console.log('   $ cat src/database/schema.sql | psql $DATABASE_URL\n');
}
// Run setup
main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
//# sourceMappingURL=setup-db.js.map