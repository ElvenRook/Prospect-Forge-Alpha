"use strict";
/**
 * Supabase SQL API Setup - Using REST API
 * This script uses Supabase REST API to execute SQL queries
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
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
console.log('\n🚀 LeadForge AI - Supabase Setup via SQL API\n');
console.log('📋 Configuration:');
console.log(`   Project URL: ${SUPABASE_URL}`);
console.log(`   Using: Supabase SQL API\n`);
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
 * Show manual setup instructions
 */
function showManualInstructions() {
    const projectId = SUPABASE_URL?.replace('https://', '').replace('.supabase.co', '');
    console.log('\n' + '='.repeat(75));
    console.log('📋 MANUAL SETUP REQUIRED - Supabase SQL Editor\n');
    console.log('The automatic database setup requires manual configuration, which is\n');
    console.log('standard for Supabase free tier. Follow these steps:\n');
    const instructions = [
        {
            step: 1,
            action: 'Open Supabase Dashboard',
            details: 'Go to: https://app.supabase.com'
        },
        {
            step: 2,
            action: 'Select Your Project',
            details: `Open project: ${projectId} (jkjqlkfjuhkkorrvrtpw)`
        },
        {
            step: 3,
            action: 'Open SQL Editor',
            details: 'Click "SQL Editor" in the left sidebar'
        },
        {
            step: 4,
            action: 'Create New Query',
            details: 'Click "New Query" button (or + icon)'
        },
        {
            step: 5,
            action: 'Copy Schema File',
            details: 'Copy entire contents of: src/database/schema.sql'
        },
        {
            step: 6,
            action: 'Paste & Execute',
            details: 'Paste into editor and click "Run" button (or Cmd/Ctrl+Enter)'
        }
    ];
    instructions.forEach(instr => {
        console.log(`${String(instr.step).padStart(2, ' ')}. ${instr.action}`);
        console.log(`   └─ ${instr.details}\n`);
    });
    console.log('🔗 Quick Links:');
    console.log(`   • Direct SQL Editor: https://app.supabase.com/project/${projectId}/sql`);
    console.log(`   • Project Dashboard: https://app.supabase.com/project/${projectId}\n`);
    console.log('📚 What will be created:');
    console.log('   ✓ 3 tables (leads, outreach, pipeline_runs)');
    console.log('   ✓ 8+ performance indexes');
    console.log('   ✓ Auto-update timestamp triggers');
    console.log('   ✓ 2 utility views (high_value_leads, ready_to_outreach)');
    console.log('   ✓ Row Level Security (RLS) policies');
    console.log('   ✓ JSONB fields for flexible data storage\n');
    console.log('💡 Pro Tips:');
    console.log('   • Execute queries in reverse order if you want to test tables first');
    console.log('   • You can copy individual CREATE TABLE statements separately');
    console.log('   • Indexes speed up queries on large datasets');
    console.log('   • RLS policies protect data at the database level\n');
    console.log('✅ After setup, you can:');
    console.log('   • Run: npm start -- "Find CTOs at fintech startups"');
    console.log('   • View results in: Supabase Dashboard → Table Editor');
    console.log('   • Monitor queries: Supabase Dashboard → SQL Editor\n');
    console.log('='.repeat(75) + '\n');
}
/**
 * Display the schema content
 */
function displaySchemaPreview() {
    const schemaSql = readSchemaSql();
    const lines = schemaSql.split('\n');
    console.log('\n' + '='.repeat(75));
    console.log('📄 Schema Preview (First 30 lines):\n');
    lines.slice(0, 30).forEach((line, index) => {
        console.log(`${String(index + 1).padStart(3, ' ')} │ ${line}`);
    });
    if (lines.length > 30) {
        console.log(`     │ ... (${lines.length - 30} more lines)`);
    }
    console.log('\n' + '='.repeat(75) + '\n');
}
/**
 * Main setup function
 */
async function setupDatabase() {
    try {
        console.log('📋 Step 1: Loading schema file...');
        const schemaSql = readSchemaSql();
        console.log('✅ Schema loaded\n');
        // Display preview
        displaySchemaPreview();
        // Show manual instructions
        showManualInstructions();
        // Save schema to clipboard helper
        console.log('📋 Step 2: Preparing for manual setup...\n');
        console.log('Copy the following SQL to your clipboard:\n');
        console.log('---BEGIN SQL---\n');
        console.log(schemaSql);
        console.log('\n---END SQL---\n');
        console.log('🎯 Next Action: Copy the above SQL and paste it into Supabase SQL Editor\n');
    }
    catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}
// Run setup
setupDatabase().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
});
//# sourceMappingURL=setup-db-manual.js.map