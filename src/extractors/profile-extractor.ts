/**
 * Profile Extractor
 * Extract structured lead data from URLs
 */

import puppeteer from 'puppeteer';
import { Lead } from '../config/schemas.js';
import logger from '../utils/logger.js';
import { config } from '../config/index.js';

// Declare document for evaluate functions
declare var document: any;

/**
 * Extract lead information from a list of URLs
 */
export async function extractProfiles(urls: string[]): Promise<{ leads: Lead[] }> {
  logger.info('Extracting profiles from URLs', { count: urls.length });

  const leads: Lead[] = [];
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const url of urls.slice(0, parseInt(config.maxLeads, 10))) {
      try {
        const lead = await extractFromUrl(browser, url);
        if (lead) {
          leads.push(lead);
        }
      } catch (error: any) {
        logger.error('Failed to extract profile', { url, error: error.message });
      }
    }
  } finally {
    await browser.close();
  }

  logger.info('Profile extraction completed', { leadsCount: leads.length });
  return { leads };
}

/**
 * Extract data from a single URL
 */
async function extractFromUrl(browser: any, url: string): Promise<Lead | null> {
  const page = await browser.newPage();
  
  try {
    // Set user agent and viewport
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
    await page.setViewport({ width: 1920, height: 1080 });

    // Navigate to URL with timeout
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    // Extract content based on URL type
    if (url.includes('linkedin.com')) {
      return extractLinkedInProfile(page, url);
    } else if (url.includes('twitter.com') || url.includes('x.com')) {
      return extractTwitterProfile(page, url);
    } else if (url.includes('github.com')) {
      return extractGitHubProfile(page, url);
    } else {
      return extractCompanyWebsite(page, url);
    }
  } catch (error: any) {
    logger.error('Extraction failed for URL', { url, error: error.message });
    return null;
  } finally {
    await page.close();
  }
}

/**
 * Extract LinkedIn profile data
 */
async function extractLinkedInProfile(page: any, url: string): Promise<Lead | null> {
  try {
    // @ts-ignore - Code runs in browser context, not Node.js
    const profileData = await page.evaluate(() => {
      const name = (document as any).querySelector('h1')?.textContent?.trim() || '';
      const headline = (document as any).querySelector('.text-body-medium')?.textContent?.trim() || '';
      const about = (document as any).querySelector('#about p')?.textContent?.trim() || '';
      
      return { name, headline, about };
    });

    if (!profileData.name) return null;

    return {
      name: profileData.name,
      type: 'person',
      role: profileData.headline.split('·')[0].trim(),
      description: profileData.about,
      source_urls: [url],
      metadata: {
        discovered_at: new Date().toISOString(),
        confidence: 0.8,
      },
    };
  } catch (error) {
    logger.debug('LinkedIn extraction failed', { error });
    return null;
  }
}

/**
 * Extract Twitter/X profile data
 */
async function extractTwitterProfile(page: any, url: string): Promise<Lead | null> {
  try {
    // @ts-ignore - Code runs in browser context, not Node.js
    const profileData = await page.evaluate(() => {
      const name = (document as any).querySelector('[data-testid="UserName"]')?.textContent?.split('\n')[0] || '';
      const bio = (document as any).querySelector('[data-testid="UserDescription"]')?.textContent?.trim() || '';
      const followers = (document as any).querySelector('[data-testid="FollowersCount"]')?.textContent?.trim() || '';
      
      return { name, bio, followers };
    });

    if (!profileData.name) return null;

    return {
      name: profileData.name,
      type: 'person',
      role: 'Content Creator / Influencer',
      description: profileData.bio,
      source_urls: [url],
      metadata: {
        discovered_at: new Date().toISOString(),
        confidence: 0.7,
      },
    };
  } catch (error) {
    logger.debug('Twitter extraction failed', { error });
    return null;
  }
}

/**
 * Extract GitHub profile data
 */
async function extractGitHubProfile(page: any, url: string): Promise<Lead | null> {
  try {
    // @ts-ignore - Code runs in browser context, not Node.js
    const profileData = await page.evaluate(() => {
      const name = (document as any).querySelector('.vcard-names .p-name')?.textContent?.trim() || '';
      const username = (document as any).querySelector('.vcard-username')?.textContent?.trim() || '';
      const bio = (document as any).querySelector('.vcard-bio')?.textContent?.trim() || '';
      
      return { name: name || username, bio };
    });

    if (!profileData.name) return null;

    return {
      name: profileData.name,
      type: 'person',
      role: 'Software Developer',
      description: profileData.bio,
      source_urls: [url],
      metadata: {
        discovered_at: new Date().toISOString(),
        confidence: 0.85,
      },
    };
  } catch (error) {
    logger.debug('GitHub extraction failed', { error });
    return null;
  }
}

/**
 * Extract company website data
 */
async function extractCompanyWebsite(page: any, url: string): Promise<Lead | null> {
  try {
    // @ts-ignore - Code runs in browser context, not Node.js
    const profileData = await page.evaluate(() => {
      const title = (document as any).title;
      const description = (document as any).querySelector('meta[name="description"]')?.getAttribute('content') || '';
      const h1 = (document as any).querySelector('h1')?.textContent?.trim() || '';
      
      // Try to find contact info
      const email = Array.from((document as any).querySelectorAll('a[href^="mailto:"]'))
        .map((a: any) => a.getAttribute('href')?.replace('mailto:', ''))[0];
      
      return { title, description, h1, email };
    });

    return {
      name: profileData.h1 || profileData.title,
      type: 'company',
      website: url,
      description: profileData.description,
      contact_info: {
        email: profileData.email,
      },
      source_urls: [url],
      metadata: {
        discovered_at: new Date().toISOString(),
        confidence: 0.6,
      },
    };
  } catch (error) {
    logger.debug('Company website extraction failed', { error });
    return null;
  }
}

export default { extractProfiles, extractFromUrl };
