/**
 * Query Parser
 * Converts natural language queries into structured search parameters
 */

import { QueryStruct, QueryStructSchema } from '../config/schemas.js';
import logger from '../utils/logger.js';

/**
 * Parse natural language query into structured search parameters
 * Uses LLM to extract: role, industry, location, intent, keywords
 */
export async function parseQuery(userQuery: string): Promise<QueryStruct> {
  logger.info('Parsing user query', { query: userQuery });

  try {
    // System prompt for query parsing
    const systemPrompt = `You are a query parser for a lead generation system.
Extract structured data from the user's natural language query.

Return ONLY valid JSON with this structure:
{
  "role": "target role or position",
  "industry": "target industry or sector", 
  "location": "geographic location",
  "intent": "search intent (hiring, partnership, sales, investment, etc.)",
  "keywords": ["keyword1", "keyword2", "keyword3"]
}

If information is missing, use "unspecified" for that field.
Never include explanations, only JSON.`;

    // Call LLM (using Copilot/Qwen integration)
    // In production, this would call your LLM API
    const llmResponse = await callLLM(systemPrompt, userQuery);
    
    // Parse and validate response
    const parsed = JSON.parse(llmResponse);
    const validated = QueryStructSchema.parse(parsed);
    
    logger.debug('Query parsed successfully', { structured: validated });
    
    return validated;
  } catch (error) {
    logger.error('Failed to parse query', { error, query: userQuery });
    
    // Fallback: basic keyword extraction
    return extractBasicQuery(userQuery);
  }
}

/**
 * Fallback: Extract basic query structure without LLM
 */
function extractBasicQuery(query: string): QueryStruct {
  const lowerQuery = query.toLowerCase();
  
  // Simple keyword extraction
  const keywords = query.split(/\s+/).filter(word => word.length > 3);
  
  // Detect intent from keywords
  let intent = 'general';
  if (lowerQuery.includes('hire') || lowerQuery.includes('recruit')) intent = 'hiring';
  if (lowerQuery.includes('partner') || lowerQuery.includes('collaborate')) intent = 'partnership';
  if (lowerQuery.includes('sell') || lowerQuery.includes('pitch')) intent = 'sales';
  if (lowerQuery.includes('invest') || lowerQuery.includes('fund')) intent = 'investment';
  
  // Detect location (basic pattern matching)
  const locationMatch = query.match(/\b(in|at|from)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b/);
  const location = locationMatch ? locationMatch[2] : 'unspecified';
  
  return {
    role: 'unspecified',
    industry: 'unspecified',
    location,
    intent,
    keywords: keywords.slice(0, 10),
  };
}

/**
 * Call Groq LLM API for query parsing
 */
async function callLLM(systemPrompt: string, userQuery: string): Promise<string> {
  const { config } = await import('../config/index.js');

  if (!config.groqApiKey) {
    logger.warn('Groq API key not configured, using fallback parsing');
    // Fallback: return basic parsing
    return JSON.stringify({
      role: 'unspecified',
      industry: 'unspecified',
      location: 'unspecified',
      intent: 'general',
      keywords: userQuery.split(/\s+/).slice(0, 5),
    });
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.llmModel,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: userQuery,
          },
        ],
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.statusText}`);
    }

    const data = (await response.json()) as any;
    return data.choices[0].message.content;
  } catch (error: any) {
    logger.error('Groq API call failed', { error: error.message });
    // Fallback to basic parsing
    return JSON.stringify({
      role: 'unspecified',
      industry: 'unspecified',
      location: 'unspecified',
      intent: 'general',
      keywords: userQuery.split(/\s+/).slice(0, 5),
    });
  }
}

// Export for testing
export { extractBasicQuery, callLLM };
