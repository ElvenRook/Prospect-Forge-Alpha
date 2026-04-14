/**
 * Scoring Engine
 * Score leads based on opportunity potential
 */

import { Lead } from '../config/schemas.js';
import logger from '../utils/logger.js';

/**
 * Scoring weights
 */
const WEIGHTS = {
  relevance: 0.40,      // 40% - How well they match the query
  intent: 0.30,         // 30% - Buying intent signals
  opportunityGap: 0.20, // 20% - Room for improvement
  contactability: 0.10, // 10% - Ease of reaching them
};

/**
 * Score leads based on opportunity potential
 */
export async function scoreLeads(leads: Lead[], queryStruct?: any): Promise<{ leads: Lead[] }> {
  logger.info('Scoring leads', { count: leads.length });

  const scoredLeads = leads.map((lead) => {
    const score = calculateScore(lead, queryStruct);
    return { ...lead, score };
  });

  // Sort by score (highest first)
  scoredLeads.sort((a, b) => (b.score || 0) - (a.score || 0));

  logger.info('Lead scoring completed', { 
    averageScore: Math.round(scoredLeads.reduce((sum, l) => sum + (l.score || 0), 0) / scoredLeads.length),
    topScore: scoredLeads[0]?.score 
  });

  return { leads: scoredLeads };
}

/**
 * Calculate composite score for a lead
 */
function calculateScore(lead: Lead, queryStruct?: any): number {
  const relevanceScore = scoreRelevance(lead, queryStruct);
  const intentScore = scoreIntent(lead);
  const opportunityScore = scoreOpportunity(lead);
  const contactabilityScore = scoreContactability(lead);

  const totalScore = 
    relevanceScore * WEIGHTS.relevance +
    intentScore * WEIGHTS.intent +
    opportunityScore * WEIGHTS.opportunityGap +
    contactabilityScore * WEIGHTS.contactability;

  return Math.round(totalScore);
}

/**
 * Score relevance to query (0-100)
 */
function scoreRelevance(lead: Lead, queryStruct?: any): number {
  if (!queryStruct) return 50; // Neutral if no query context

  let score = 50;
  const text = `${lead.name} ${lead.role} ${lead.description}`.toLowerCase();

  // Check keyword matches
  if (queryStruct.keywords) {
    const matches = queryStruct.keywords.filter((k: string) => text.includes(k.toLowerCase()));
    score += (matches.length / queryStruct.keywords.length) * 25;
  }

  // Check role match
  if (queryStruct.role && queryStruct.role !== 'unspecified') {
    if (text.includes(queryStruct.role.toLowerCase())) {
      score += 15;
    }
  }

  // Check location match
  if (queryStruct.location && queryStruct.location !== 'unspecified') {
    if (text.includes(queryStruct.location.toLowerCase())) {
      score += 10;
    }
  }

  return Math.min(100, Math.max(0, score));
}

/**
 * Score buying intent (0-100)
 */
function scoreIntent(lead: Lead): number {
  let score = 30; // Base score
  const text = `${lead.description} ${lead.summary}`.toLowerCase();
  const signals = lead.signals || [];

  // High intent indicators
  if (text.includes('looking for') || text.includes('need')) score += 25;
  if (text.includes('hiring')) score += 20;
  if (text.includes('launching') || text.includes('new')) score += 15;
  if (text.includes('funded') || text.includes('investment')) score += 20;

  // Signal bonuses
  if (signals.includes('Decision maker')) score += 15;
  if (signals.includes('Actively hiring')) score += 15;
  if (signals.includes('Growth phase')) score += 10;
  if (signals.includes('Well-funded')) score += 15;

  return Math.min(100, Math.max(0, score));
}

/**
 * Score opportunity gap (0-100)
 */
function scoreOpportunity(lead: Lead): number {
  let score = 40; // Base score
  const signals = lead.signals || [];

  // Pain point bonuses (more pain = higher opportunity)
  if (signals.includes('No website - may need web development')) score += 30;
  if (signals.includes('Limited online presence')) score += 25;
  if (signals.includes('Low SEO investment')) score += 20;

  // Company stage bonuses
  if (signals.includes('Early stage')) score += 15;
  if (signals.includes('Scaling phase')) score += 20;

  return Math.min(100, Math.max(0, score));
}

/**
 * Score contactability (0-100)
 */
function scoreContactability(lead: Lead): number {
  let score = 30; // Base score

  // Contact info bonuses
  if (lead.contact_info?.email) score += 30;
  if (lead.contact_info?.phone) score += 20;
  if (lead.contact_info?.linkedin) score += 15;
  if (lead.contact_info?.twitter) score += 10;

  // Website bonus
  if (lead.website) score += 10;

  return Math.min(100, Math.max(0, score));
}

/**
 * Filter leads by minimum score threshold
 */
export function filterByScore(leads: Lead[], minScore: number = 50): Lead[] {
  return leads.filter(lead => (lead.score || 0) >= minScore);
}

export default { scoreLeads, filterByScore, calculateScore };
