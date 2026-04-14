#!/usr/bin/env node
/**
 * LeadForge AI - CLI Entry Point
 */

import { executePipeline } from './index.js';
import { config } from './config/index.js';
import logger from './utils/logger.js';

/**
 * Main CLI function
 */
async function main() {
  console.log('🎯 LeadForge AI - Prospect Research Agent\n');
  console.log('Based on Lessie.ai architecture\n');

  // Get query from command line or prompt
  const userQuery = process.argv.slice(2).join(' ');

  if (!userQuery) {
    console.log('Usage: npm start -- "Find marketing managers at AI startups in NYC"');
    console.log('\nExample queries:');
    console.log('  - "Find CTOs at fintech startups in London"');
    console.log('  - "Find e-commerce business owners looking for digital marketing"');
    console.log('  - "Find seed investors for AI startups"');
    console.log('');
    process.exit(0);
  }

  try {
    // Validate API keys
    console.log('⚙️  Checking configuration...');
    if (!config.openserp_base_url || !config.supabaseUrl || !config.groqApiKey) {
      console.warn('⚠️  Warning: Some API keys are missing. Check .env file.\n');
    } else {
      console.log('✅ Configuration loaded\n');
    }

    // Execute pipeline
    console.log(`🔍 Searching for: "${userQuery}"\n`);
    console.log('⏳ This may take a minute...\n');

    const result = await executePipeline(userQuery);

    // Display results
    console.log('\n' + '='.repeat(80));
    console.log('📊 RESULTS');
    console.log('='.repeat(80));

    console.log(`\n📈 Metadata:`);
    console.log(`   Total Searched: ${result.metadata.total_searched}`);
    console.log(`   Total Extracted: ${result.metadata.total_extracted}`);
    console.log(`   Total Scored: ${result.metadata.total_scored}`);
    console.log(`   Processing Time: ${(result.metadata.processing_time_ms / 1000).toFixed(2)}s`);

    if (result.metadata.errors && result.metadata.errors.length > 0) {
      console.log(`\n⚠️  Errors: ${result.metadata.errors.join(', ')}`);
    }

    console.log(`\n🎯 Top Leads (${result.leads.length} found):\n`);

    result.leads.slice(0, 10).forEach((lead: any, index: number) => {
      console.log(`${index + 1}. ${lead.name}`);
      console.log(`   Type: ${lead.type}`);
      console.log(`   Role: ${lead.role || 'N/A'}`);
      console.log(`   Score: ${lead.score}/100`);
      console.log(`   Summary: ${lead.summary || 'N/A'}`);
      if (lead.signals && lead.signals.length > 0) {
        console.log(`   Signals: ${lead.signals.slice(0, 3).join(', ')}`);
      }
      console.log('');
    });

    console.log(`\n📧 Sample Outreach Messages:\n`);

    result.outreach.slice(0, 3).forEach((msg: any, index: number) => {
      console.log(`${index + 1}. Email:`);
      console.log(msg.email.substring(0, 200) + '...\n');
      console.log(`   DM: ${msg.dm.substring(0, 150)}...\n`);
    });

    console.log('\n' + '='.repeat(80));
    console.log('✅ Pipeline completed successfully!');
    console.log('='.repeat(80));
    console.log('\n💡 Next steps:');
    console.log('   - Check your Supabase dashboard for full results');
    console.log('   - Review and customize outreach messages');
    console.log('   - Start your outreach campaign\n');

  } catch (error: any) {
    logger.error('Fatal error', { error: error.message });
    console.error('\n❌ Error:', error.message);
    console.error('\nCheck logs/error.log for details\n');
    process.exit(1);
  }
}

// Run CLI
main();
