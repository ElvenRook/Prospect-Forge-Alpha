/**
 * Enrichment Engine
 * Analyze and enrich lead data with AI
 */

import { Lead } from '../config/schemas.js';
import logger from '../utils/logger.js';

/**
 * Enrich leads with additional context, pain points, and signals
 */
export async function enrichLeads(leads: Lead[]): Promise<{ leads: Lead[] }> {
  logger.info('Enriching leads', { count: leads.length });

  const enrichedLeads = await Promise.all(
    leads.map(async (lead) => {
      try {
        const enriched = await analyzeLead(lead);
        return enriched;
      } catch (error: any) {
        logger.error('Failed to enrich lead', { lead: lead.name, error: error.message });
        return lead;
      }
    })
  );

  logger.info('Lead enrichment completed', { enrichedCount: enrichedLeads.length });
  return { leads: enrichedLeads };
}

/**
 * Analyze individual lead for signals and opportunities
 */
async function analyzeLead(lead: Lead): Promise<Lead> {
  const signals: string[] = [];
  const painPoints: string[] = [];

  // Analyze based on role/type
  if (lead.type === 'person') {
    // Check for activity signals
    if (lead.description?.includes('founder') || lead.description?.includes('ceo')) {
      signals.push('Decision maker');
      signals.push('High authority');
    }

    if (lead.description?.includes('hiring') || lead.description?.includes('recruiting')) {
      signals.push('Actively hiring');
      signals.push('Growth phase');
    }

    if (lead.description?.includes('looking for') || lead.description?.includes('seeking')) {
      painPoints.push('Expressed need for services');
    }
  }

  if (lead.type === 'company') {
    // Company signals
    if (lead.description?.includes('startup') || lead.description?.includes('seed')) {
      signals.push('Early stage');
      signals.push('Budget conscious');
    }

    if (lead.description?.includes('series') || lead.description?.includes('funded')) {
      signals.push('Well-funded');
      signals.push('Scaling phase');
    }

    if (lead.description?.includes('growing') || lead.description?.includes('expanding')) {
      signals.push('Growth mode');
    }
  }

  // Generic opportunity signals
  if (!lead.website) {
    painPoints.push('No website - may need web development');
  }

  if (!lead.description || lead.description.length < 50) {
    painPoints.push('Limited online presence');
    signals.push('Low SEO investment');
  }

  // Add signals to lead
  return {
    ...lead,
    signals: [...(lead.signals || []), ...signals, ...painPoints],
    summary: generateSummary(lead, signals, painPoints),
  };
}

/**
 * Generate 2-3 line summary for the lead
 */
function generateSummary(lead: Lead, signals: string[], painPoints: string[]): string {
  const parts: string[] = [];

  // Base description
  if (lead.description) {
    parts.push(lead.description.substring(0, 100));
  }

  // Add signals
  if (signals.length > 0) {
    parts.push(`Signals: ${signals.slice(0, 3).join(', ')}`);
  }

  // Add pain points
  if (painPoints.length > 0) {
    parts.push(`Opportunities: ${painPoints.slice(0, 2).join(', ')}`);
  }

  return parts.join('. ') || 'No summary available';
}

/**
 * Detect buying intent signals from lead data
 */
export function detectBuyingSignals(lead: Lead): string[] {
  const signals: string[] = [];
  const text = `${lead.description} ${lead.summary}`.toLowerCase();

  // High intent keywords
  if (text.includes('looking for') || text.includes('need')) {
    signals.push('Active search');
  }

  if (text.includes('hiring') || text.includes('job') || text.includes('position')) {
    signals.push('Team expansion');
  }

  if (text.includes('launching') || text.includes('new product')) {
    signals.push('Product launch');
  }

  if (text.includes('fund') || text.includes('investment')) {
    signals.push('Funding activity');
  }

  return signals;
}

export default { enrichLeads, detectBuyingSignals };
