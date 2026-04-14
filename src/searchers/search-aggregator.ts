/**
 * Search Aggregator
 * Multi-source search orchestration
 */

import axios from 'axios';
import { QueryStruct, SearchResults } from '../config/schemas.js';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

/**
 * Perform multi-source search across multiple providers
 */
export async function aggregateSearch(queryStruct: QueryStruct): Promise<SearchResults> {
  logger.info('Starting multi-source search', { query: queryStruct });

  const providers = config.searchProviders.split(',');
  const allResults: Array<{ url: string; title: string; snippet?: string; source: string; rank?: number }> = [];

  // Expand query into multiple variations
  const queryVariations = expandQuery(queryStruct);
  logger.debug('Query variations', { count: queryVariations.length, queries: queryVariations });

  // Search each provider in parallel
  const searchPromises = providers.map(provider => {
    switch (provider.trim()) {
      case 'openserp':
        return searchWithOpenserp(queryVariations);
      case 'apify':
        return searchWithApify(queryVariations);
      default:
        logger.warn(`Unknown search provider: ${provider}`);
        return Promise.resolve([]);
    }
  });

  const results = await Promise.all(searchPromises);
  results.flat().forEach(result => allResults.push(result));

  // Deduplicate and rank results
  const uniqueResults = deduplicateResults(allResults);
  
  logger.info('Search completed', { totalResults: uniqueResults.length });

  return {
    query_struct: queryStruct,
    results: uniqueResults.slice(0, 50), // Return top 50 results
  };
}

/**
 * Expand structured query into multiple search variations
 */
function expandQuery(queryStruct: QueryStruct): string[] {
  const variations: string[] = [];
  const { role, industry, location, intent, keywords } = queryStruct;

  // Base query
  variations.push(`${role} ${industry} ${location}`.trim());

  // Intent-based queries
  if (intent === 'hiring') {
    variations.push(`${role} hiring ${industry} ${location}`);
    variations.push(`looking for ${role} ${industry}`);
  } else if (intent === 'sales') {
    variations.push(`${role} ${industry} decision maker ${location}`);
    variations.push(`buy ${industry} solutions ${location}`);
  } else if (intent === 'partnership') {
    variations.push(`${role} partnership ${industry}`);
    variations.push(`${industry} collaboration opportunities`);
  }

  // Keyword variations
  if (keywords.length > 0) {
    variations.push(`${role} ${keywords.slice(0, 3).join(' ')} ${location}`);
  }

  // Remove empty and duplicates
  return [...new Set(variations.filter(q => q.trim().length > 0))];
}

/**
 * Search using Openserp API (self-hosted)
 */
async function searchWithOpenserp(queries: string[]): Promise<Array<any>> {
  if (!config.openserp_base_url) {
    logger.warn('Openserp base URL not configured, skipping');
    return [];
  }

  const allResults: Array<any> = [];

  for (const query of queries.slice(0, 5)) { // Limit to 5 queries per search
    try {
      const response = await axios.get(
        `${config.openserp_base_url}/search`,
        {
          params: {
            q: query,
            num: 10,
          },
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const results = response.data.results || response.data.organic || [];
      results.forEach((result: any, index: number) => {
        allResults.push({
          url: result.link || result.url,
          title: result.title,
          snippet: result.snippet || result.description,
          source: 'openserp',
          rank: index + 1,
        });
      });

      logger.debug('Openserp search completed', { query, resultsCount: results.length });
    } catch (error: any) {
      logger.error('Openserp search failed', { query, error: error.message });
    }
  }

  return allResults;
}

/**
 * Search using Apify actors
 */
async function searchWithApify(queries: string[]): Promise<Array<any>> {
  if (!config.apifyApiKey) {
    logger.warn('Apify API key not configured, skipping');
    return [];
  }

  // TODO: Implement Apify integration
  // Example: Use apify/actors-google-scraper or apify/actors-linkedin-scraper
  logger.info('Apify search not yet implemented');
  return [];
}

/**
 * Deduplicate results by URL
 */
function deduplicateResults(results: Array<any>): Array<any> {
  const seen = new Set<string>();
  return results.filter(result => {
    if (seen.has(result.url)) return false;
    seen.add(result.url);
    return true;
  });
}

export default { aggregateSearch, expandQuery, deduplicateResults };
