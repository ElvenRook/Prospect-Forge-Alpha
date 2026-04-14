/**
 * LeadForge AI - Main Pipeline Orchestrator
 * Executes the complete prospect research workflow
 */

import { parseQuery } from './parsers/query-parser.js';
import { aggregateSearch } from './searchers/search-aggregator.js';
import { extractProfiles } from './extractors/profile-extractor.js';
import { enrichLeads } from './enrichers/enrichment-engine.js';
import { scoreLeads } from './scorers/scoring-engine.js';
import { generateOutreach } from './outreach/outreach-generator.js';
import { writeToCRM } from './database/crm-writer.js';
import { PipelineOutput, PipelineOutputSchema } from './config/schemas.js';
import logger from './utils/logger.js';
import { config } from './config/index.js';

/**
 * Execute the complete prospect research pipeline
 */
export async function executePipeline(userQuery: string): Promise<PipelineOutput> {
  const startTime = Date.now();
  const errors: string[] = [];

  logger.info('🚀 Starting LeadForge AI pipeline', { query: userQuery });

  try {
    // Step 1: Parse query
    logger.info('Step 1/7: Parsing query...');
    const queryStruct = await parseQuery(userQuery);
    logger.info('✅ Query parsed', { structured: queryStruct });

    // Step 2: Search
    logger.info('Step 2/7: Searching multiple sources...');
    const searchResults = await aggregateSearch(queryStruct);
    logger.info('✅ Search completed', { resultsCount: searchResults.results.length });

    // Step 3: Extract profiles
    logger.info('Step 3/7: Extracting profiles from URLs...');
    const urls = searchResults.results.map(r => r.url);
    const extractionResult = await extractProfiles(urls);
    logger.info('✅ Profiles extracted', { leadsCount: extractionResult.leads.length });

    // Step 4: Enrich leads
    logger.info('Step 4/7: Enriching leads with AI analysis...');
    const enrichedResult = await enrichLeads(extractionResult.leads);
    logger.info('✅ Leads enriched', { count: enrichedResult.leads.length });

    // Step 5: Score leads
    logger.info('Step 5/7: Scoring leads by opportunity...');
    const scoredResult = await scoreLeads(enrichedResult.leads, queryStruct);
    logger.info('✅ Leads scored', { averageScore: Math.round(scoredResult.leads.reduce((sum, l) => sum + (l.score || 0), 0) / scoredResult.leads.length) });

    // Step 6: Generate outreach
    logger.info('Step 6/7: Generating personalized outreach...');
    const outreachResult = await generateOutreach(scoredResult.leads);
    logger.info('✅ Outreach generated', { messagesCount: outreachResult.outreach.length });

    // Step 7: Store in CRM
    logger.info('Step 7/7: Storing in CRM...');
    const crmResult = await writeToCRM(scoredResult.leads, outreachResult.outreach);
    logger.info('✅ CRM storage completed', { inserted: crmResult.inserted });

    const processingTime = Date.now() - startTime;

    // Build output
    const output: PipelineOutput = {
      leads: scoredResult.leads.slice(0, parseInt(config.maxLeads)),
      outreach: outreachResult.outreach,
      metadata: {
        total_searched: searchResults.results.length,
        total_extracted: extractionResult.leads.length,
        total_scored: scoredResult.leads.length,
        processing_time_ms: processingTime,
        errors: errors.length > 0 ? errors : undefined,
      },
    };

    // Validate output schema
    const validated = PipelineOutputSchema.parse(output);

    logger.info('🎉 Pipeline completed successfully', {
      leadsCount: validated.leads.length,
      outreachCount: validated.outreach.length,
      processingTime: `${processingTime}ms`,
    });

    return validated;
  } catch (error: any) {
    logger.error('❌ Pipeline failed', { error: error.message, stack: error.stack });
    errors.push(error.message);

    // Return partial results if available
    return {
      leads: [],
      outreach: [],
      metadata: {
        total_searched: 0,
        total_extracted: 0,
        total_scored: 0,
        processing_time_ms: Date.now() - startTime,
        errors,
      },
    };
  }
}

/**
 * Get pipeline status and statistics
 */
export async function getPipelineStats(): Promise<{
  totalLeads: number;
  averageScore: number;
  totalOutreach: number;
  lastRun: string | null;
}> {
  // TODO: Implement stats tracking
  return {
    totalLeads: 0,
    averageScore: 0,
    totalOutreach: 0,
    lastRun: null,
  };
}

export default { executePipeline, getPipelineStats };
