/**
 * LeadForge AI - Data Schemas
 * Zod schemas for runtime validation
 */

import { z } from 'zod';

// =========================================
// QUERY STRUCT
// =========================================

export const QueryStructSchema = z.object({
  role: z.string().describe('Target role or position'),
  industry: z.string().describe('Target industry or sector'),
  location: z.string().describe('Geographic location'),
  intent: z.string().describe('Search intent (hiring, partnership, sales, etc.)'),
  keywords: z.array(z.string()).describe('Additional search keywords'),
});

export type QueryStruct = z.infer<typeof QueryStructSchema>;

// =========================================
// LEAD STRUCT
// =========================================

export const LeadSchema = z.object({
  name: z.string().describe('Full name or business name'),
  type: z.enum(['person', 'company', 'organization']).describe('Lead type'),
  role: z.string().optional().describe('Job title or business type'),
  website: z.string().url().optional().describe('Website URL'),
  description: z.string().optional().describe('Brief description'),
  summary: z.string().optional().describe('2-3 line summary'),
  signals: z.array(z.string()).optional().describe('Pain points, opportunities, buying signals'),
  score: z.number().min(1).max(100).optional().describe('Opportunity score 1-100'),
  contact_info: z.object({
    email: z.string().email().optional(),
    phone: z.string().optional(),
    linkedin: z.string().url().optional(),
    twitter: z.string().url().optional(),
    github: z.string().url().optional(),
  }).optional(),
  source_urls: z.array(z.string().url()).optional(),
  metadata: z.object({
    discovered_at: z.string().optional(),
    last_verified: z.string().optional(),
    confidence: z.number().min(0).max(1).optional(),
  }).optional(),
});

export type Lead = z.infer<typeof LeadSchema>;

// =========================================
// OUTREACH STRUCT
// =========================================

export const OutreachSchema = z.object({
  lead_id: z.string().uuid().optional(),
  email: z.string().describe('Cold email template'),
  dm: z.string().describe('LinkedIn/social DM template'),
  follow_up: z.string().describe('Follow-up message template'),
  personalization_notes: z.array(z.string()).optional().describe('Personalization hooks used'),
});

export type Outreach = z.infer<typeof OutreachSchema>;

// =========================================
// SEARCH RESULTS STRUCT
// =========================================

export const SearchResultsSchema = z.object({
  query_struct: QueryStructSchema,
  results: z.array(z.object({
    url: z.string().url(),
    title: z.string(),
    snippet: z.string().optional(),
    source: z.string().describe('Search provider: openserp, apify, etc.'),
    rank: z.number().optional(),
  })),
});

export type SearchResults = z.infer<typeof SearchResultsSchema>;

// =========================================
// PIPELINE OUTPUT STRUCT
// =========================================

export const PipelineOutputSchema = z.object({
  leads: z.array(LeadSchema),
  outreach: z.array(OutreachSchema),
  metadata: z.object({
    total_searched: z.number(),
    total_extracted: z.number(),
    total_scored: z.number(),
    processing_time_ms: z.number(),
    errors: z.array(z.string()).optional(),
  }),
});

export type PipelineOutput = z.infer<typeof PipelineOutputSchema>;

// =========================================
// ERROR STRUCT
// =========================================

export const ErrorSchema = z.object({
  step: z.string(),
  message: z.string(),
  details: z.any().optional(),
  recoverable: z.boolean().default(true),
});

export type PipelineError = z.infer<typeof ErrorSchema>;
