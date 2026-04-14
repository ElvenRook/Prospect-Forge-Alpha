/**
 * CRM Writer
 * Store leads and outreach in database
 */

import { Lead, Outreach } from '../config/schemas.js';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

/**
 * Store leads and outreach messages in CRM database
 */
export async function writeToCRM(leads: Lead[], outreach: Outreach[]): Promise<{ success: boolean; inserted: number }> {
  logger.info('Writing to CRM', { leadsCount: leads.length, outreachCount: outreach.length });

  try {
    // Check if Supabase is configured
    if (!config.supabaseUrl || !config.supabaseKey) {
      logger.warn('Supabase not configured, skipping CRM storage');
      return { success: false, inserted: 0 };
    }

    // Initialize Supabase client
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(config.supabaseUrl, config.supabaseKey);

    let insertedCount = 0;

    // Insert leads
    for (const lead of leads) {
      try {
        const { error } = await supabase.from('leads').insert({
          name: lead.name,
          type: lead.type,
          role: lead.role,
          website: lead.website,
          description: lead.description,
          summary: lead.summary,
          signals: lead.signals,
          score: lead.score,
          contact_info: lead.contact_info,
          source_urls: lead.source_urls,
          metadata: lead.metadata,
        });

        if (error) {
          logger.error('Failed to insert lead', { lead: lead.name, error });
        } else {
          insertedCount++;
        }
      } catch (error: any) {
        logger.error('Lead insertion error', { lead: lead.name, error: error.message });
      }
    }

    // Insert outreach messages
    for (const message of outreach) {
      try {
        const { error } = await supabase.from('outreach').insert({
          lead_id: message.lead_id,
          email_template: message.email,
          dm_template: message.dm,
          follow_up_template: message.follow_up,
          personalization_notes: message.personalization_notes,
          status: 'draft',
        });

        if (error) {
          logger.error('Failed to insert outreach', { error });
        }
      } catch (error: any) {
        logger.error('Outreach insertion error', { error: error.message });
      }
    }

    logger.info('CRM write completed', { inserted: insertedCount });
    return { success: true, inserted: insertedCount };
  } catch (error: any) {
    logger.error('CRM write failed', { error: error.message });
    return { success: false, inserted: 0 };
  }
}

/**
 * Get leads from CRM
 */
export async function getLeadsFromCRM(limit: number = 25): Promise<Lead[]> {
  try {
    if (!config.supabaseUrl || !config.supabaseKey) {
      logger.warn('Supabase not configured');
      return [];
    }

    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(config.supabaseUrl, config.supabaseKey);

    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('score', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Failed to fetch leads', { error });
      return [];
    }

    return data as Lead[];
  } catch (error: any) {
    logger.error('CRM read failed', { error: error.message });
    return [];
  }
}

/**
 * Update outreach status
 */
export async function updateOutreachStatus(
  leadId: string, 
  status: 'draft' | 'sent' | 'replied' | 'converted'
): Promise<boolean> {
  try {
    if (!config.supabaseUrl || !config.supabaseKey) {
      logger.warn('Supabase not configured');
      return false;
    }

    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(config.supabaseUrl, config.supabaseKey);

    const { error } = await supabase
      .from('outreach')
      .update({ 
        status,
        [`${status}_at`]: new Date().toISOString()
      })
      .eq('lead_id', leadId);

    if (error) {
      logger.error('Failed to update outreach status', { error });
      return false;
    }

    logger.info('Outreach status updated', { leadId, status });
    return true;
  } catch (error: any) {
    logger.error('Outreach status update failed', { error: error.message });
    return false;
  }
}

export default { writeToCRM, getLeadsFromCRM, updateOutreachStatus };
