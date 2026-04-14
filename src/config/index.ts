/**
 * LeadForge AI - Configuration Loader
 */

import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenv.config();

// Configuration schema
const ConfigSchema = z.object({
  // API Keys
  openserp_base_url: z.string().optional(),
  apifyApiKey: z.string().optional(),
  supabaseUrl: z.string().url().optional(),
  supabaseKey: z.string().optional(),
  groqApiKey: z.string().optional(),
  llmProvider: z.string().default('groq'),
  llmModel: z.string().default('mixtral-8x7b-32768'),

  // App Settings
  maxLeads: z.string().default('25'),
  timeoutSeconds: z.string().default('60'),
  retryAttempts: z.string().default('2'),
  logLevel: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  // Search Settings
  searchProviders: z.string().default('openserp,apify'),
  enableSocialScraping: z.string().default('true'),
  enableEmailVerification: z.string().default('false'),

  // Rate Limiting
  rateLimitRequestsPerMinute: z.string().default('60'),
  rateLimitDelayMs: z.string().default('1000'),

  // Database
  databaseUrl: z.string().optional(),
});

export type Config = z.infer<typeof ConfigSchema>;

/**
 * Load and validate configuration from environment variables
 */
export function loadConfig(): Config {
  const config = {
    openserp_base_url: process.env.OPENSERP_BASE_URL,
    apifyApiKey: process.env.APIFY_API_KEY,
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseKey: process.env.SUPABASE_KEY,
    groqApiKey: process.env.GROQ_API_KEY,
    llmProvider: process.env.LLM_PROVIDER || 'groq',
    llmModel: process.env.LLM_MODEL || 'mixtral-8x7b-32768',
    maxLeads: process.env.MAX_LEADS || '25',
    timeoutSeconds: process.env.TIMEOUT_SECONDS || '60',
    retryAttempts: process.env.RETRY_ATTEMPTS || '2',
    logLevel: (process.env.LOG_LEVEL as any) || 'info',
    searchProviders: process.env.SEARCH_PROVIDERS || 'openserp,apify',
    enableSocialScraping: process.env.ENABLE_SOCIAL_SCRAPING || 'true',
    enableEmailVerification: process.env.ENABLE_EMAIL_VERIFICATION || 'false',
    rateLimitRequestsPerMinute: process.env.RATE_LIMIT_REQUESTS_PER_MINUTE || '60',
    rateLimitDelayMs: process.env.RATE_LIMIT_DELAY_MS || '1000',
    databaseUrl: process.env.DATABASE_URL,
  };

  const result = ConfigSchema.safeParse(config);

  if (!result.success) {
    console.error('❌ Configuration validation failed:');
    (result.error.issues as any[]).forEach((err) => {
      console.error(`  - ${(err as any).path.join('.')}: ${(err as any).message}`);
    });
    throw new Error('Invalid configuration');
  }

  return result.data;
}

/**
 * Validate that required API keys are present
 */
export function validateApiKeys(config: Config): void {
  const requiredKeys: Array<keyof Config> = [
    'openserp_base_url',
    'supabaseUrl',
    'supabaseKey',
    'groqApiKey',
  ];

  const missing = requiredKeys.filter((key) => !config[key]);

  if (missing.length > 0) {
    console.warn('⚠️  Missing required API keys:');
    missing.forEach((key) => {
      console.warn(`  - ${key}`);
    });
    console.warn('Some features may not work without these keys.');
    console.warn('Copy .env.example to .env and fill in your keys.\n');
  }
}

// Export singleton config instance
export const config = loadConfig();
