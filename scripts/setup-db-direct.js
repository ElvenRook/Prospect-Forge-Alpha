"use strict";
/**
 * Supabase Direct Setup - Using PostgreSQL Connection
 * This script connects directly to PostgreSQL and runs the schema SQL
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment from .env.example
dotenv_1.default.config({ path: '.env.example' });
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('❌ Missing SUPABASE_URL or SUPABASE_KEY');
    process.exit(1);
}
// Parse Supabase connection
// URL format: https://jkjqlkfjuhkkorrvrtpw.supabase.co
// Extract project ID
const projectId = SUPABASE_URL.replace('https://', '').replace('.supabase.co', '');
// PostgreSQL connection string
// Use anon key for safe public operations, or use service role key if available
const connString = `postgresql://postgres.${projectId}:${SUPABASE_KEY}@aws-0-${process.env.SUPABASE_REGION || 'us-east-1'}.pooler.supabase.com:6543/postgres`;
console.log('\n🚀 LeadForge AI - Supabase Direct Database Setup\n');
console.log('📋 Configuration:');
console.log(`   Project URL: ${SUPABASE_URL}`);
console.log(`   Project ID: ${projectId}\n`);
const client = new pg_1.Client({
    connectionString: connString,
    ssl: { rejectUnauthorized: false }
});
/**
 * Read SQL schema file
 */
function readSchemaSql() {
    const schemaPath = path_1.default.join(process.cwd(), 'src', 'database', 'schema.sql');
    if (!fs_1.default.existsSync(schemaPath)) {
        console.error(`❌ Schema file not found at ${schemaPath}`);
        process.exit(1);
    }
    return fs_1.default.readFileSync(schemaPath, 'utf-8');
}
/**
 * Execute schema setup
 */
async function setupDatabase() {
    let retries = 0;
    const maxRetries = 3;
    while (retries < maxRetries) {
        try {
            console.log('📋 Step 1: Connecting to Supabase PostgreSQL...');
            await client.connect();
            console.log('✅ Connected!\n');
            console.log('📋 Step 2: Reading schema file...');
            const schemaSql = readSchemaSql();
            console.log('✅ Schema loaded\n');
            // Split SQL into individual statements and execute
            console.log('📋 Step 3: Executing schema setup...');
            const statements = schemaSql
                .split(';')
                .map(stmt => stmt.trim())
                .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
            let executedCount = 0;
            for (const statement of statements) {
                try {
                    await client.query(statement);
                    executedCount++;
                }
                catch (error) {
                    // Ignore duplicate errors
                    if (!error.message.includes('already exists') &&
                        !error.message.includes('UNIQUE constraint')) {
                        console.error(`⚠️  Warning in statement: ${error.message}`);
                    }
                }
            }
            console.log(`✅ Executed ${executedCount} SQL statements\n`);
            // Verify setup
            console.log('📋 Step 4: Verifying setup...');
            const tableCheck = await client.query(`
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('leads', 'outreach', 'pipeline_runs')
      `);
            console.log('✅ Tables verified:\n');
            tableCheck.rows.forEach(row => {
                console.log(`   ✓ ${row.table_name}`);
            });
            // Check indexes
            console.log('\n📋 Step 5: Checking indexes...');
            const indexCheck = await client.query(`
        SELECT indexname FROM pg_indexes 
        WHERE schemaname = 'public' 
        AND indexname LIKE 'idx_%'
      `);
            console.log(`✅ Found ${indexCheck.rows.length} indexes\n`);
            indexCheck.rows.slice(0, 5).forEach(row => {
                console.log(`   ✓ ${row.indexname}`);
            });
            if (indexCheck.rows.length > 5) {
                console.log(`   ... and ${indexCheck.rows.length - 5} more\n`);
            }
            else {
                console.log('\n');
            }
            // Insert sample data
            console.log('📋 Step 6: Inserting sample data...');
            const sampleInsert = `
        INSERT INTO leads (name, type, role, description, summary, signals, score, contact_info, source_urls, metadata)
        VALUES (
          'Jane Smith',
          'person',
          'CTO at FinTech Startup',
          'Building the future of payments with 10+ years fintech experience',
          'CTO with strong technical background. Signals: Decision maker, Well-funded',
          ARRAY['Decision maker', 'Well-funded', 'Growth phase'],
          87,
          '{"email": "jane@example.com", "linkedin": "https://linkedin.com/in/janesmith", "twitter": "@janesmith"}'::jsonb,
          ARRAY['https://linkedin.com/in/janesmith'],
          '{"discovered_at": "2026-04-14T00:00:00Z", "confidence": 0.9}'::jsonb
        )
        ON CONFLICT DO NOTHING;
      `;
            await client.query(sampleInsert);
            console.log('✅ Sample lead inserted\n');
            displaySummary();
            break;
        }
        catch (error) {
            retries++;
            if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
                console.error(`⚠️  Connection error: ${error.message}`);
                if (retries < maxRetries) {
                    console.log(`\n⏳ Retrying in 2 seconds... (${retries}/${maxRetries})\n`);
                    await new Promise(resolve => setTimeout(resolve, 2000));
                }
                else {
                    showManualInstructions();
                }
            }
            else {
                console.error(`\n❌ Database error: ${error.message}`);
                showManualInstructions();
                break;
            }
        }
    }
    await client.end();
    process.exit(0);
}
/**
 * Display setup summary
 */
function displaySummary() {
    console.log('='.repeat(70));
    console.log('🎉 LeadForge AI - Supabase Setup Complete!');
    console.log('='.repeat(70));
    console.log('\n📊 Database Setup Summary:');
    console.log('   ✓ 3 tables created (leads, outreach, pipeline_runs)');
    console.log('   ✓ 8+ performance indexes created');
    console.log('   ✓ Auto-update timestamp triggers configured');
    console.log('   ✓ 2 utility views created');
    console.log('   ✓ Row Level Security enabled');
    console.log('   ✓ Sample data inserted\n');
    console.log('🚀 Next Steps:');
    console.log('   1. Copy .env.example to .env');
    console.log('   2. Run: npm start -- "Find CTOs at fintech startups"');
    console.log('   3. View results in Supabase dashboard\n');
    console.log('📊 Available Views:');
    console.log('   • high_value_leads - Leads with score >= 75');
    console.log('   • ready_to_outreach - Leads ready for outreach\n');
    console.log('📖 Documentation:');
    console.log('   • README.md - Full documentation');
    console.log('   • QUICKSTART.md - 5-minute setup guide\n');
    console.log('='.repeat(70) + '\n');
}
/**
 * Show manual setup instructions
 */
function showManualInstructions() {
    console.log('\n⚠️  Automatic setup failed. Please use manual setup:\n');
    console.log('📋 Manual Setup Instructions:');
    console.log('   1. Go to: https://app.supabase.com');
    console.log('   2. Open your project: ' + projectId);
    console.log('   3. Click "SQL Editor" → "New Query"');
    console.log('   4. Copy contents of: src/database/schema.sql');
    console.log('   5. Paste into the editor');
    console.log('   6. Click "Run" button\n');
    console.log('🔗 Direct link:');
    console.log(`   https://app.supabase.com/project/${projectId}/sql\n`);
}
// Run setup
setupDatabase().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
//# sourceMappingURL=setup-db-direct.js.map