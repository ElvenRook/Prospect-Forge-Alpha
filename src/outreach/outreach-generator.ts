/**
 * Outreach Generator
 * Create personalized outreach messages for each lead
 */

import { Lead, Outreach } from '../config/schemas.js';
import logger from '../utils/logger.js';

/**
 * Generate personalized outreach messages for leads
 */
export async function generateOutreach(leads: Lead[]): Promise<{ outreach: Outreach[] }> {
  logger.info('Generating outreach messages', { count: leads.length });

  const outreachMessages = await Promise.all(
    leads.map(async (lead) => {
      try {
        const outreach = await createOutreachForLead(lead);
        return outreach;
      } catch (error: any) {
        logger.error('Failed to generate outreach', { lead: lead.name, error: error.message });
        return null;
      }
    })
  );

  const validOutreach = (outreachMessages.filter((o): o is Outreach => o !== null)) as Outreach[];

  logger.info('Outreach generation completed', { count: validOutreach.length });
  return { outreach: validOutreach };
}

/**
 * Create personalized outreach for a single lead
 */
async function createOutreachForLead(lead: Lead): Promise<Outreach> {
  const personalizationNotes: string[] = [];
  
  // Extract personalization hooks
  if (lead.role) {
    personalizationNotes.push(`Their role: ${lead.role}`);
  }
  
  if (lead.signals && lead.signals.length > 0) {
    personalizationNotes.push(`Signals: ${lead.signals.slice(0, 2).join(', ')}`);
  }
  
  if (lead.summary) {
    personalizationNotes.push('Has detailed profile/summary');
  }

  // Generate email
  const email = generateEmail(lead, personalizationNotes);
  
  // Generate DM
  const dm = generateDM(lead, personalizationNotes);
  
  // Generate follow-up
  const followUp = generateFollowUp(lead, email);

  return {
    email,
    dm,
    follow_up: followUp,
    personalization_notes: personalizationNotes,
  };
}

/**
 * Generate cold email template
 */
function generateEmail(lead: Lead, personalizationNotes: string[]): string {
  const subject = generateSubject(lead);
  
  return `Subject: ${subject}

Hi ${lead.name.split(' ')[0]},

I noticed ${personalizationNotes[0] || 'your work'} and wanted to reach out.

${generateValueProp(lead)}

${generateSocialProof()}

Would you be open to a quick 15-minute call next week to discuss how we might help?

Best regards,
[Your Name]

P.S. ${generatePS(lead)}`;
}

/**
 * Generate LinkedIn/social DM template
 */
function generateDM(lead: Lead, personalizationNotes: string[]): string {
  return `Hi ${lead.name.split(' ')[0]}, 

Came across your profile and noticed ${personalizationNotes[0] || 'your interesting work'}. 

I help ${lead.type === 'person' ? 'professionals like you' : 'companies like yours'} ${generateValuePropShort(lead)}.

Would love to connect and share some insights that might be valuable. Open to connecting?

Cheers,
[Your Name]`;
}

/**
 * Generate follow-up message
 */
function generateFollowUp(lead: Lead, originalEmail: string): string {
  return `Hi ${lead.name.split(' ')[0]},

Just circling back on my previous message about ${extractTopicFromEmail(originalEmail)}.

I know you're busy, so I'll keep this brief. If now's not a good time, no worries at all.

But if you're curious to learn more, I'd be happy to share some specific examples of how we've helped ${lead.type === 'person' ? 'others in your position' : 'similar companies'} achieve ${generateOutcome()}.

Either way, keep up the great work with ${lead.name}!

Best,
[Your Name]`;
}

/**
 * Generate email subject line
 */
function generateSubject(lead: Lead): string {
  const subjects = [
    `Quick question about ${lead.name}`,
    `Loved your work, ${lead.name.split(' ')[0]}`,
    `Ideas for ${lead.type === 'person' ? lead.role || 'your work' : lead.name}`,
    `${lead.name.split(' ')[0]}, quick question`,
    `Re: ${lead.type === 'person' ? lead.role : lead.name}`,
  ];
  
  return subjects[Math.floor(Math.random() * subjects.length)];
}

/**
 * Generate value proposition based on lead type
 */
function generateValueProp(lead: Lead): string {
  const valueProps = [
    `I work with ${lead.type === 'person' ? lead.role || 'professionals' : 'companies'} to help them achieve better results through strategic improvements.`,
    `We've helped several ${lead.type === 'person' ? lead.role || 'professionals' : 'companies'} in your space increase their impact and efficiency.`,
    `My team specializes in helping ${lead.type === 'person' ? lead.role || 'professionals' : 'companies'} like you solve common challenges and accelerate growth.`,
  ];
  
  return valueProps[Math.floor(Math.random() * valueProps.length)];
}

/**
 * Generate short value proposition for DMs
 */
function generateValuePropShort(lead: Lead): string {
  const shortProps = [
    'streamline their workflows and boost results',
    'solve key challenges in their industry',
    'achieve their goals faster',
    'optimize their operations',
  ];
  
  return shortProps[Math.floor(Math.random() * shortProps.length)];
}

/**
 * Generate social proof
 */
function generateSocialProof(): string {
  const proofs = [
    'We recently helped a similar client achieve a 40% improvement in their key metrics within 90 days.',
    'Our clients typically see measurable results within the first month of working together.',
    "I've worked with 50+ clients in this space and have seen what works (and what doesn't).",
  ];
  
  return proofs[Math.floor(Math.random() * proofs.length)];
}

/**
 * Generate P.S. line
 */
function generatePS(lead: Lead): string {
  const psOptions = [
    `I noticed ${lead.name} is doing some interesting work - would love to learn more!`,
    `Feel free to check out my profile/recommendations to see what others say about working with me.`,
    `If you're not the right person to talk to, I'd appreciate a quick pointer to who might be.`,
  ];
  
  return psOptions[Math.floor(Math.random() * psOptions.length)];
}

/**
 * Extract topic from original email for follow-up
 */
function extractTopicFromEmail(email: string): string {
  const lines = email.split('\n');
  const relevantLine = lines.find(line => line.includes('help') || line.includes('work with'));
  return relevantLine ? relevantLine.substring(0, 50) + '...' : 'my previous message';
}

/**
 * Generate outcome statement
 */
function generateOutcome(): string {
  const outcomes = [
    '30-50% efficiency gains',
    'significant cost savings',
    'faster time to market',
    'improved customer satisfaction',
    'measurable revenue growth',
  ];
  
  return outcomes[Math.floor(Math.random() * outcomes.length)];
}

export default { generateOutreach, createOutreachForLead };
